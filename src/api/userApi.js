import axiosClient from './axiosClient';
import { mapUserFromAPI, mapUserToAPI } from '../utils/dataMapper';

const userApi = {
  // Lấy thông tin hồ sơ người dùng
  getProfile: async () => {
    const response = await axiosClient.get('/users/profile');
    return mapUserFromAPI(response);
  },

  // Cập nhật hồ sơ người dùng
  updateProfile: async (data) => {
    const apiData = mapUserToAPI(data);
    const response = await axiosClient.put('/users/profile', apiData);
    return mapUserFromAPI(response);
  },

  // Tải lên ảnh đại diện
  uploadAvatar: async (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    const response = await axiosClient.post('/users/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return mapUserFromAPI(response);
  },

  // Lấy thống kê người dùng (số mục yêu thích, lịch sử xem, v.v.)
  getStats: () => {
    return axiosClient.get('/users/stats');
  },

  // Lấy thông tin gói đăng ký của người dùng
  getSubscription: () => {
    return axiosClient.get('/users/subscription');
  },

  // Lấy danh sách thiết bị đã đăng nhập
  getDevices: () => {
    return axiosClient.get('/users/devices');
  },

  // Đăng xuất khỏi một thiết bị cụ thể
  logoutDevice: (deviceId) => {
    return axiosClient.post(`/users/devices/${deviceId}/logout`);
  },

  // Đăng xuất khỏi tất cả thiết bị khác
  logoutAllDevices: () => {
    return axiosClient.post('/users/devices/logout-all');
  },

  // Lấy cài đặt thông báo
  getNotificationSettings: () => {
    return axiosClient.get('/users/notification-settings');
  },

  // Cập nhật cài đặt thông báo
  updateNotificationSettings: (settings) => {
    return axiosClient.put('/users/notification-settings', settings);
  },

  // Xoá tài khoản
  deleteAccount: (password) => {
    return axiosClient.delete('/users/account', {
      data: { password },
    });
  },

  // Đổi mật khẩu
  changePassword: (data) => {
    return axiosClient.put('/users/change-password', data);
  },

  // Lấy lịch sử xem
  getWatchHistory: async (page = 1, limit = 20) => {
    const response = await axiosClient.get('/watch-history', {
      params: { page, limit },
    });
    return {
      data: response.data || [],
      pagination: response.pagination,
    };
  },

  // Xoá một mục khỏi lịch sử xem
  removeWatchHistory: (movieId, episodeId) => {
    return axiosClient.delete(`/watch-history/${movieId}`, {
      params: episodeId ? { episodeId } : undefined,
    });
  },

  // Xoá toàn bộ lịch sử xem
  clearWatchHistory: () => {
    return axiosClient.delete('/watch-history/all');
  },

  // Lấy danh sách yêu thích (Backend already returns English)
  getFavorites: async (page = 1, limit = 20) => {
    const response = await axiosClient.get('/favorites', {
      params: { page, limit },
    });
    return {
      data: response.data || [],
      pagination: response.pagination,
    };
  },

  // Lấy danh sách xem sau (Backend already returns English)
  getWatchLater: async (page = 1, limit = 20) => {
    const response = await axiosClient.get('/watch-later', {
      params: { page, limit },
    });
    return {
      data: response.data || [],
      pagination: response.pagination,
    };
  },
};

export default userApi;