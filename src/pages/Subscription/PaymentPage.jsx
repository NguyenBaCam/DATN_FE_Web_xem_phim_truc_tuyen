import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Smartphone, QrCode, ShieldCheck, AlertCircle } from 'lucide-react';
import Button from '../../components/common/Button/Button';
import { formatCurrency } from '../../utils/formatCurrency';
import paymentApi from '../../api/paymentApi';
import axiosClient from '../../api/axiosClient';
import { usePayment } from '../../context/usePaymentContext';
import config from '../../config';

const methods = [
  { key: 'vnpay', label: 'VNPay', icon: CreditCard, description: 'Thanh toán qua cổng VNPay' },
  { key: 'momo', label: 'MoMo', icon: Smartphone, description: 'Thanh toán qua ví MoMo' },
  { key: 'zalopay', label: 'ZaloPay', icon: QrCode, description: 'Thanh toán qua ZaloPay' },
];

const PaymentPage = () => {
  const navigate = useNavigate();
  const { selectedPlan, paymentMethod: contextMethod, selectPaymentMethod, startPayment } = usePayment();
  const [method, setMethod] = useState(contextMethod || 'vnpay');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Redirect if no plan selected
  useEffect(() => {
    if (!selectedPlan) {
      navigate('/pricing', { replace: true });
    }
  }, [selectedPlan, navigate]);

  const total = useMemo(() => selectedPlan?.price ?? 0, [selectedPlan]);

  const handleMethodChange = (newMethod) => {
    setMethod(newMethod);
    selectPaymentMethod(newMethod);
  };

  const createAndRedirect = async () => {
    if (!selectedPlan) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const inferredPlanType = selectedPlan.planType
        || (selectedPlan.duration === 1 ? '1_month'
          : selectedPlan.duration === 3 ? '3_months'
          : selectedPlan.duration === 6 ? '6_months'
          : undefined);

      const payload = { 
        planType: inferredPlanType,
        paymentMethod: method,
        returnUrl: config.payment.returnUrl 
      };
      
      // Single backend endpoint; frontend helper sets paymentMethod
      let res;
      switch (method) {
        case 'momo':
          res = await paymentApi.createMomoPayment(payload);
          break;
        case 'zalopay':
          res = await paymentApi.createZaloPayPayment(payload);
          break;
        case 'vnpay':
        default:
          res = await paymentApi.createVNPayPayment(payload);
          break;
      }

      const paymentData = res?.data || res;
      const transactionId = paymentData?.payment?.transactionId || paymentData?.transactionId;
      const paymentId = paymentData?.payment?.id || paymentData?.id;
      
      // Store transaction ID
      if (transactionId) {
        startPayment(transactionId);
      }

      // Graduation-project sandbox: cập nhật subscription ngay sau khi tạo payment
      if (paymentId) {
        try {
          await axiosClient.post('/subscriptions/subscribe', {
            planType: selectedPlan.planType,
            paymentId,
          });
        } catch (err) {
          console.error('Subscribe after payment failed:', err);
        }
      }

      // Graduation-project sandbox: không mở cổng thanh toán thật, chỉ điều hướng sang trang kết quả
      navigate('/payment/result', {
        replace: true,
        state: {
          success: true,
          transactionId,
          paymentMethod: method,
          plan: selectedPlan,
          amount: selectedPlan.price,
          sandbox: true,
        },
      });
    } catch (error) {
      console.error('Payment creation failed:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Có lỗi xảy ra khi tạo thanh toán';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  if (!selectedPlan) return null;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto grid md:grid-cols-2 gap-8">
        {/* Order Summary */}
        <div className="bg-dark-lighter rounded-xl p-6 border border-dark">
          <h2 className="text-xl font-semibold text-white mb-4">Tóm tắt đơn hàng</h2>
          <div className="space-y-3 text-gray-netflix-light">
            <div className="flex justify-between"><span>Gói</span><span className="text-white font-medium">{selectedPlan.name}</span></div>
            <div className="flex justify-between"><span>Thời hạn</span><span className="text-white font-medium">{selectedPlan.duration} tháng</span></div>
            {selectedPlan.originalPrice && (
              <div className="flex justify-between text-sm">
                <span>Giá gốc</span>
                <span className="line-through">{formatCurrency(selectedPlan.originalPrice)}</span>
              </div>
            )}
            {selectedPlan.discount && (
              <div className="flex justify-between text-sm text-green-500">
                <span>Giảm giá</span>
                <span>-{selectedPlan.discount}%</span>
              </div>
            )}
            <div className="flex justify-between items-center pt-3 mt-3 border-t border-dark">
              <span className="text-white font-semibold">Tổng thanh toán</span>
              <span className="text-2xl text-primary font-bold">{formatCurrency(total)}</span>
            </div>
          </div>
          <div className="mt-6 flex items-center gap-2 text-xs text-gray-netflix">
            <ShieldCheck className="w-4 h-4 text-primary" />
            <span>Giao dịch an toàn, bảo mật thông tin thanh toán</span>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="bg-dark-lighter rounded-xl p-6 border border-dark">
          <h2 className="text-xl font-semibold text-white mb-4">Chọn phương thức thanh toán</h2>
          
          {error && (
            <div className="mb-4 p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-red-500">{error}</div>
            </div>
          )}
          
          <div className="space-y-3">
            {methods.map(({ key, label, description }) => {
              const PaymentIcon = methods.find(m => m.key === key)?.icon;
              return (
              <label key={key} className={`flex items-center gap-4 p-4 rounded-lg cursor-pointer border transition-all ${method === key ? 'border-primary bg-primary/10' : 'border-dark hover:border-primary/40'}`}>
                <input
                  type="radio"
                  name="payment-method"
                  value={key}
                  checked={method === key}
                  onChange={() => handleMethodChange(key)}
                  className="hidden"
                />
                <div className="w-10 h-10 rounded-md bg-dark flex items-center justify-center">
                  <PaymentIcon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-white font-medium">{label}</p>
                  <p className="text-sm text-gray-netflix">{description}</p>
                </div>
              </label>
            );
            })}
          </div>

          <Button 
            className="mt-6 w-full" 
            size="lg" 
            variant="primary" 
            loading={loading} 
            disabled={loading}
            onClick={createAndRedirect}
          >
            {loading ? 'Đang xử lý...' : 'Thanh toán'}
          </Button>
          
          <p className="mt-4 text-xs text-center text-gray-netflix">
            Bằng việc thanh toán, bạn đồng ý với{' '}
            <a href="/terms" className="text-primary hover:underline">Điều khoản dịch vụ</a>
            {' '}và{' '}
            <a href="/privacy" className="text-primary hover:underline">Chính sách bảo mật</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
