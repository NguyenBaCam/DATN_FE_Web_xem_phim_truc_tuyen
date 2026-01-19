import { useState, useEffect } from 'react';
import { Download, Filter, Search, X, AlertCircle, RefreshCw } from 'lucide-react';
import AdminLayout from '../components/AdminLayout/AdminLayout';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import DataTable from '../components/DataTable/DataTable';
import Button from '../../components/common/Button/Button';
import Input from '../../components/common/Input/Input';
import { formatDate } from '../../utils/formatDate';
import { showToast } from '../../store/slices/uiSlice';
import { useDispatch } from 'react-redux';
import adminApi from '../api/adminApi';

const ActivityLogPage = () => {
  useDocumentTitle('Admin - Nhật ký hoạt động');
  const dispatch = useDispatch();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    action: '',
    module: '',
    userId: '',
    dateFrom: '',
    dateTo: '',
  });

  const ACTIONS = ['LOGIN', 'LOGOUT', 'CREATE', 'UPDATE', 'DELETE', 'APPROVE', 'REJECT', 'BAN', 'UNBAN'];
  const MODULES = ['USERS', 'MOVIES', 'EPISODES', 'COMMENTS', 'SUBSCRIPTIONS', 'PLANS', 'PAYMENTS', 'CATEGORIES', 'RATINGS'];

  useEffect(() => {
    fetchLogs();
    // eslint-disable-next-line
  }, [currentPage]);

  const extractLogsFromResponse = (response) => {
    const payload = response?.data ?? response ?? {};
    const list = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload?.logs)
        ? payload.logs
        : Array.isArray(payload)
          ? payload
          : [];
    const paginationInfo = payload?.pagination ?? {};
    return { list, paginationInfo };
  };

  const fetchLogs = async () => {
    setLoading(true);
    setError('');
    try {
      // Gọi API từ backend
      const response = await adminApi.getActivityLogs({
        page: currentPage,
        limit: 20,
        ...filters,
        search: searchQuery,
      });
      console.log('📥 Activity logs response:', response);
      const { list, paginationInfo } = extractLogsFromResponse(response);
      console.log('✅ Parsed logs:', list);
      setLogs(Array.isArray(list) ? list : []);
      setTotalPages(paginationInfo?.totalPages || 1);
    } catch (error) {
      console.error('❌ Error fetching activity logs:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      setLogs([]);
      setTotalPages(1);
      setError(error.response?.data?.message || 'Không thể tải nhật ký hoạt động');
      
      dispatch(showToast({
        message: error.response?.data?.message || 'Lỗi khi tải nhật ký hoạt động',
        type: 'error',
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    setCurrentPage(1);
    fetchLogs();
  };

  const handleApplyFilters = () => {
    setCurrentPage(1);
    fetchLogs();
  };

  const handleExport = () => {
    try {
      // Tạo CSV từ dữ liệu logs
      const headers = ['ID', 'User Email', 'Action', 'Module', 'Details', 'Timestamp'];
      const rows = logs.map(log => [
        log.id,
        log.userEmail || log.user?.email || 'N/A',
        log.action,
        log.module,
        log.details || '',
        formatDate(log.createdAt, 'dd/MM/yyyy HH:mm:ss'),
      ]);

      // Tạo CSV content
      let csvContent = headers.join(',') + '\n';
      rows.forEach(row => {
        csvContent += row.map(cell => `"${cell}"`).join(',') + '\n';
      });

      // Download
      const element = document.createElement('a');
      element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent));
      element.setAttribute('download', `activity-logs-${new Date().getTime()}.csv`);
      element.style.display = 'none';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);

      dispatch(showToast({
        message: 'Đã xuất dữ liệu thành công',
        type: 'success',
      }));
    } catch (error) {
      dispatch(showToast({
        message: 'Lỗi khi xuất dữ liệu',
        type: 'error',
      }));
    }
  };

  const columns = [
    {
      key: 'id',
      label: 'ID',
      render: (value) => <span className="font-mono text-sm">#{value}</span>,
    },
    {
      key: 'userEmail',
      label: 'Admin',
      render: (value, row) => (
        <div>
          <p className="text-white text-sm">{value || row.user?.email || 'N/A'}</p>
          <p className="text-gray-netflix text-xs">{row.userId || 'N/A'}</p>
        </div>
      ),
    },
    {
      key: 'action',
      label: 'Hành động',
      render: (value) => {
        const actionColors = {
          'CREATE': 'bg-green-500/20 text-green-400',
          'UPDATE': 'bg-blue-500/20 text-blue-400',
          'DELETE': 'bg-red-500/20 text-red-400',
          'LOGIN': 'bg-purple-500/20 text-purple-400',
          'LOGOUT': 'bg-gray-500/20 text-gray-400',
          'BAN': 'bg-red-500/20 text-red-400',
          'UNBAN': 'bg-green-500/20 text-green-400',
          'APPROVE': 'bg-green-500/20 text-green-400',
          'REJECT': 'bg-red-500/20 text-red-400',
        };
        return (
          <span className={`px-2 py-1 rounded text-xs font-semibold ${actionColors[value] || 'bg-gray-500/20 text-gray-400'}`}>
            {value}
          </span>
        );
      },
    },
    {
      key: 'module',
      label: 'Module',
      render: (value) => (
        <span className="px-2 py-1 rounded text-xs font-semibold bg-gray-netflix/20 text-gray-netflix">
          {value}
        </span>
      ),
    },
    {
      key: 'details',
      label: 'Chi tiết',
      render: (value) => (
        <span className="text-gray-netflix text-sm truncate max-w-xs block">
          {value || 'N/A'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Thời gian',
      render: (value) => (
        <div>
          <p className="text-white text-sm">{formatDate(value, 'dd/MM/yyyy')}</p>
          <p className="text-gray-netflix text-xs">{formatDate(value, 'HH:mm:ss')}</p>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Nhật ký hoạt động
            </h1>
            <p className="text-gray-netflix-light">
              Theo dõi các hành động của admin trong hệ thống
            </p>
          </div>
          <Button
            leftIcon={<Download className="w-4 h-4" />}
            onClick={handleExport}
          >
            Xuất CSV
          </Button>
        </div>

        {error && (
          <div className="bg-red-500/15 border border-red-500/30 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-red-300 text-sm">{error}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RefreshCw className="w-4 h-4" />}
              onClick={fetchLogs}
            >
              Thử lại
            </Button>
          </div>
        )}

        {/* Search & Filter Bar */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex-1 min-w-xs flex gap-2">
            <Input
              placeholder="Tìm theo email admin..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              leftIcon={<Search className="w-4 h-4" />}
            />
            <Button onClick={handleSearch}>Tìm</Button>
          </div>

          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Filter className="w-4 h-4" />}
            onClick={() => setShowFilterPanel(!showFilterPanel)}
          >
            Bộ lọc
          </Button>
        </div>

        {/* Filter Panel */}
        {showFilterPanel && (
          <div className="bg-dark rounded-lg p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm text-gray-netflix mb-2">
                  Hành động
                </label>
                <select
                  value={filters.action}
                  onChange={(e) => setFilters({ ...filters, action: e.target.value })}
                  className="w-full bg-dark-light border border-gray-netflix rounded px-3 py-2 text-white text-sm"
                >
                  <option value="">Tất cả</option>
                  {ACTIONS.map(action => (
                    <option key={action} value={action}>{action}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-netflix mb-2">
                  Module
                </label>
                <select
                  value={filters.module}
                  onChange={(e) => setFilters({ ...filters, module: e.target.value })}
                  className="w-full bg-dark-light border border-gray-netflix rounded px-3 py-2 text-white text-sm"
                >
                  <option value="">Tất cả</option>
                  {MODULES.map(module => (
                    <option key={module} value={module}>{module}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-netflix mb-2">
                  Từ ngày
                </label>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                  className="w-full bg-dark-light border border-gray-netflix rounded px-3 py-2 text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-netflix mb-2">
                  Đến ngày
                </label>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                  className="w-full bg-dark-light border border-gray-netflix rounded px-3 py-2 text-white text-sm"
                />
              </div>

              <div className="flex items-end gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  className="flex-1"
                  onClick={handleApplyFilters}
                >
                  Áp dụng
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setFilters({
                      action: '',
                      module: '',
                      userId: '',
                      dateFrom: '',
                      dateTo: '',
                    });
                    setSearchQuery('');
                    setCurrentPage(1);
                    fetchLogs();
                  }}
                  className="flex-1"
                >
                  <X className="w-4 h-4 mr-2" /> Xóa bộ lọc
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-dark rounded-lg p-4 border border-gray-netflix">
            <p className="text-gray-netflix text-sm mb-1">Tổng hoạt động</p>
            <p className="text-white text-2xl font-bold">{logs.length}</p>
          </div>
          <div className="bg-dark rounded-lg p-4 border border-gray-netflix">
            <p className="text-gray-netflix text-sm mb-1">Hoạt động hôm nay</p>
            <p className="text-white text-2xl font-bold">
              {logs.filter(log => {
                const logDate = new Date(log.createdAt);
                const today = new Date();
                return logDate.toDateString() === today.toDateString();
              }).length}
            </p>
          </div>
          <div className="bg-dark rounded-lg p-4 border border-gray-netflix">
            <p className="text-gray-netflix text-sm mb-1">Hành động CREATE</p>
            <p className="text-green-400 text-2xl font-bold">
              {logs.filter(log => log.action === 'CREATE').length}
            </p>
          </div>
          <div className="bg-dark rounded-lg p-4 border border-gray-netflix">
            <p className="text-gray-netflix text-sm mb-1">Hành động DELETE</p>
            <p className="text-red-400 text-2xl font-bold">
              {logs.filter(log => log.action === 'DELETE').length}
            </p>
          </div>
        </div>

        {!loading && !error && logs.length === 0 && (
          <div className="bg-dark-lighter border border-dark rounded-lg p-6 text-center text-gray-netflix">
            <p className="text-white font-semibold text-lg mb-2">Chưa có nhật ký nào</p>
            <p className="text-sm text-gray-netflix-light mb-4">
              Nhật ký chỉ được tạo khi admin thực hiện các thao tác như duyệt bình luận, chỉnh sửa nội dung,...
            </p>
            <Button leftIcon={<RefreshCw className="w-4 h-4" />} onClick={fetchLogs}>
              Làm mới dữ liệu
            </Button>
          </div>
        )}

        {/* Data Table */}
        <DataTable
          columns={columns}
          data={logs}
          loading={loading}
        />

        {/* Pagination */}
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
      </div>
    </AdminLayout>
  );
};

export default ActivityLogPage;
