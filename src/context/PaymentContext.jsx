import { createContext, useState, useEffect } from 'react';

const PaymentContext = createContext();

const STORAGE_KEY = 'vaphim_payment_state';

export const PaymentProvider = ({ children }) => {
  const [paymentState, setPaymentState] = useState(() => {
    // Khởi tạo từ sessionStorage để giữ trạng thái qua lần tải lại trang
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Không thể parse trạng thái thanh toán:', e);
      }
    }
    return {
      selectedPlan: null,
      paymentMethod: 'vnpay',
      transactionId: null,
      isPending: false,
      error: null,
    };
  });

  // Đồng bộ lên sessionStorage mỗi khi trạng thái thay đổi
  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(paymentState));
  }, [paymentState]);

  const selectPlan = (plan) => {
    setPaymentState((prev) => ({
      ...prev,
      selectedPlan: plan,
      error: null,
    }));
  };

  const selectPaymentMethod = (method) => {
    setPaymentState((prev) => ({
      ...prev,
      paymentMethod: method,
    }));
  };

  const startPayment = (transactionId) => {
    // Bắt đầu một phiên thanh toán với mã giao dịch
    setPaymentState((prev) => ({
      ...prev,
      transactionId,
      isPending: true,
      error: null,
    }));
  };

  const completePayment = (success, error = null) => {
    // Hoàn tất thanh toán: nếu thành công, xoá lỗi; nếu thất bại, lưu thông tin lỗi
    setPaymentState((prev) => ({
      ...prev,
      isPending: false,
      error: success ? null : error,
    }));
  };

  const clearPayment = () => {
    // Xoá toàn bộ trạng thái thanh toán và dọn dẹp sessionStorage
    setPaymentState({
      selectedPlan: null,
      paymentMethod: 'vnpay',
      transactionId: null,
      isPending: false,
      error: null,
    });
    sessionStorage.removeItem(STORAGE_KEY);
  };

  const value = {
    ...paymentState,
    selectPlan,
    selectPaymentMethod,
    startPayment,
    completePayment,
    clearPayment,
  };

  return <PaymentContext.Provider value={value}>{children}</PaymentContext.Provider>;
};

export default PaymentContext;
