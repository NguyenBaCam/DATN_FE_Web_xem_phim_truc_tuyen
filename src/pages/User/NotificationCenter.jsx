import { useState, useEffect } from 'react';
import { Bell, Trash2, Check, CheckSquare, Filter, X } from 'lucide-react';
import MainLayout from '../../components/layout/MainLayout';
import Button from '../../components/common/Button/Button';
import Modal, { ConfirmModal } from '../../components/common/Modal/Modal';
import { formatDate } from '../../utils/formatDate';
import { showToast } from '../../store/slices/uiSlice';
import { useDispatch } from 'react-redux';
import notificationApi from '../../api/notificationApi';

const NotificationCenter = () => {
  const dispatch = useDispatch();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilter, setShowFilter] = useState(false);
  const [selectedNotifications, setSelectedNotifications] = useState([]);
  const [filters, setFilters] = useState({
    isRead: '',
    type: '',
  });
  const [stats, setStats] = useState({
    total: 0,
    unread: 0,
    read: 0,
  });

  const NOTIFICATION_TYPES = [
    'SYSTEM',
    'CONTENT_UPDATE',
    'SUBSCRIPTION',
    'PAYMENT',
    'SECURITY',
    'ALERT',
    'INFO'
  ];

  const NOTIFICATION_COLORS = {
    'SYSTEM': 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    'CONTENT_UPDATE': 'bg-green-500/20 text-green-400 border-green-500/30',
    'SUBSCRIPTION': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    'PAYMENT': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    'SECURITY': 'bg-red-500/20 text-red-400 border-red-500/30',
    'ALERT': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    'INFO': 'bg-blue-500/20 text-blue-400 border-blue-500/30'
  };

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 10,
        ...(filters.isRead && { isRead: filters.isRead }),
        ...(filters.type && { type: filters.type })
      };
      
      const response = await notificationApi.getNotifications(params);
      console.log('🔔 [User Notifications] Raw response:', response);
      console.log('🔔 [User Notifications] Response type:', typeof response);
      console.log('🔔 [User Notifications] Response keys:', Object.keys(response || {}));
      
      // Ensure we get an array
      let notificationList = [];
      if (Array.isArray(response)) {
        notificationList = response;
      } else if (response && Array.isArray(response.notifications)) {
        notificationList = response.notifications;
      } else if (response && Array.isArray(response.data)) {
        notificationList = response.data;
      }
      
      console.log('🔔 [User Notifications] Parsed list:', notificationList);
      console.log('🔔 [User Notifications] List length:', notificationList.length);
      if (notificationList.length > 0) {
        console.log('🔔 [User Notifications] First item keys:', Object.keys(notificationList[0]));
        console.log('🔔 [User Notifications] First item:', notificationList[0]);
      }
      
      setNotifications(Array.isArray(notificationList) ? notificationList : []);
      
      // Parse pagination safely
      const paginationData = response?.pagination || {};
      setTotalPages(paginationData.totalPages || 1);
      setStats({
        total: paginationData.total || 0,
        unread: paginationData.unread || 0,
        read: paginationData.read || 0,
      });
    } catch (error) {
      dispatch(showToast({ 
        message: 'Lỗi khi tải thông báo', 
        type: 'error' 
      }));
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [currentPage, filters]);

  // Mark notification as read
  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationApi.markAsRead(notificationId);
      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
      );
      dispatch(showToast({ 
        message: 'Đã đánh dấu đã đọc', 
        type: 'success' 
      }));
    } catch (error) {
      dispatch(showToast({ 
        message: 'Lỗi khi cập nhật', 
        type: 'error' 
      }));
    }
  };

  // Mark all as read
  const handleMarkAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications(prev =>
        prev.map(n => ({ ...n, isRead: true }))
      );
      dispatch(showToast({ 
        message: 'Đã đánh dấu tất cả đã đọc', 
        type: 'success' 
      }));
      fetchNotifications();
    } catch (error) {
      dispatch(showToast({ 
        message: 'Lỗi khi cập nhật', 
        type: 'error' 
      }));
    }
  };

  // Delete notification
  const handleDelete = async (notificationId) => {
    try {
      await notificationApi.deleteNotification(notificationId);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      dispatch(showToast({ 
        message: 'Đã xóa thông báo', 
        type: 'success' 
      }));
    } catch (error) {
      dispatch(showToast({ 
        message: 'Lỗi khi xóa', 
        type: 'error' 
      }));
    }
  };

  // Delete all notifications
  const handleDeleteAll = async () => {
    try {
      await notificationApi.deleteAll();
      setNotifications([]);
      dispatch(showToast({ 
        message: 'Đã xóa tất cả thông báo', 
        type: 'success' 
      }));
      fetchNotifications();
    } catch (error) {
      dispatch(showToast({ 
        message: 'Lỗi khi xóa', 
        type: 'error' 
      }));
    }
  };

  // Toggle notification selection
  const toggleNotificationSelection = (notificationId) => {
    setSelectedNotifications(prev =>
      prev.includes(notificationId)
        ? prev.filter(id => id !== notificationId)
        : [...prev, notificationId]
    );
  };

  // Toggle all selection
  const toggleAllSelection = () => {
    if (selectedNotifications.length === notifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(notifications.map(n => n.id));
    }
  };

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Bell className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold text-white">Trung Tâm Thông Báo</h1>
          </div>
          <p className="text-gray-400">Quản lý tất cả thông báo của bạn</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-dark-lighter rounded-lg p-4 border border-dark">
            <p className="text-gray-400 text-sm">Tổng Thông Báo</p>
            <p className="text-2xl font-bold text-white mt-2">{stats.total}</p>
          </div>
          <div className="bg-dark-lighter rounded-lg p-4 border border-dark">
            <p className="text-gray-400 text-sm">Chưa Đọc</p>
            <p className="text-2xl font-bold text-yellow-400 mt-2">{stats.unread}</p>
          </div>
          <div className="bg-dark-lighter rounded-lg p-4 border border-dark">
            <p className="text-gray-400 text-sm">Đã Đọc</p>
            <p className="text-2xl font-bold text-green-400 mt-2">{stats.read}</p>
          </div>
        </div>

        {/* Actions Bar */}
        <div className="bg-dark-lighter rounded-lg p-4 border border-dark mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={selectedNotifications.length === notifications.length && notifications.length > 0}
              onChange={toggleAllSelection}
              className="w-4 h-4 rounded border-gray-400 cursor-pointer"
              title="Chọn tất cả"
            />
            <span className="text-sm text-gray-400">
              {selectedNotifications.length > 0 ? `Đã chọn ${selectedNotifications.length}` : 'Chọn tất cả'}
            </span>
          </div>

          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowFilter(!showFilter)}
              className="flex items-center gap-2"
            >
              <Filter className="w-4 h-4" />
              Lọc
            </Button>

            {stats.unread > 0 && (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleMarkAllAsRead}
                className="flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                Đánh dấu tất cả đã đọc
              </Button>
            )}

            {notifications.length > 0 && (
              <Button
                variant="danger"
                size="sm"
                onClick={handleDeleteAll}
                className="flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Xóa tất cả
              </Button>
            )}
          </div>
        </div>

        {/* Filter Panel */}
        {showFilter && (
          <div className="bg-dark-lighter rounded-lg p-4 border border-dark mb-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Trạng Thái</label>
                <select
                  value={filters.isRead}
                  onChange={(e) => {
                    setFilters(prev => ({ ...prev, isRead: e.target.value }));
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 bg-dark text-white rounded-md border border-dark focus:border-primary"
                >
                  <option value="">Tất cả</option>
                  <option value="false">Chưa đọc</option>
                  <option value="true">Đã đọc</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">Loại</label>
                <select
                  value={filters.type}
                  onChange={(e) => {
                    setFilters(prev => ({ ...prev, type: e.target.value }));
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 bg-dark text-white rounded-md border border-dark focus:border-primary"
                >
                  <option value="">Tất cả</option>
                  {NOTIFICATION_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Notifications List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-12">
            <Bell className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">Không có thông báo</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map(notification => (
              <div
                key={notification.id}
                className={`rounded-lg p-4 border transition-all ${
                  notification.isRead
                    ? 'bg-dark border-dark'
                    : `${NOTIFICATION_COLORS[notification.type] || 'bg-blue-500/20'} border`
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Checkbox */}
                  <input
                    type="checkbox"
                    checked={selectedNotifications.includes(notification.id)}
                    onChange={() => toggleNotificationSelection(notification.id)}
                    className="w-5 h-5 rounded border-gray-400 cursor-pointer mt-1"
                  />

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold text-white">{notification.title}</h3>
                        <span className="inline-block px-2 py-1 rounded text-xs bg-primary/20 text-primary mt-1">
                          {notification.type}
                        </span>
                      </div>
                      {!notification.isRead && (
                        <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                      )}
                    </div>

                    <p className="text-gray-300 text-sm mb-2">{notification.message}</p>

                    {notification.description && (
                      <p className="text-gray-400 text-xs mb-2">{notification.description}</p>
                    )}

                    <p className="text-gray-500 text-xs">
                      {formatDate(notification.sentAt || notification.createdAt)}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 flex-shrink-0">
                    {!notification.isRead && (
                      <button
                        onClick={() => handleMarkAsRead(notification.id)}
                        title="Đánh dấu đã đọc"
                        className="p-2 hover:bg-green-500/20 text-green-400 rounded transition-all"
                      >
                        <Check className="w-5 h-5" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(notification.id)}
                      title="Xóa"
                      className="p-2 hover:bg-red-500/20 text-red-400 rounded transition-all"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex justify-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            >
              Trước
            </Button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <Button
                key={page}
                size="sm"
                variant={currentPage === page ? 'primary' : 'secondary'}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </Button>
            ))}

            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            >
              Sau
            </Button>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default NotificationCenter;
