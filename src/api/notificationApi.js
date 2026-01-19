import axiosClient from './axiosClient';
import { mapPaginationFromAPI } from '../utils/dataMapper';

const notificationApi = {
  // Get user notifications
  // Backend: {success, message, data: {notifications: [...], pagination: {...}}}
  // axiosClient returns full response
  getNotifications: async (params) => {
    const response = await axiosClient.get('/notifications', { params });
    console.log('🔔 [notificationApi] Raw axiosClient response:', response);
    console.log('🔔 [notificationApi] response.data:', response.data);
    
    // Backend structure: response.data = {notifications: [...], pagination: {...}}
    const responseData = response.data || {};
    return {
      notifications: responseData.notifications || [],
      pagination: responseData.pagination ? mapPaginationFromAPI(responseData.pagination) : null,
    };
  },

  // Get unread count
  getUnreadCount: async () => {
    const response = await axiosClient.get('/notifications/unread-count');
    return response.count || 0;
  },

  // Mark notification as read
  markAsRead: (notificationId) => {
    return axiosClient.put(`/notifications/${notificationId}/read`);
  },

  // Mark all as read
  markAllAsRead: () => {
    return axiosClient.put('/notifications/read-all');
  },

  // Delete notification
  deleteNotification: (notificationId) => {
    return axiosClient.delete(`/notifications/${notificationId}`);
  },

  // Delete all notifications
  deleteAll: () => {
    return axiosClient.delete('/notifications');
  },

  // Get notification preferences
  getPreferences: () => {
    return axiosClient.get('/notifications/preferences');
  },

  // Update notification preferences
  updatePreferences: (preferences) => {
    return axiosClient.put('/notifications/preferences', preferences);
  },

  // Admin: Send notification to user(s)
  sendNotification: (data) => {
    return axiosClient.post('/admin/notifications/send', data);
  },

  // Admin: Get all notifications
  getAllNotifications: (params) => {
    return axiosClient.get('/admin/notifications', { params });
  },

  // Admin: Delete notification
  adminDeleteNotification: (notificationId) => {
    return axiosClient.delete(`/admin/notifications/${notificationId}`);
  },
};

export default notificationApi;
