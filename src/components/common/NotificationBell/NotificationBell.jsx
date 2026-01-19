import { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import notificationApi from '../../../api/notificationApi';

const NotificationBell = () => {
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [recentNotifications, setRecentNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  // Lấy số lượng thông báo chưa đọc
  const fetchUnreadCount = async () => {
    try {
      const response = await notificationApi.getUnreadCount();
      setUnreadCount(response.data?.unreadCount || 0);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  // Fetch recent notifications
  const fetchRecentNotifications = async () => {
    try {
      setLoading(true);
      const response = await notificationApi.getNotifications({
        page: 1,
        limit: 5,
        isRead: false
      });
      setRecentNotifications(response.data?.data || []);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  // Lấy dữ liệu ban đầu
  useEffect(() => {
    fetchUnreadCount();
  }, []);

  // Lấy thông báo gần đây khi mở dropdown
  useEffect(() => {
    if (showDropdown) {
      fetchRecentNotifications();
    }
  }, [showDropdown]);

  // Đánh dấu thông báo là đã đọc
  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationApi.markAsRead(notificationId);
      setRecentNotifications(prev =>
        prev.filter(n => n.id !== notificationId)
      );
      fetchUnreadCount();
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  return (
    <div className="relative">
      {/* Nút chuông thông báo */}
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="relative p-2 hover:bg-dark-lighter rounded-lg transition-all"
        title="Thông báo"
      >
        <Bell className="w-6 h-6 text-gray-400 hover:text-white transition-all" />
        
        {/* Huy hiệu chưa đọc */}
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Menu thả xuống */}
      {showDropdown && (
        <div className="absolute right-0 mt-2 w-80 bg-dark-lighter border border-dark rounded-lg shadow-xl z-50">
          {/* Tiêu đề */}
          <div className="border-b border-dark p-4 flex items-center justify-between">
            <h3 className="font-semibold text-white">Thông báo</h3>
            <button
              onClick={() => setShowDropdown(false)}
              className="text-gray-400 hover:text-white"
            >
              ✕
            </button>
          </div>

          {/* Nội dung */}
          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="p-4 text-center text-gray-400">
                <div className="inline-block w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : recentNotifications.length === 0 ? (
              <div className="p-6 text-center">
                <Bell className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">Không có thông báo mới</p>
              </div>
            ) : (
              <div className="space-y-1">
                {recentNotifications.map(notification => (
                  <div
                    key={notification.id}
                    className="px-4 py-3 hover:bg-dark border-b border-dark/50 last:border-b-0 cursor-pointer group transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-white text-sm truncate">
                          {notification.title}
                        </p>
                        <p className="text-gray-400 text-xs mt-1 line-clamp-2">
                          {notification.message}
                        </p>
                        <span className="inline-block px-2 py-0.5 rounded text-xs bg-primary/20 text-primary mt-2">
                          {notification.type}
                        </span>
                      </div>
                      <button
                        onClick={() => handleMarkAsRead(notification.id)}
                        className="flex-shrink-0 w-2 h-2 bg-blue-400 rounded-full opacity-0 group-hover:opacity-100 transition-all"
                        title="Đánh dấu đã đọc"
                      ></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Chân trang */}
          <div className="border-t border-dark p-3">
            <Link
              to="/notifications"
              onClick={() => setShowDropdown(false)}
              className="block w-full text-center px-4 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded transition-all text-sm font-semibold"
            >
              Xem tất cả thông báo
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
