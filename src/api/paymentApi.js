import axiosClient from './axiosClient';

const paymentApi = {
  // Create payment
  createPayment: (data) => {
    return axiosClient.post('/payments/create', data);
  },

  // Unified create (VNPay / MoMo / ZaloPay)
  createVNPayPayment: (data) => {
    return axiosClient.post('/payments/create', { ...data, paymentMethod: 'vnpay' });
  },

  createMomoPayment: (data) => {
    return axiosClient.post('/payments/create', { ...data, paymentMethod: 'momo' });
  },

  createZaloPayPayment: (data) => {
    return axiosClient.post('/payments/create', { ...data, paymentMethod: 'zalopay' });
  },

  // Verify payment callback
  verifyPayment: (params) => {
    return axiosClient.get('/payments/verify', { params });
  },

  // Get payment history
  getPaymentHistory: (params) => {
    return axiosClient.get('/payments/history', { params });
  },

  // Get payment details
  getPaymentDetails: (paymentId) => {
    return axiosClient.get(`/payments/${paymentId}`);
  },

  // Cancel payment
  cancelPayment: (paymentId) => {
    return axiosClient.post(`/payments/${paymentId}/cancel`);
  },

  // Refund payment
  refundPayment: (paymentId, reason) => {
    return axiosClient.post(`/payments/${paymentId}/refund`, { reason });
  },
};

export default paymentApi;