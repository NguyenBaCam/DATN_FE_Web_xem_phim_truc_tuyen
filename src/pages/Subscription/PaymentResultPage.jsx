import { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { CheckCircle, XCircle, Home, Receipt } from 'lucide-react';
import Button from '../../components/common/Button/Button';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';
import paymentApi from '../../api/paymentApi';
import config from '../../config';
import Loading from '../../components/common/Loading/Loading';
import userApi from '../../api/userApi';
import { subscriptionHelpers } from '../../api/backendHelpers';
import { updateSubscription, loginSuccess } from '../../store/slices/authSlice';
import { trackPaymentComplete, trackEvent } from '../../utils/gtag';

const PaymentResultPage = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [verifying, setVerifying] = useState(false);
  const { success, plan: statePlan, method: stateMethod, paymentMethod, transactionId, amount } = location.state || {};
  const [subscriptionInfo, setSubscriptionInfo] = useState({ status: null, endDate: null, startDate: null });

  // Suy ra plan và method sớm để tránh TDZ trong effects
  const plan = statePlan || null;
  const method = paymentMethod || stateMethod || 'vnpay';

  useEffect(() => {
    // Nếu không có state, thử xác minh qua query params (callback từ cổng thanh toán)
    const hasState = !!location.state;
    const hasQuery = location.search && location.search.length > 1;
    if (!hasState && hasQuery) {
      const params = Object.fromEntries(searchParams.entries());
      const normalizeAmount = (data, params) => {
        // Thử các trường số tiền khác nhau
        let amt = Number(
          data?.amount ?? data?.amount_vnd ?? data?.total ?? data?.price ??
          params?.amount ?? params?.amount_vnd ?? params?.total ?? params?.price ?? params?.vnp_Amount
        );
        if (!isNaN(amt) && amt > 1000 && (params?.vnp_Amount || String(amt).endsWith('00'))) {
          // VNPay thường trả về VND * 100
          amt = Math.round(amt / 100);
        }
        return isNaN(amt) ? undefined : amt;
      };

      const resolvePlan = (data, params) => {
        // Ưu tiên: backend trả về object plan đầy đủ
        if (data?.plan && data.plan.name && data.plan.price) return data.plan;

        // Nếu backend trả về planType, ánh xạ theo khoảng thời gian/giá cố định
        if (data?.planType) {
          const byType = config.subscriptionPlans.find((p) => {
            if (data.planType === '1_month') return p.duration === 1;
            if (data.planType === '3_months') return p.duration === 3;
            if (data.planType === '6_months') return p.duration === 6;
            return false;
          });
          if (byType) return byType;
        }

        // Thử planId ở nhiều hình thức khác nhau
        const rawId = data?.planId || data?.plan_id || params?.planId || params?.plan_id;
        const id = rawId ? Number(rawId) : undefined;
        if (id) {
          const byId = config.subscriptionPlans.find(p => Number(p.id) === id);
          if (byId) return byId;
        }

        // Thử khớp theo khoảng thời gian + số tiền nếu có
        const duration = Number(data?.duration ?? params?.duration);
        const amount = normalizeAmount(data, params);
        if (duration && amount) {
          const byPrice = config.subscriptionPlans.find(p => p.duration === Number(duration) && Number(p.price) === Number(amount));
          if (byPrice) return byPrice;
        }

        return null;
      };

      const verify = async () => {
        try {
          setVerifying(true);
          const res = await paymentApi.verifyPayment(params);
          const data = res?.data?.data ?? res?.data ?? res;
          const resolvedPlan = resolvePlan(data, params);
          const verifiedState = {
            success: data?.success ?? false,
            plan: resolvedPlan,
            method: data?.method || data?.gateway || data?.provider || params?.method || 'vnpay',
            transactionId: data?.transactionId || data?.txnRef || data?.order_id || data?.orderId || params?.vnp_TxnRef || params?.order_id || params?.orderId,
          };
          navigate('/payment/result', { replace: true, state: verifiedState });
        } catch (error) {
          console.error('Payment verify failed:', error);
          navigate('/payment/result', { replace: true, state: { success: false } });
        } finally {
          setVerifying(false);
        }
      };
      verify();
    }
  }, [location.state, location.search, navigate, searchParams]);

  // Cập nhật subscription vào store ngay khi thanh toán thành công
  useEffect(() => {
    const syncSubscription = async () => {
      try {
  // Ưu tiên: chi tiết đăng ký từ /subscriptions/current để lấy ngày bắt đầu/kết thúc
        const current = await subscriptionHelpers.getStatus();
        const sub = current?.data || current?.subscription || current;
        if (sub && (sub.endDate || sub.startDate)) {
          dispatch(updateSubscription(sub));
          setSubscriptionInfo({
            status: sub?.status || sub?.subscriptionStatus || 'premium',
            endDate: sub?.endDate || sub?.subscriptionEndDate || null,
            startDate: sub?.startDate || sub?.subscriptionStartDate || null,
          });
        } else {
          // Quay lại hồ sơ người dùng
          const profile = await userApi.getProfile();
          const status = profile?.subscriptionStatus || profile?.user?.subscriptionStatus;
          const endDate = profile?.subscriptionEndDate || profile?.user?.subscriptionEndDate;
          dispatch(updateSubscription({ status, endDate }));
          setSubscriptionInfo({ status, endDate, startDate: null });
        }

        // Buộc tải lại hồ sơ đầy đủ để cập nhật UI ở mọi nơi (trang Profile, menu, v.v.)
        const freshProfile = await userApi.getProfile();
        const userData = freshProfile?.data || freshProfile?.user || freshProfile;
        if (userData) {
          const token = localStorage.getItem('vaphim_token') || sessionStorage.getItem('vaphim_token');
          dispatch(loginSuccess({ user: userData, token }));
        }
      } catch (error) {
        console.error('Sync subscription failed:', error);
      }
    };
    if (success) {
      syncSubscription();
    }
  }, [success, dispatch]);

  // Theo dõi các sự kiện thanh toán GA4
  useEffect(() => {
    if (!location.state) return;
    
    if (success && statePlan) {
      // Theo dõi thanh toán thành công
      trackPaymentComplete({
        transactionId: transactionId || 'TXN' + Date.now(),
        plan: statePlan.name,
        amount: statePlan.price,
      });
    } else if (success === false) {
      // Theo dõi thanh toán thất bại
      trackEvent('payment_failed', {
        payment_method: method || 'unknown',
        plan: statePlan?.name || 'unknown',
      });
    }
  }, [success, statePlan, transactionId, method, location.state]);

  if (verifying) {
    return <Loading fullScreen />;
  }
  if (!location.state) {
    return null;
  }

  // Plan/method được suy ra ở trên; tránh khai báo lại để ngăn lỗi TDZ/redeclare

  // Ngày thanh toán = thời điểm hiện tại
  const paymentDate = new Date();
  
  // Ngày bắt đầu gói: ưu tiên từ server, không có thì = ngày thanh toán
  const startDate = subscriptionInfo.startDate 
    ? new Date(subscriptionInfo.startDate) 
    : paymentDate;
  
  // Ngày hết hạn: ưu tiên từ server, không có thì tính từ startDate + duration
  const expiryDate = subscriptionInfo.endDate
    ? new Date(subscriptionInfo.endDate)
    : (() => {
        const d = new Date(startDate);
        d.setMonth(d.getMonth() + (plan?.duration || 0));
        return d;
      })();
  const displayAmount = amount ?? plan?.price;
  const displayStatus = subscriptionInfo.status || 'premium';

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-2xl mx-auto">
        {success ? (
          // Trạng thái Thành công
          <div className="text-center">
            <div className="bg-green-500/10 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-16 h-16 text-green-500" />
            </div>

            <h1 className="text-4xl font-bold text-white mb-4">
              Thanh toán thành công!
            </h1>
            
            <p className="text-lg text-gray-netflix-light mb-8">
              Cảm ơn bạn đã đăng ký gói Premium của VaPhim
            </p>

            {/* Transaction Details */}
            <div className="bg-dark-lighter rounded-lg p-8 mb-8 text-left">
              <div className="flex items-center gap-2 mb-6">
                <Receipt className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-semibold text-white">
                  Thông tin giao dịch
                </h2>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between py-3 border-b border-dark">
                  <span className="text-gray-netflix-light">Mã giao dịch</span>
                  <span className="text-white font-mono">
                    {transactionId || 'TXN' + Date.now()}
                  </span>
                </div>

                <div className="flex justify-between py-3 border-b border-dark">
                  <span className="text-gray-netflix-light">Gói đăng ký</span>
                  <span className="text-white font-semibold">{plan?.name}</span>
                </div>

                <div className="flex justify-between py-3 border-b border-dark">
                  <span className="text-gray-netflix-light">Thời hạn</span>
                  <span className="text-white">{plan?.duration} tháng</span>
                </div>

                <div className="flex justify-between py-3 border-b border-dark">
                  <span className="text-gray-netflix-light">Phương thức</span>
                  <span className="text-white capitalize">{method}</span>
                </div>

                <div className="flex justify-between py-3 border-b border-dark">
                  <span className="text-gray-netflix-light">Trạng thái gói</span>
                  <span className="text-white uppercase">{displayStatus}</span>
                </div>

                <div className="flex justify-between py-3 border-b border-dark">
                  <span className="text-gray-netflix-light">Ngày thanh toán</span>
                  <span className="text-white">
                    {paymentDate.toLocaleString('vi-VN', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit'
                    })}
                  </span>
                </div>

                <div className="flex justify-between py-3 border-b border-dark">
                  <span className="text-gray-netflix-light">Ngày hết hạn</span>
                  <span className="text-white">
                    {expiryDate.toLocaleString('vi-VN', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>

                <div className="flex justify-between items-center py-3 bg-dark rounded-lg px-4">
                  <span className="text-lg text-white font-semibold">Tổng thanh toán</span>
                  <span className="text-2xl text-primary font-bold">
                    {formatCurrency(displayAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Features */}
            <div className="bg-primary/10 border border-primary rounded-lg p-6 mb-8">
              <h3 className="text-lg font-semibold text-white mb-4">
                🎉 Bạn đã được kích hoạt các tính năng Premium
              </h3>
              <ul className="space-y-2 text-left text-gray-netflix-light">
                {plan?.features?.map((feature, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/">
                <Button
                  variant="primary"
                  size="lg"
                  leftIcon={<Home className="w-5 h-5" />}
                >
                  Về trang chủ
                </Button>
              </Link>
              <Link to="/profile">
                <Button variant="outline" size="lg">
                  Xem thông tin tài khoản
                </Button>
              </Link>
            </div>

            {/* Email Notice */}
            <p className="text-sm text-gray-netflix mt-8">
              Hóa đơn điện tử đã được gửi đến email của bạn
            </p>
          </div>
        ) : (
          // Failure State
          <div className="text-center">
            <div className="bg-red-500/10 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
              <XCircle className="w-16 h-16 text-red-500" />
            </div>

            <h1 className="text-4xl font-bold text-white mb-4">
              Thanh toán thất bại
            </h1>
            
            <p className="text-lg text-gray-netflix-light mb-8">
              Giao dịch của bạn không thể hoàn tất. Vui lòng thử lại.
            </p>

            {/* Error Details */}
            <div className="bg-dark-lighter rounded-lg p-6 mb-8">
              <h3 className="text-white font-semibold mb-2">
                Lý do có thể:
              </h3>
              <ul className="text-left text-gray-netflix-light space-y-2">
                <li>• Thông tin thanh toán không chính xác</li>
                <li>• Tài khoản không đủ số dư</li>
                <li>• Giao dịch bị từ chối bởi ngân hàng</li>
                <li>• Kết nối mạng không ổn định</li>
              </ul>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/pricing">
                <Button variant="primary" size="lg">
                  Thử lại
                </Button>
              </Link>
              <Link to="/">
                <Button variant="outline" size="lg">
                  Về trang chủ
                </Button>
              </Link>
            </div>

            {/* Support */}
            <p className="text-sm text-gray-netflix mt-8">
              Cần hỗ trợ?{' '}
              <a href="/contact" className="text-primary hover:underline">
                Liên hệ với chúng tôi
              </a>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentResultPage;