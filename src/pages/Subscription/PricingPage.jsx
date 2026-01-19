import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useState, useEffect } from 'react';
import { Check, Zap } from 'lucide-react';
import Button from '../../components/common/Button/Button';
import Loading from '../../components/common/Loading/Loading';
import { formatCurrency, formatDiscount } from '../../utils/formatCurrency';
import config from '../../config';
import { useAuth } from '../../hooks/useAuth';
import { usePayment } from '../../context/usePaymentContext';
import { PAGE_META, getOpenGraphTags, getTwitterCardTags, getCanonicalURL } from '../../utils/seo';
import subscriptionApi from '../../api/subscriptionApi';
import { logActivityEvent } from '../../utils/activityLogger';

const PricingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, hasSubscription } = useAuth();
  const { selectPlan } = usePayment();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch plans from API
  useEffect(() => {
    const fetchPlans = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await subscriptionApi.getPlans();
        
        // Handle both API response formats
        const apiPlans = Array.isArray(response?.data) 
          ? response.data 
          : Array.isArray(response?.data?.data) 
            ? response.data.data 
            : [];
        
        if (!Array.isArray(apiPlans) || apiPlans.length === 0) {
          throw new Error('No plans data received from API');
        }
        
        // Transform backend format to frontend format with validation
        const transformedPlans = apiPlans.map(plan => {
          // Validate required fields
          if (!plan.name || !plan.price || !plan.duration) {
            console.warn('Invalid plan data:', plan);
            return null;
          }
          
          const originalPrice = plan.originalPrice ? Number(plan.originalPrice) : Number(plan.price);
          const price = Number(plan.price);
          
          // Calculate discount if not provided but prices differ
          let discount = plan.discount || 0;
          if (!discount && originalPrice > price) {
            discount = Math.round(((originalPrice - price) / originalPrice) * 100);
          }
          
          return {
            id: plan.id || plan.planType,
            name: plan.name,
            duration: Number(plan.duration),
            price: price,
            originalPrice: originalPrice,
            discount: discount,
            features: Array.isArray(plan.features) ? plan.features : [],
            popular: plan.isPopular || false,
            planType: plan.planType
          };
        }).filter(Boolean);
        
        if (transformedPlans.length === 0) {
          throw new Error('No valid plans could be transformed');
        }
        
        // Sort by duration to ensure consistent ordering
        transformedPlans.sort((a, b) => a.duration - b.duration);
        
        setPlans(transformedPlans);
        
        // Log pricing page view with plan count
        logActivityEvent({
          action: 'PRICING_PAGE_VIEW',
          module: 'SUBSCRIPTIONS',
          details: {
            plansCount: transformedPlans.length,
            timestamp: new Date().toISOString()
          }
        });
      } catch (error) {
        console.error('Failed to fetch plans:', error);
        setError('Không thể tải danh sách gói. Vui lòng thử lại sau.');
        
        // Fallback to config plans if API fails
        const fallbackPlans = config.subscriptionPlans || [];
        if (Array.isArray(fallbackPlans) && fallbackPlans.length > 0) {
          const transformedFallback = fallbackPlans.map((plan, idx) => {
            const originalPrice = plan.originalPrice ? Number(plan.originalPrice) : Number(plan.price);
            const price = Number(plan.price);
            
            // Calculate discount if not provided but prices differ
            let discount = plan.discount || 0;
            if (!discount && originalPrice > price) {
              discount = Math.round(((originalPrice - price) / originalPrice) * 100);
            }
            
            return {
              id: plan.id || idx + 1,
              name: plan.name,
              duration: Number(plan.duration),
              price: price,
              originalPrice: originalPrice,
              discount: discount,
              features: Array.isArray(plan.features) ? plan.features : [],
              popular: plan.popular || false,
              planType: `${plan.duration}_month${plan.duration > 1 ? 's' : ''}`
            };
          });
          setPlans(transformedFallback);
          
          logActivityEvent({
            action: 'PRICING_FALLBACK_USED',
            module: 'SUBSCRIPTIONS',
            details: {
              reason: error.message,
              fallbackPlansCount: transformedFallback.length
            }
          });
        }
      } finally {
        setLoading(false);
      }
    };
    
    fetchPlans();
  }, []);

  const handleSelectPlan = (plan) => {
    // Log plan selection
    logActivityEvent({
      action: 'PLAN_SELECTED',
      module: 'SUBSCRIPTIONS',
      details: {
        planId: plan.id,
        planName: plan.name,
        planDuration: plan.duration,
        planPrice: plan.price,
        userAuthenticated: isAuthenticated,
        hasExistingSubscription: hasSubscription,
        timestamp: new Date().toISOString()
      }
    });
    
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/pricing' } } });
      return;
    }

    if (hasSubscription) {
      logActivityEvent({
        action: 'UPGRADE_ATTEMPT',
        module: 'SUBSCRIPTIONS',
        details: {
          planId: plan.id,
          planName: plan.name
        }
      });
    }

    // Store plan in PaymentContext to prevent data loss on refresh
    selectPlan({
      id: plan.id,
      planType: plan.planType || `${plan.duration}_month${plan.duration > 1 ? 's' : ''}`,
      name: plan.name,
      duration: plan.duration,
      price: plan.price,
      originalPrice: plan.originalPrice,
      discount: plan.discount
    });
    
    navigate('/payment');
  };

  const pricingMeta = PAGE_META.pricing;
  const ogTags = getOpenGraphTags({
    title: pricingMeta.title,
    description: pricingMeta.description,
    type: 'website',
  });
  const twitterTags = getTwitterCardTags({
    title: pricingMeta.title,
    description: pricingMeta.description,
  });

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="min-h-screen py-16">
      <Helmet>
        <title>{pricingMeta.title}</title>
        <meta name="description" content={pricingMeta.description} />
        <meta name="keywords" content="gói premium, đăng ký vaphim, bảng giá, xem phim premium" />
        {ogTags.map((tag, i) => (
          <meta key={`og-${i}`} property={tag.property} content={tag.content} />
        ))}
        {twitterTags.map((tag, i) => (
          <meta key={`tw-${i}`} name={tag.name} content={tag.content} />
        ))}
        <link rel="canonical" href={getCanonicalURL(pricingMeta.path)} />
      </Helmet>
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Chọn gói phù hợp với bạn
          </h1>
          <p className="text-lg text-gray-netflix-light">
            Xem phim không giới hạn với chất lượng cao. Hủy bất cứ lúc nào.
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-500/10 border border-red-500 rounded-lg p-4 mb-8 max-w-2xl mx-auto">
            <p className="text-red-500">{error}</p>
          </div>
        )}

        {/* Current Subscription */}
        {hasSubscription && (
          <div className="bg-primary/10 border border-primary rounded-lg p-6 mb-8 max-w-2xl mx-auto">
            <div className="flex items-start gap-3">
              <Zap className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-xl font-semibold text-white mb-1">
                  Bạn đang sử dụng gói Premium
                </h3>
                <p className="text-gray-netflix-light">
                  Gói của bạn sẽ hết hạn vào ngày 12/01/2026
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Pricing Cards */}
        {plans.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`
                  relative bg-dark-lighter rounded-2xl p-8
                  border-2 transition-all duration-300
                  ${
                    plan.popular
                      ? 'border-primary scale-105 shadow-2xl shadow-primary/20'
                      : 'border-dark hover:border-primary/50'
                  }
                `}
              >
                {/* Popular Badge */}
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="bg-primary text-white px-4 py-1 rounded-full text-sm font-semibold">
                      Phổ biến nhất
                    </span>
                  </div>
                )}

                {/* Plan Header */}
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-white mb-2">
                    {plan.name}
                  </h3>
                  
                  {/* Price */}
                  <div className="mb-2">
                    {plan.originalPrice && plan.originalPrice > plan.price && (
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-gray-netflix line-through text-lg">
                          {formatCurrency(plan.originalPrice)}
                        </span>
                        <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                          -{plan.discount}%
                        </span>
                      </div>
                    )}
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-4xl font-bold text-white">
                        {formatCurrency(plan.price)}
                      </span>
                      <span className="text-gray-netflix">/</span>
                      <span className="text-gray-netflix">
                        {plan.duration} tháng
                      </span>
                    </div>
                  </div>

                  {/* Price per month */}
                  <p className="text-sm text-gray-netflix">
                    {formatCurrency(Math.round(plan.price / plan.duration))}/tháng
                  </p>
                </div>

                {/* Features */}
                <ul className="space-y-4 mb-8">
                  {plan.features && plan.features.length > 0 ? (
                    plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                        <span className="text-gray-netflix-light">{feature}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-gray-netflix-light text-sm">Không có tính năng bổ sung</li>
                  )}
                </ul>

                {/* CTA Button */}
                <Button
                  variant={plan.popular ? 'primary' : 'outline'}
                  fullWidth
                  size="lg"
                  onClick={() => handleSelectPlan(plan)}
                  disabled={hasSubscription}
                >
                  {hasSubscription ? 'Đang sử dụng' : 'Chọn gói này'}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-gray-netflix-light">Không thể tải danh sách gói. Vui lòng thử lại sau.</p>
          </div>
        )}

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto mt-20">
          <h2 className="text-3xl font-bold text-white text-center mb-8">
            Câu hỏi thường gặp
          </h2>
          
          <div className="space-y-4">
            {[
              {
                q: 'Tôi có thể hủy đăng ký bất cứ lúc nào không?',
                a: 'Có, bạn có thể hủy đăng ký bất cứ lúc nào mà không mất phí. Bạn vẫn có thể sử dụng dịch vụ cho đến hết thời gian đã thanh toán.',
              },
              {
                q: 'Có bao nhiêu thiết bị tôi có thể xem cùng lúc?',
                a: 'Bạn có thể xem trên tối đa 4 thiết bị cùng lúc với tài khoản của mình.',
              },
              {
                q: 'Phương thức thanh toán nào được chấp nhận?',
                a: 'Chúng tôi chấp nhận thanh toán qua VNPay, Momo, và ZaloPay.',
              },
              {
                q: 'Tôi có thể thay đổi gói đăng ký không?',
                a: 'Có, bạn có thể nâng cấp hoặc hạ cấp gói đăng ký bất cứ lúc nào trong phần cài đặt tài khoản.',
              },
            ].map((item, index) => (
              <div
                key={index}
                className="bg-dark-lighter rounded-lg p-6 hover:bg-dark transition-colors"
              >
                <h3 className="text-lg font-semibold text-white mb-2">
                  {item.q}
                </h3>
                <p className="text-gray-netflix-light">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingPage;