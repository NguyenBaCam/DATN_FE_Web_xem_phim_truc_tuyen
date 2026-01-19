import { useState, useEffect } from 'react';
import { Bell, Trash2, Filter, X, Download, RefreshCw, Trash } from 'lucide-react';
import AdminLayout from '../components/AdminLayout/AdminLayout';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import DataTable from '../components/DataTable/DataTable';
import Button from '../../components/common/Button/Button';
import Modal, { ConfirmModal } from '../../components/common/Modal/Modal';
import { formatDate, formatRelativeTime } from '../../utils/formatDate';
import { showToast } from '../../store/slices/uiSlice';
import { useDispatch } from 'react-redux';
import adminApi from '../api/adminApi';

const NotificationPage = () => {
  useDocumentTitle('Admin - Quản lý thông báo');
  const dispatch = useDispatch();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [filters, setFilters] = useState({
    isRead: '',
    type: '',
    dateFrom: '',
    dateTo: '',
  });
  const [stats, setStats] = useState({
    total: 0,
    unread: 0,
    read: 0,
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [notificationToDelete, setNotificationToDelete] = useState(null);

  const NOTIFICATION_TYPES = [
    'SYSTEM',
    'USER_ACTION',
    'CONTENT_UPDATE',
    'SUBSCRIPTION',
    'PAYMENT',
    'SECURITY',
    'ALERT',
    'INFO'
  ];

  const NOTIFICATION_COLORS = {
    'SYSTEM': 'bg-gray-500/20 text-gray-400',
    'USER_ACTION': 'bg-blue-500/20 text-blue-400',
    'CONTENT_UPDATE': 'bg-green-500/20 text-green-400',
    'SUBSCRIPTION': 'bg-purple-500/20 text-purple-400',
    'PAYMENT': 'bg-yellow-500/20 text-yellow-400',
    'SECURITY': 'bg-red-500/20 text-red-400',
    'ALERT': 'bg-orange-500/20 text-orange-400',
    'INFO': 'bg-blue-500/20 text-blue-400',
  };

  useEffect(() => {
    fetchNotifications();
    // eslint-disable-next-line
  }, [currentPage, filters.isRead, filters.type, filters.dateFrom, filters.dateTo]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const params = {
        page: parseInt(currentPage) || 1,
        limit: parseInt(20) || 20,
      };
      
      // Chỉ thêm filter nếu có giá trị
      if (filters.isRead) params.isRead = filters.isRead === 'true';
      if (filters.type) params.type = filters.type;
      if (filters.dateFrom) params.dateFrom = filters.dateFrom;
      if (filters.dateTo) params.dateTo = filters.dateTo;
      
      console.log('📥 Fetching notifications with params:', params);
      
      // Gọi API từ backend
      const response = await adminApi.getNotifications(params);
      
      console.log('📦 Raw response:', response);
      
      // Backend structure: {success, message, data: {data: [...], pagination: {...}}}
      let payload = response || {};
      
      // Kiểm xem response có success flag không
      if (payload.success === false) {
        throw new Error(payload.message || 'API returned success=false');
      }
      
      // Extract notifications list from nested structure
      let list = [];
      if (Array.isArray(payload)) {
        // Response là array trực tiếp
        list = payload;
      } else if (payload.data && Array.isArray(payload.data.data)) {
        // Backend: response.data = {data: [...], pagination: {...}}
        list = payload.data.data;
        console.log('✅ Using payload.data.data:', list[0]); // Log first item để debug
      } else if (payload.data && Array.isArray(payload.data)) {
        // Response có field data là array trực tiếp
        list = payload.data;
      } else if (payload.notifications && Array.isArray(payload.notifications)) {
        // Response có field notifications
        list = payload.notifications;
      }
      
      console.log('✅ Parsed notifications list:', list);
      console.log('✅ First notification:', list[0]); // Debug first item structure
      
      // Fallback: Nếu data chưa được normalize (có TieuDe thay vì title), normalize manually
      if (list.length > 0 && list[0].TieuDe && !list[0].title) {
        console.log('⚠️ Data chưa normalize, đang normalize manually...');
        list = list.map(notif => ({
          ...notif,
          id: notif.id || notif.MaThongBao,
          title: notif.title || notif.TieuDe,
          message: notif.message || notif.NoiDung,
          type: notif.type || notif.LoaiThongBao,
          isRead: notif.isRead ?? notif.DaDoc ?? false,
          createdAt: notif.createdAt || notif.NgayTao,
        }));
        console.log('✅ Normalized manually:', list[0]);
      }
      
      setNotifications(Array.isArray(list) ? list : []);
      // Pagination có thể ở payload.pagination hoặc payload.data.pagination
      const paginationData = payload.data?.pagination || payload.pagination || {};
      setTotalPages(paginationData.totalPages || 1);

      // Tính stats từ grouped data thay vì gọi API riêng
      const calculatedStats = {
        total: list.reduce((sum, notif) => sum + (notif.totalRecipients || 0), 0),
        unread: list.reduce((sum, notif) => sum + (notif.unreadCount || 0), 0),
        read: list.reduce((sum, notif) => sum + (notif.readCount || 0), 0),
      };
      console.log('✅ Calculated stats from grouped data:', calculatedStats);
      setStats(calculatedStats);
    } catch (error) {
      console.error('❌ Error fetching notifications:', error);
      console.error('Full error:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
      });
      
      // Fallback: show empty state instead of error
      setNotifications([]);
      setTotalPages(1);
      
      // Hiển thị error chi tiết nếu là SQL error
      if (error.response?.data?.message?.includes('SQL syntax')) {
        dispatch(showToast({
          message: '⚠️ Backend SQL Error: Cần fix backend để parse limit parameter đúng (LIMIT 0, 20 thay vì LIMIT 0, \'20\')',
          type: 'error',
        }));
      } else if (error.response?.status === 500) {
        dispatch(showToast({
          message: `❌ Backend lỗi: ${error.response?.data?.message || 'Internal Server Error'}`,
          type: 'error',
        }));
      } else if (error.response?.status !== 500) {
        dispatch(showToast({
          message: `Lỗi: ${error.response?.data?.message || error.message}`,
          type: 'error',
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  // Lưu ý: Đánh dấu đã đọc do người dùng thực hiện, không phải admin
  // Admin chỉ có quyền xem và xóa thông báo

  const handleDelete = async () => {
    if (!notificationToDelete) return;

    try {
      await adminApi.deleteNotification(notificationToDelete.id);
      dispatch(showToast({
        message: 'Đã xóa thông báo',
        type: 'success',
      }));
      setShowDeleteModal(false);
      setNotificationToDelete(null);
      fetchNotifications();
    } catch (error) {
      console.error(error);
      dispatch(showToast({
        message: 'Không thể xóa thông báo',
        type: 'error',
      }));
    }
  };

  const handleDeleteAllRead = async () => {
    if (!confirm('Xóa tất cả thông báo đã đọc? Hành động này không thể hoàn tác.')) {
      return;
    }

    try {
      await adminApi.deleteAllReadNotifications();
      dispatch(showToast({
        message: 'Đã xóa tất cả thông báo đã đọc',
        type: 'success',
      }));
      fetchNotifications();
    } catch (error) {
      console.error(error);
      dispatch(showToast({
        message: 'Không thể xóa thông báo',
        type: 'error',
      }));
    }
  };

  const handleApplyFilter = () => {
    setCurrentPage(1);
    fetchNotifications();
  };

  const handleExport = () => {
    try {
      // Tạo CSV từ dữ liệu notifications (grouped)
      const headers = ['ID', 'Title', 'Message', 'Type', 'Recipients', 'Read', 'Unread', 'Timestamp'];
      const rows = notifications.map(notif => [
        notif.id,
        notif.title,
        notif.message,
        notif.type || 'N/A',
        notif.totalRecipients || 0,
        notif.readCount || 0,
        notif.unreadCount || 0,
        formatDate(notif.createdAt, 'dd/MM/yyyy HH:mm:ss'),
      ]);

      // Tạo CSV content
      let csvContent = headers.join(',') + '\n';
      rows.forEach(row => {
        csvContent += row.map(cell => `"${cell}"`).join(',') + '\n';
      });

      // Download
      const element = document.createElement('a');
      element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent));
      element.setAttribute('download', `notifications-${new Date().getTime()}.csv`);
      element.style.display = 'none';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);

      dispatch(showToast({
        message: 'Đã xuất dữ liệu thành công',
        type: 'success',
      }));
    } catch (error) {
      console.error(error);
      dispatch(showToast({
        message: 'Lỗi khi xuất dữ liệu',
        type: 'error',
      }));
    }
  };

  const columns = [
    {
      key: 'icon',
      label: '',
      render: () => (
        <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
          <Bell className="w-5 h-5 text-primary" />
        </div>
      ),
    },
    {
      key: 'title',
      label: 'Tiêu đề',
      render: (value, row) => (
        <div>
          <p className="text-white font-semibold text-sm">{value}</p>
          <p className="text-gray-netflix text-xs line-clamp-2">{row.message}</p>
          {row.description && (
            <p className="text-gray-netflix text-xs mt-1 italic">{row.description}</p>
          )}
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Loại',
      render: (value) => (
        <span className={`px-2 py-1 rounded text-xs font-semibold ${NOTIFICATION_COLORS[value] || NOTIFICATION_COLORS['INFO']}`}>
          {value || 'INFO'}
        </span>
      ),
    },
    {
      key: 'recipients',
      label: 'Người nhận',
      render: (value, row) => (
        <div className="text-sm">
          <p className="text-white font-semibold">{row.totalRecipients || 0} người</p>
          <p className="text-green-400 text-xs">{row.readCount || 0} đã đọc</p>
          <p className="text-yellow-400 text-xs">{row.unreadCount || 0} chưa đọc</p>
        </div>
      ),
    },
    {
      key: 'createdAt',
      label: 'Ngày gửi',
      render: (value) => (
        <div>
          <p className="text-white text-sm">{formatRelativeTime(value)}</p>
          <p className="text-gray-netflix text-xs" title={formatDate(value, 'dd/MM/yyyy HH:mm:ss')}>
            {formatDate(value, 'dd/MM/yyyy HH:mm')}
          </p>
        </div>
      ),
    },
  ];

  const actions = (notification) => (
    <div className="flex gap-2">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          setNotificationToDelete(notification);
          setShowDeleteModal(true);
        }}
        leftIcon={<Trash2 className="w-4 h-4 text-red-500" />}
      >
        <span className="text-red-500">Xóa</span>
      </Button>
    </div>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Tiêu đề */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Thông báo
            </h1>
            <p className="text-gray-netflix-light">
              Quản lý tất cả thông báo hệ thống
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Download className="w-4 h-4" />}
              onClick={handleExport}
            >
              Xuất CSV
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RefreshCw className="w-4 h-4" />}
              onClick={fetchNotifications}
            >
              Làm mới
            </Button>
            {stats.read > 0 && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Trash className="w-4 h-4 text-red-500" />}
                onClick={handleDeleteAllRead}
              >
                <span className="text-red-500">Xóa tất cả đã đọc</span>
              </Button>
            )}
          </div>
        </div>

        {/* Thống kê */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 rounded-lg p-4 border border-blue-500/30 hover:border-blue-400/50 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-400 text-sm mb-2">📊 Tổng người nhận</p>
                <p className="text-white text-4xl font-bold">{stats.total || 0}</p>
                <p className="text-gray-400 text-xs mt-1">Tổng số thông báo đã gửi</p>
              </div>
              <Bell className="w-12 h-12 text-blue-500/30" />
            </div>
          </div>
          <div className="bg-gradient-to-br from-orange-500/10 to-orange-600/10 rounded-lg p-4 border border-orange-500/30 hover:border-orange-400/50 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-400 text-sm mb-2">🔔 Chưa đọc</p>
                <p className="text-white text-4xl font-bold">{stats.unread || 0}</p>
                <p className="text-gray-400 text-xs mt-1">
                  {stats.total > 0 ? Math.round((stats.unread / stats.total) * 100) : 0}% chưa đọc
                </p>
              </div>
              <div className="text-4xl">🔔</div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-green-500/10 to-green-600/10 rounded-lg p-4 border border-green-500/30 hover:border-green-400/50 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-400 text-sm mb-2">✅ Đã đọc</p>
                <p className="text-white text-4xl font-bold">{stats.read || 0}</p>
                <p className="text-gray-400 text-xs mt-1">
                  {stats.total > 0 ? Math.round((stats.read / stats.total) * 100) : 0}% đã đọc
                </p>
              </div>
              <div className="text-4xl">✓</div>
            </div>
          </div>
        </div>

        {/* Thanh bộ lọc */}
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Filter className="w-4 h-4" />}
            onClick={() => setShowFilterPanel(!showFilterPanel)}
          >
            Bộ lọc
          </Button>
        </div>

        {/* Bảng bộ lọc */}
        {showFilterPanel && (
          <div className="bg-dark rounded-lg p-4 space-y-4 border border-gray-netflix">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm text-gray-netflix-light mb-2 font-semibold">
                  Trạng thái
                </label>
                <select
                  value={filters.isRead}
                  onChange={(e) => setFilters({ ...filters, isRead: e.target.value })}
                  className="w-full bg-dark-lighter border border-gray-netflix rounded px-3 py-2 text-white text-sm focus:border-primary outline-none"
                >
                  <option value="">Tất cả</option>
                  <option value="false">Chưa đọc</option>
                  <option value="true">Đã đọc</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-netflix-light mb-2 font-semibold">
                  Loại
                </label>
                <select
                  value={filters.type}
                  onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                  className="w-full bg-dark-lighter border border-gray-netflix rounded px-3 py-2 text-white text-sm focus:border-primary outline-none"
                >
                  <option value="">Tất cả</option>
                  {NOTIFICATION_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-netflix-light mb-2 font-semibold">
                  Từ ngày
                </label>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                  className="w-full bg-dark-lighter border border-gray-netflix rounded px-3 py-2 text-white text-sm focus:border-primary outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-netflix-light mb-2 font-semibold">
                  Đến ngày
                </label>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                  className="w-full bg-dark-lighter border border-gray-netflix rounded px-3 py-2 text-white text-sm focus:border-primary outline-none"
                />
              </div>

              <div className="flex gap-2 items-end">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleApplyFilter}
                  className="flex-1"
                >
                  Áp dụng
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setFilters({
                      isRead: '',
                      type: '',
                      dateFrom: '',
                      dateTo: '',
                    });
                    setCurrentPage(1);
                  }}
                  className="flex-1"
                >
                  <X className="w-4 h-4" /> Xóa
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Bảng dữ liệu */}
        {console.log('🎯 [NotificationPage] Passing to DataTable:', { notifications, length: notifications?.length, first: notifications?.[0] })}
        <DataTable
          columns={columns}
          data={notifications}
          loading={loading}
          actions={actions}
        />

        {/* Phân trang */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <Button
              variant="outline"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              Trước
            </Button>
            <span className="text-white px-4">
              Trang {currentPage} / {totalPages}
            </span>
            <Button
              variant="outline"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              Sau
            </Button>
          </div>
        )}

        {/* Modal xác nhận xóa */}
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={handleDelete}
          title="Xóa thông báo"
          message={`Bạn có chắc chắn muốn xóa thông báo này? Hành động này không thể hoàn tác.`}
          confirmText="Xóa"
          variant="danger"
        />
      </div>
    </AdminLayout>
  );
};

export default NotificationPage;
