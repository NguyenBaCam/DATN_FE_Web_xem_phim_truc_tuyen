/* eslint-disable no-unused-vars */
import { useState, useEffect, useMemo } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  Users, 
  Calendar,
  Eye,
  X,
  AlertCircle,
  Check,
  Clock,
  Package,
  User,
  Mail,
  Phone,
  CreditCard,
  XCircle,
  RefreshCw,
  Search,
  Filter,
  Download
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout/AdminLayout';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import StatsCard from '../components/StatsCard/StatsCard';
import DataTable from '../components/DataTable/DataTable';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import adminApi from '../api/adminApi';

const SubscriptionManagementPage = () => {
  useDocumentTitle('Admin - Quản lý đăng ký');
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    monthlyRevenue: 0,
    activeSubscriptions: 0,
    expiringSoon: 0,
  });
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const fetchSubscriptions = async () => {
      setLoading(true);
      try {
        console.log('🔄 Fetching subscriptions from API...');
        const response = await adminApi.getSubscriptions({
          status: statusFilter === 'all' ? undefined : statusFilter,
          search: searchTerm || undefined
        });
        console.log('📦 API Response:', response);

        const payload = response.data?.data || response.data || {};
        const list = payload.subscriptions || payload.data || payload;
        const normalized = Array.isArray(list) ? list : [];

        console.log('✅ Subscriptions loaded:', normalized.length, 'records');
        if (normalized.length > 0) {
          console.log('📋 First subscription:', normalized[0]);
          console.log('💰 First subscription amount:', normalized[0].amount);
        }
        
        setSubscriptions(normalized);
      } catch (error) {
        console.error('❌ Error fetching subscriptions:', error);
        console.error('Error details:', error.response?.data);
        setSubscriptions([]);
      } finally {
        setLoading(false);
      }
    };

    const fetchStats = async () => {
      try {
        const response = await adminApi.getSubscriptionStats();
        console.log('📊 Stats API Response:', response);
        const data = response.data?.data || response.data || {};
        console.log('📊 Stats data:', data);
        setStats({
          totalRevenue: data.totalRevenue || 0,
          monthlyRevenue: data.monthlyRevenue || 0,
          activeSubscriptions: data.activeSubscriptions || 0,
          expiringSoon: data.expiringSoon || 0,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
        setStats({
          totalRevenue: 0,
          monthlyRevenue: 0,
          activeSubscriptions: 0,
          expiringSoon: 0,
        });
      }
    };

    fetchSubscriptions();
    fetchStats();
  }, [statusFilter, searchTerm, refreshTrigger]);

  const statsCards = [
    {
      title: 'Tổng doanh thu',
      value: formatCurrency(stats.totalRevenue || 0),
      icon: DollarSign,
      color: 'success',
    },
    {
      title: 'Gói đang hoạt động',
      value: (stats.activeSubscriptions || 0).toLocaleString(),
      icon: Users,
      color: 'info',
    },
    {
      title: 'Sắp hết hạn',
      value: (stats.expiringSoon || 0).toLocaleString(),
      icon: Calendar,
      color: 'warning',
    },
  ];

  const columns = [
    {
      key: 'id',
      label: 'ID',
      render: (value) => <span className="font-mono text-white">#{value}</span>,
    },
    {
      key: 'userName',
      label: 'Người dùng',
      render: (value, row) => (
        <div>
          <p className="text-white font-medium">{value}</p>
          <p className="text-xs text-gray-400">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'plan',
      label: 'Gói',
      render: (value) => (
        <span className="px-2 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs font-semibold">
          {value}
        </span>
      ),
    },
    {
      key: 'amount',
      label: 'Số tiền',
      render: (value) => (
        <span className="text-white font-semibold">
          {formatCurrency(value)}
        </span>
      ),
    },
    {
      key: 'startDate',
      label: 'Ngày bắt đầu',
      render: (value) => {
        if (!value) return <span className="text-gray-500">-</span>;
        const date = new Date(value);
        return (
          <div className="text-gray-300">
            <div className="font-medium">
              {date.toLocaleDateString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
              })}
            </div>
            <div className="text-xs text-gray-500">
              {date.toLocaleTimeString('vi-VN', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
              })}
            </div>
          </div>
        );
      },
    },
    {
      key: 'expiryDate',
      label: 'Ngày hết hạn',
      render: (value, row) => {
        if (!value) return <span className="text-gray-500">-</span>;
        
        const now = new Date();
        const expiryDate = new Date(value);
        const diffMs = expiryDate - now;
        const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        
        const isExpired = diffMs < 0;
        const isExpiringSoon = diffDays > 0 && diffDays <= 7;
        const isExpiringSoonWarning = diffDays > 0 && diffDays <= 3;
        
        let statusColor = 'text-gray-300';
        let statusBadge = null;
        
        if (isExpired) {
          statusColor = 'text-red-400';
          statusBadge = (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-500/20 text-red-400 rounded text-xs font-semibold">
              <AlertCircle size={12} />
              Đã hết hạn
            </span>
          );
        } else if (isExpiringSoonWarning) {
          statusColor = 'text-orange-400';
          statusBadge = (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-orange-500/20 text-orange-400 rounded text-xs font-semibold">
              <Clock size={12} />
              Còn {diffDays} ngày
            </span>
          );
        } else if (isExpiringSoon) {
          statusColor = 'text-yellow-400';
          statusBadge = (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-yellow-500/20 text-yellow-400 rounded text-xs font-semibold">
              <Clock size={12} />
              Còn {diffDays} ngày
            </span>
          );
        }
        
        return (
          <div className={statusColor}>
            <div className="font-medium">
              {expiryDate.toLocaleDateString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
              })}
            </div>
            <div className="text-xs text-gray-500">
              {expiryDate.toLocaleTimeString('vi-VN', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
              })}
            </div>
            {statusBadge && <div className="mt-1">{statusBadge}</div>}
          </div>
        );
      },
    },
    {
      key: 'status',
      label: 'Trạng thái',
      render: (value) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-semibold ${
            value === 'active'
              ? 'bg-green-500/20 text-green-300'
              : value === 'expired'
              ? 'bg-red-500/20 text-red-300'
              : 'bg-yellow-500/20 text-yellow-300'
          }`}
        >
          {value === 'active'
            ? 'Hoạt động'
            : value === 'expired'
            ? 'Hết hạn'
            : 'Đã hủy'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Thao tác',
      render: (_value, row) => (
        <div className="flex gap-2">
          <button
            onClick={() => handleViewDetail(row)}
            className="p-1.5 text-blue-400 hover:bg-blue-500/10 rounded transition-colors"
            title="Xem chi tiết"
          >
            <Eye size={18} />
          </button>
          <button
            onClick={() => handleCancelClick(row)}
            disabled={row.status === 'expired'}
            className="p-1.5 text-red-400 hover:bg-red-500/10 rounded disabled:text-gray-600 disabled:cursor-not-allowed transition-colors"
            title="Hủy đăng ký"
          >
            <XCircle size={18} />
          </button>
        </div>
      )
    }
  ];

  const handleViewDetail = async (subscription) => {
    try {
      const response = await adminApi.getSubscriptionDetail(subscription.id);
      setSelectedSubscription(response.data);
      setShowDetailModal(true);
    } catch (error) {
      console.error('Error fetching subscription detail:', error);
      alert('Không thể tải chi tiết đăng ký');
    }
  };

  const handleCancelClick = (subscription) => {
    setSelectedSubscription(subscription);
    setShowCancelConfirm(true);
  };

  const handleCancelSubscription = async () => {
    if (!selectedSubscription) return;

    setSaving(true);
    try {
      await adminApi.cancelSubscription(selectedSubscription.id);
      setShowCancelConfirm(false);
      setSelectedSubscription(null);
      setRefreshTrigger(prev => prev + 1);
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      alert(error.message || 'Không thể hủy đăng ký');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Quản lý đăng ký
            </h1>
            <p className="text-gray-400 mt-1">
              Theo dõi các gói đăng ký và doanh thu
            </p>
          </div>
          
          {/* Refresh Button */}
          <button
            onClick={() => setRefreshTrigger(prev => prev + 1)}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Tải lại dữ liệu từ database"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            {loading ? 'Đang tải...' : 'Làm mới'}
          </button>
        </div>
        
        {/* Database Status Info */}
        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3 flex items-center gap-3">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <p className="text-sm text-green-400">
            <span className="font-semibold">Kết nối trực tiếp với database</span> - Dữ liệu được cập nhật realtime
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatsCard
            title="Tổng doanh thu"
            value={formatCurrency(stats.totalRevenue || 0)}
            icon={DollarSign}
            iconColor="text-emerald-400"
          />
          <StatsCard
            title="Gói đang hoạt động"
            value={(stats.activeSubscriptions || 0).toLocaleString()}
            icon={Users}
            iconColor="text-purple-400"
          />
          <StatsCard
            title="Sắp hết hạn (7 ngày)"
            value={(stats.expiringSoon || 0).toLocaleString()}
            icon={Calendar}
            iconColor="text-orange-400"
          />
        </div>

        {/* Filter & Search */}
        <div className="bg-dark-lighter p-4 rounded-lg shadow-sm border border-dark">
          <div className="flex gap-4 items-center flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={20} />
                <input
                  type="text"
                  placeholder="Tìm kiếm theo tên, email, số điện thoại..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-dark border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-500"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  statusFilter === 'all'
                    ? 'bg-blue-600 text-white'
                    : 'bg-dark text-gray-400 hover:bg-dark/80 hover:text-white'
                }`}
              >
                Tất cả
              </button>
              <button
                onClick={() => setStatusFilter('active')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  statusFilter === 'active'
                    ? 'bg-green-600 text-white'
                    : 'bg-dark text-gray-400 hover:bg-dark/80 hover:text-white'
                }`}
              >
                Hoạt động
              </button>
              <button
                onClick={() => setStatusFilter('expired')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  statusFilter === 'expired'
                    ? 'bg-red-600 text-white'
                    : 'bg-dark text-gray-400 hover:bg-dark/80 hover:text-white'
                }`}
              >
                Hết hạn
              </button>
              <button
                onClick={() => setStatusFilter('expiring-soon')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  statusFilter === 'expiring-soon'
                    ? 'bg-yellow-600 text-white'
                    : 'bg-dark text-gray-400 hover:bg-dark/80 hover:text-white'
                }`}
              >
                Sắp hết hạn
              </button>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-dark-lighter rounded-lg shadow-sm border border-dark">
          <DataTable
            columns={columns}
            data={subscriptions}
            loading={loading}
            emptyMessage="Không có đăng ký nào"
          />
        </div>

        {/* Detail Modal */}
        {showDetailModal && selectedSubscription && (
          <SubscriptionDetailModal
            subscription={selectedSubscription}
            onClose={() => {
              setShowDetailModal(false);
              setSelectedSubscription(null);
            }}
          />
        )}

        {/* Cancel Confirmation */}
        {showCancelConfirm && selectedSubscription && (
          <ConfirmDialog
            title="Xác nhận hủy đăng ký"
            message={
              <div className="space-y-3">
                <p>Bạn có chắc chắn muốn hủy đăng ký của <span className="font-semibold text-red-600">{selectedSubscription.userName}</span>?</p>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <AlertCircle size={18} className="text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-yellow-800">
                      <p className="font-semibold">Lưu ý:</p>
                      <ul className="list-disc list-inside mt-1 space-y-1">
                        <li>Người dùng sẽ mất quyền truy cập gói VIP</li>
                        <li>Không thể hoàn tác sau khi hủy</li>
                      </ul>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 p-3 rounded-lg">
                  <div>
                    <span className="text-gray-600">Gói:</span>
                    <p className="font-medium">{selectedSubscription.plan}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Hết hạn:</span>
                    <p className="font-medium">{formatDate(selectedSubscription.expiryDate)}</p>
                  </div>
                </div>
              </div>
            }
            confirmText="Hủy đăng ký"
            confirmClass="bg-red-600 hover:bg-red-700"
            saving={saving}
            onConfirm={handleCancelSubscription}
            onCancel={() => {
              setShowCancelConfirm(false);
              setSelectedSubscription(null);
            }}
          />
        )}
      </div>
    </AdminLayout>
  );
};

// Subscription Detail Modal Component
const SubscriptionDetailModal = ({ subscription, onClose }) => {
  const daysLeft = Math.ceil((new Date(subscription.endDate) - new Date()) / (1000 * 60 * 60 * 24));
  const isExpired = daysLeft < 0;
  const isExpiringSoon = daysLeft >= 0 && daysLeft <= 7;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-dark-lighter rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-dark">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-6 rounded-t-xl">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Package size={28} />
                Chi tiết đăng ký
              </h2>
              <p className="text-purple-100 mt-1">
                Thông tin đầy đủ về gói đăng ký
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 rounded-lg p-2 transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Status Badge */}
          <div className="flex items-center justify-center gap-3">
            <span
              className={`px-4 py-2 rounded-full text-sm font-semibold ${
                subscription.status === 'active'
                  ? 'bg-green-500/20 text-green-300'
                  : 'bg-red-500/20 text-red-300'
              }`}
            >
              {subscription.status === 'active' ? 'Đang hoạt động' : 'Đã hết hạn'}
            </span>
            {isExpiringSoon && !isExpired && (
              <span className="px-4 py-2 rounded-full text-sm font-semibold bg-yellow-500/20 text-yellow-300">
                Còn {daysLeft} ngày
              </span>
            )}
          </div>

          {/* User Info Section */}
          <div className="bg-blue-500/10 rounded-lg p-5 border border-blue-500/20">
            <h3 className="font-semibold text-white flex items-center gap-2 text-lg mb-4">
              <User size={20} className="text-blue-400" />
              Thông tin người dùng
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <User size={18} className="text-gray-500 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-400">ID người dùng</p>
                  <p className="font-semibold text-blue-400">#{subscription.MaNguoiDung || subscription.userId || '-'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <User size={18} className="text-gray-500 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-400">Họ tên</p>
                  <p className="font-semibold text-white">{subscription.userName || subscription.user?.fullName || subscription.user?.HoTen || '-'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail size={18} className="text-gray-500 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-400">Email</p>
                  <p className="font-semibold text-white break-all">{subscription.email || subscription.user?.email || subscription.user?.Email || '-'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone size={18} className="text-gray-500 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-400">Số điện thoại</p>
                  <p className="font-semibold text-white">{subscription.phone || subscription.user?.phone || subscription.user?.SoDienThoai || '-'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Subscription Info Section */}
          <div className="bg-purple-500/10 rounded-lg p-5 border border-purple-500/20">
            <h3 className="font-semibold text-white flex items-center gap-2 text-lg mb-4">
              <Package size={20} className="text-purple-400" />
              Thông tin gói
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-400">ID đăng ký</p>
                <p className="font-semibold text-purple-400">#{subscription.id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-400">Tên gói</p>
                <p className="font-semibold text-white text-lg">{subscription.plan || subscription.planName || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-400">Thời hạn gói</p>
                <p className="font-semibold text-white">
                  {subscription.planType === '1_month' && '1 tháng'}
                  {subscription.planType === '3_months' && '3 tháng'}
                  {subscription.planType === '6_months' && '6 tháng'}
                  {subscription.planType === '1_year' && '1 năm'}
                  {!subscription.planType && '-'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-400">Giá trị</p>
                <p className="font-semibold text-green-400 text-lg">
                  {formatCurrency(subscription.amount || subscription.price || 0)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-400">Tự động gia hạn</p>
                <p className="font-semibold text-white">
                  {subscription.autoRenew ? (
                    <span className="text-green-400">✓ Có</span>
                  ) : (
                    <span className="text-gray-400">✗ Không</span>
                  )}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-400">Trạng thái</p>
                <p className="font-semibold">
                  {subscription.status === 'active' && <span className="text-green-400">✓ Đang hoạt động</span>}
                  {subscription.status === 'expired' && <span className="text-red-400">✗ Đã hết hạn</span>}
                  {subscription.status === 'cancelled' && <span className="text-orange-400">✗ Đã hủy</span>}
                </p>
              </div>
            </div>
          </div>

          {/* Timeline Section */}
          <div className="bg-dark rounded-lg p-5 border border-gray-700">
            <h3 className="font-semibold text-white flex items-center gap-2 text-lg mb-4">
              <Clock size={20} className="text-gray-400" />
              Thời gian
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-dark-lighter rounded-lg border border-dark">
                <div className="flex items-center gap-2">
                  <Calendar size={16} className="text-blue-400" />
                  <span className="text-sm text-gray-400">Ngày đăng ký</span>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-white">
                    {new Date(subscription.createdAt || subscription.startDate).toLocaleDateString('vi-VN', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    })}
                  </div>
                  <div className="text-xs text-gray-500">
                    {new Date(subscription.createdAt || subscription.startDate).toLocaleTimeString('vi-VN', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit'
                    })}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-dark-lighter rounded-lg border border-dark">
                <div className="flex items-center gap-2">
                  <Calendar size={16} className="text-green-400" />
                  <span className="text-sm text-gray-400">Ngày bắt đầu</span>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-white">
                    {new Date(subscription.startDate).toLocaleDateString('vi-VN', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    })}
                  </div>
                  <div className="text-xs text-gray-500">
                    {new Date(subscription.startDate).toLocaleTimeString('vi-VN', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit'
                    })}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-dark-lighter rounded-lg border border-dark">
                <div className="flex items-center gap-2">
                  <Calendar size={16} className={isExpired ? 'text-red-400' : 'text-orange-400'} />
                  <span className="text-sm text-gray-400">Ngày hết hạn</span>
                </div>
                <div className="text-right">
                  <div className={`font-semibold ${isExpired ? 'text-red-400' : 'text-white'}`}>
                    {new Date(subscription.endDate || subscription.expiryDate).toLocaleDateString('vi-VN', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    })}
                  </div>
                  <div className="text-xs text-gray-500">
                    {new Date(subscription.endDate || subscription.expiryDate).toLocaleTimeString('vi-VN', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit'
                    })}
                  </div>
                  {!isExpired && daysLeft >= 0 && (
                    <div className="text-xs mt-1">
                      <span className={`${
                        daysLeft <= 3 ? 'text-orange-400' : daysLeft <= 7 ? 'text-yellow-400' : 'text-green-400'
                      }`}>
                        Còn {daysLeft} ngày
                      </span>
                    </div>
                  )}
                  {isExpired && (
                    <div className="text-xs mt-1 text-red-400">
                      Đã hết hạn {Math.abs(daysLeft)} ngày
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Payment Info Section */}
          <div className="bg-green-500/10 rounded-lg p-5 border border-green-500/20">
            <h3 className="font-semibold text-white flex items-center gap-2 text-lg mb-4">
              <CreditCard size={20} className="text-green-400" />
              Thông tin thanh toán
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-400">Phương thức</p>
                <p className="font-semibold text-white">
                  {subscription.paymentMethod === 'momo' && '💳 MoMo'}
                  {subscription.paymentMethod === 'vnpay' && '💳 VNPay'}
                  {subscription.paymentMethod === 'zalopay' && '💳 ZaloPay'}
                  {subscription.paymentMethod === 'banking' && '🏦 Chuyển khoản'}
                  {!subscription.paymentMethod && '-'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-400">Trạng thái thanh toán</p>
                <p className="font-semibold">
                  {subscription.paymentStatus === 'completed' && (
                    <span className="text-green-400">✓ Đã thanh toán</span>
                  )}
                  {subscription.paymentStatus === 'pending' && (
                    <span className="text-yellow-400">⏳ Chờ thanh toán</span>
                  )}
                  {subscription.paymentStatus === 'failed' && (
                    <span className="text-red-400">✗ Thất bại</span>
                  )}
                  {subscription.paymentStatus === 'refunded' && (
                    <span className="text-blue-400">↩ Đã hoàn tiền</span>
                  )}
                  {!subscription.paymentStatus && <span className="text-gray-400">-</span>}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-400">Số tiền</p>
                <p className="font-semibold text-green-400 text-lg">
                  {formatCurrency(subscription.amount || subscription.price || 0)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-400">Thời hạn</p>
                <p className="font-semibold text-white">
                  {subscription.planType === '1_month' && '1 tháng'}
                  {subscription.planType === '3_months' && '3 tháng'}
                  {subscription.planType === '6_months' && '6 tháng'}
                  {subscription.planType === '1_year' && '1 năm'}
                  {!subscription.planType && '-'}
                </p>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-4 border-t border-gray-700">
            <button
              onClick={onClose}
              className="w-full px-6 py-3 bg-gray-700 text-white rounded-lg font-semibold hover:bg-gray-600 transition-colors"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Confirmation Dialog Component
const ConfirmDialog = ({ title, message, confirmText, confirmClass, saving, onConfirm, onCancel }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4 backdrop-blur-sm">
      <div className="bg-dark-lighter rounded-xl max-w-lg w-full shadow-2xl border border-dark">
        <div className="p-6">
          <h3 className="text-xl font-bold text-white mb-4">{title}</h3>
          <div className="text-gray-400 mb-6">{message}</div>
          <div className="flex gap-3">
            <button
              onClick={onConfirm}
              disabled={saving}
              className={`flex-1 px-4 py-2.5 rounded-lg text-white font-semibold transition-colors flex items-center justify-center gap-2 ${confirmClass} ${
                saving ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Đang xử lý...
                </>
              ) : (
                confirmText
              )}
            </button>
            <button
              onClick={onCancel}
              disabled={saving}
              className="flex-1 px-4 py-2.5 bg-dark text-gray-400 border border-gray-700 rounded-lg font-semibold hover:bg-dark/80 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Hủy
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionManagementPage;