import axiosClient from './axiosClient';
import config from '../config';

/**
 * Kiểm tra kết nối Backend
 * Gọi hàm này để xác nhận backend có thể truy cập được
 */
const testBackendConnection = async () => {
  try {
    console.log('🔍 Testing backend connection...');
    console.log('Backend URL:', config.api.baseURL);
    
    // Thử ping endpoint kiểm tra sức khoẻ hệ thống (health)
    const response = await axiosClient.get('/health');
    console.log('✅ Backend connection successful:', response);
    return { success: true, message: 'Kết nối Backend thành công', data: response };
  } catch (error) {
    console.error('❌ Backend connection failed:', error);
    return {
      success: false,
      message: error.message || 'Không thể kết nối tới backend',
      error: error.response?.data || error,
    };
  }
};

/**
 * Rating API
 * API đánh giá phim/TV (cần backend triển khai đầy đủ)
 */
const ratingApi = {
  // Lấy điểm đánh giá của người dùng cho một phim
  getUserRating: (movieId) => {
    return axiosClient.get(`/ratings/movie/${movieId}`);
  },

  // Đánh giá phim (thang điểm 1-10)
  rateMovie: (movieId, rating, movieData = {}) => {
    return axiosClient.post('/ratings', {
      tmdbId: movieId,
      rating,
      ...movieData,
    });
  },

  // Cập nhật điểm đánh giá
  updateRating: (movieId, rating) => {
    return axiosClient.put(`/ratings/movie/${movieId}`, { rating });
  },

  // Xoá điểm đánh giá
  deleteRating: (movieId) => {
    return axiosClient.delete(`/ratings/movie/${movieId}`);
  },

  // Lấy điểm đánh giá trung bình của một phim
  getMovieRating: (movieId) => {
    return axiosClient.get(`/ratings/movie/${movieId}/average`);
  },

  // Lấy toàn bộ đánh giá của người dùng
  getUserRatings: (params = {}) => {
    return axiosClient.get('/ratings/my-ratings', { params });
  },
};

/**
 * Trợ giúp API đăng ký (Subscription)
 */
const subscriptionHelpers = {
  // Lấy danh sách gói đăng ký
  getPlans: () => {
    return axiosClient.get('/subscriptions/plans');
  },

  // Lấy trạng thái đăng ký hiện tại
  getStatus: () => {
    return axiosClient.get('/subscriptions/current');
  },

  // Đăng ký một gói
  subscribe: (planId, paymentMethod = 'vnpay') => {
    return axiosClient.post('/subscriptions/subscribe', {
      planId,
      paymentMethod,
    });
  },

  // Hủy đăng ký
  cancel: (reason = '') => {
    return axiosClient.post('/subscriptions/cancel', { reason });
  },

  // Kiểm tra người dùng có đăng ký đang hoạt động hay không
  checkActive: async () => {
    try {
      const response = await axiosClient.get('/subscriptions/check');
      return response.isActive || false;
    } catch (error) {
      console.error('Kiểm tra đăng ký thất bại:', error);
      return false;
    }
  },
};

export { testBackendConnection, ratingApi, subscriptionHelpers };
export default { testBackendConnection, ratingApi, subscriptionHelpers };
