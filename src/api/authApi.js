import axiosClient from './axiosClient';
import { mapUserFromAPI, mapUserToAPI } from '../utils/dataMapper';

const authApi = {
  // Đăng nhập
  login: async (credentials) => {
    const response = await axiosClient.post('/auth/login', credentials);
    // Backend trả về: { user: { MaNguoiDung, Email, HoTen, ... }, accessToken, refreshToken }
    return {
      ...response,
      user: response.user ? mapUserFromAPI(response.user) : null,
    };
  },

  // Đăng ký
  register: async (userData) => {
    const response = await axiosClient.post('/auth/register', userData);
    return {
      ...response,
      user: response.user ? mapUserFromAPI(response.user) : null,
    };
  },

  // Đăng xuất
  logout: () => {
    return axiosClient.post('/auth/logout');
  },

  // Quên mật khẩu - gửi email đặt lại
  forgotPassword: (email) => {
    return axiosClient.post('/auth/forgot-password', { email });
  },

  // Yêu cầu OTP tới email (demo)
  requestOtp: (email) => {
    return axiosClient.post('/auth/request-otp', { email });
  },

  // Đăng nhập bằng OTP (demo)
  loginWithOtp: (email, otp) => {
    return axiosClient.post('/auth/login-otp', { email, otp });
  },

  // Đặt lại mật khẩu bằng token
  resetPassword: (token, newPassword) => {
    return axiosClient.post('/auth/reset-password', {
      token,
      password: newPassword,
    });
  },

  // Đổi mật khẩu (cho người dùng đã đăng nhập)
  changePassword: (oldPassword, newPassword) => {
    return axiosClient.put('/auth/change-password', {
      oldPassword,
      newPassword,
    });
  },

  // Xác thực email
  verifyEmail: (token) => {
    return axiosClient.post('/auth/verify-email', { token });
  },

  // Làm mới token
  refreshToken: (refreshToken) => {
    return axiosClient.post('/auth/refresh-token', { refreshToken });
  },

  // Lấy người dùng hiện tại
  getCurrentUser: async () => {
    const response = await axiosClient.get('/auth/me');
    return mapUserFromAPI(response);
  },

  // Kiểm tra email đã tồn tại
  checkEmail: (email) => {
    return axiosClient.post('/auth/check-email', { email });
  },

  // Kiểm tra tên dùng đã tồn tại
  checkUsername: (username) => {
    return axiosClient.post('/auth/check-username', { username });
  },
};

export default authApi;