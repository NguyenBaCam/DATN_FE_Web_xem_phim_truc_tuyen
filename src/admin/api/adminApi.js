import axiosClient from '../../api/axiosClient';

const adminApi = {
  // Dashboard
  getDashboardStats: () => {
    return axiosClient.get('/admin/dashboard/stats');
  },

  // Quản lý người dùng
  getUsers: (params) => {
    return axiosClient.get('/admin/users', { params });
  },

  getUserDetail: (userId) => {
    return axiosClient.get(`/admin/users/${userId}`);
  },

  banUser: (userId) => {
    return axiosClient.post(`/admin/users/${userId}/ban`);
  },

  unbanUser: (userId) => {
    return axiosClient.post(`/admin/users/${userId}/unban`);
  },

  deleteUser: (userId) => {
    return axiosClient.delete(`/admin/users/${userId}`);
  },

  updateUserRole: (userId, role) => {
    return axiosClient.put(`/admin/users/${userId}/role`, { role });
  },

  // Movie Management
  getMovies: (params) => {
    return axiosClient.get('/admin/movies', { params });
  },

  createMovie: (data) => {
    return axiosClient.post('/admin/movies', data);
  },

  getMovieDetail: (movieId) => {
    return axiosClient.get(`/admin/movies/${movieId}`);
  },

  updateMovie: (movieId, data) => {
    return axiosClient.put(`/admin/movies/${movieId}`, data);
  },

  deleteMovie: (movieId) => {
    return axiosClient.delete(`/admin/movies/${movieId}`);
  },

  // Tải lên video
  uploadMovieVideo: (file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('video', file);
    return axiosClient.post('/admin/movies/upload/video', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress
    });
  },

  uploadEpisodeVideo: (file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('episodeVideo', file);
    return axiosClient.post('/admin/episodes/upload/video', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress
    });
  },

  // Comment Management
  getComments: (params) => {
    return axiosClient.get('/admin/comments', { params });
  },

  getCommentDetail: (commentId) => {
    return axiosClient.get(`/admin/comments/${commentId}`);
  },

  approveComment: (commentId) => {
    return axiosClient.post(`/admin/comments/${commentId}/approve`);
  },

  rejectComment: (commentId) => {
    return axiosClient.post(`/admin/comments/${commentId}/reject`);
  },

  deleteComment: (commentId) => {
    return axiosClient.delete(`/admin/comments/${commentId}`);
  },

  // Subscription Management
  getSubscriptions: (params) => {
    return axiosClient.get('/admin/subscriptions', { params });
  },

  getSubscriptionDetail: (subscriptionId) => {
    return axiosClient.get(`/admin/subscriptions/${subscriptionId}`);
  },

  getSubscriptionStats: () => {
    return axiosClient.get('/admin/subscriptions/stats');
  },

  cancelSubscription: (subscriptionId) => {
    return axiosClient.post(`/admin/subscriptions/${subscriptionId}/cancel`);
  },

  // Plan Management
  getPlans: (params) => {
    return axiosClient.get('/admin/plans', { params });
  },

  getPlanById: (planId) => {
    return axiosClient.get(`/admin/plans/${planId}`);
  },

  createPlan: (data) => {
    return axiosClient.post('/admin/plans', data);
  },

  updatePlan: (planId, data) => {
    return axiosClient.put(`/admin/plans/${planId}`, data);
  },

  deletePlan: (planId) => {
    return axiosClient.delete(`/admin/plans/${planId}`);
  },

  togglePlanStatus: (planId) => {
    return axiosClient.patch(`/admin/plans/${planId}/toggle-status`);
  },

  getPlanStatistics: () => {
    return axiosClient.get('/admin/plans/stats');
  },

  getPlanPaymentHistory: (planId, params) => {
    return axiosClient.get(`/admin/plans/${planId}/payments`, { params });
  },

  getAllPaymentHistory: (params) => {
    return axiosClient.get('/admin/plans/payments', { params });
  },

  // Category Management
  getCategories: (params) => {
    return axiosClient.get('/admin/categories', { params });
  },

  getCategoryDetail: (categoryId) => {
    return axiosClient.get(`/admin/categories/${categoryId}`);
  },

  createCategory: (data) => {
    return axiosClient.post('/admin/categories', data);
  },

  updateCategory: (categoryId, data) => {
    return axiosClient.put(`/admin/categories/${categoryId}`, data);
  },

  deleteCategory: (categoryId) => {
    return axiosClient.delete(`/admin/categories/${categoryId}`);
  },

  toggleCategoryStatus: (categoryId) => {
    return axiosClient.patch(`/admin/categories/${categoryId}/toggle`);
  },

  // Episode Management
  getEpisodes: (params) => {
    return axiosClient.get('/admin/episodes', { params });
  },

  getEpisodeDetail: (episodeId) => {
    return axiosClient.get(`/admin/episodes/${episodeId}`);
  },

  getEpisodesByMovie: (movieId, params) => {
    return axiosClient.get(`/admin/episodes/movie/${movieId}`, { params });
  },

  createEpisode: (data) => {
    return axiosClient.post('/admin/episodes', data);
  },

  updateEpisode: (episodeId, data) => {
    return axiosClient.put(`/admin/episodes/${episodeId}`, data);
  },

  deleteEpisode: (episodeId) => {
    return axiosClient.delete(`/admin/episodes/${episodeId}`);
  },

  toggleEpisodeStatus: (episodeId) => {
    return axiosClient.patch(`/admin/episodes/${episodeId}/toggle`);
  },

  syncEpisodesFromKkphim1: (movieId, kkphimSlug, type, tmdbId) => {
    const body = { kkphimSlug };
    if (type) body.type = type;
    if (tmdbId) body.tmdbId = tmdbId;
    return axiosClient.post(`/admin/episodes/${movieId}/sync-kkphim1`, body);
  },

  // Reports & Analytics
  getRevenueReport: (params) => {
    return axiosClient.get('/admin/reports/revenue', { params });
  },

  getRevenueStats: (params) => {
    return axiosClient.get('/admin/statistics/revenue', { params });
  },

  getMovieStats: (period) => {
    return axiosClient.get('/admin/statistics/movies', { params: { period } });
  },

  getUserGrowthReport: (params) => {
    return axiosClient.get('/admin/reports/user-growth', { params });
  },

  getMovieViewsReport: (params) => {
    return axiosClient.get('/admin/reports/movie-views', { params });
  },

  getTopMovies: (params) => {
    return axiosClient.get('/admin/reports/top-movies', { params });
  },

  getTopUsers: (params) => {
    return axiosClient.get('/admin/reports/top-users', { params });
  },

  // Xuất báo cáo
  exportRevenueReport: (params) => {
    return axiosClient.get('/admin/reports/export/revenue', { params });
  },

  exportUsersReport: (params) => {
    return axiosClient.get('/admin/reports/export/users', { params });
  },

  exportSubscriptionsReport: (params) => {
    return axiosClient.get('/admin/reports/export/subscriptions', { params });
  },

  // Notification Management
  getNotifications: (params) => {
    return axiosClient.get('/admin/notifications', { params });
  },

  getNotificationStats: () => {
    return axiosClient.get('/admin/notifications/stats');
  },

  updateNotification: (notificationId, data) => {
    return axiosClient.put(`/admin/notifications/admin/${notificationId}`, data);
  },

  deleteNotification: (notificationId) => {
    return axiosClient.delete(`/admin/notifications/admin/${notificationId}`);
  },

  sendNotification: (data) => {
    return axiosClient.post('/admin/notifications/send', data);
  },

  // Activity Logs
  getActivityLogs: (params) => {
    return axiosClient.get('/admin/activity-logs', { params });
  },

  post: (url, data) => {
    return axiosClient.post(url, data);
  },

  // Cài đặt
  getSettings: () => {
    return axiosClient.get('/admin/settings');
  },

  updateSettings: (data) => {
    return axiosClient.put('/admin/settings', data);
  },
};

export default adminApi;