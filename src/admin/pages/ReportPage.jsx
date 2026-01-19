import { useState, useEffect, useCallback } from 'react';
import { Download, Calendar, TrendingUp, Users, Eye, CreditCard, AlertCircle } from 'lucide-react';
import dayjs from 'dayjs';
import AdminLayout from '../components/AdminLayout/AdminLayout';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Button from '../../components/common/Button/Button';
import adminApi from '../api/adminApi';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatNumber } from '../../utils/helpers';
import { RevenueChart, TopMoviesChart } from '../components/Charts/ChartComponents';

const ReportPage = () => {
  useDocumentTitle('Admin - Báo cáo');
  const [dateRange, setDateRange] = useState({
    from: '',
    to: '',
  });
  const [loading, setLoading] = useState(false); // Đổi thành false vì không load mặc định
  const [quickStats, setQuickStats] = useState({
    revenue: 0,
    newUsers: 0,
    totalViews: 0,
    subscriptions: 0,
    revenueChange: 0,
    usersChange: 0,
    viewsChange: 0,
    subscriptionsChange: 0,
  });
  const [revenueData, setRevenueData] = useState([]);
  const [movieStats, setMovieStats] = useState([]);
  const [exporting, setExporting] = useState(null);

  const fetchDashboardData = useCallback(async (rangeOverride = {}) => {
    try {
      setLoading(true);
      
      // Chỉ fetch khi có date range, không dùng default
      const range = rangeOverride;
      
      // Nếu không có date range, không gọi API
      if (!range.from || !range.to) {
        console.log('[ReportPage] No date range provided, skipping API calls');
        setLoading(false);
        return;
      }
      
      // Build params
      const params = {
        startDate: range.from,
        endDate: range.to,
        groupBy: 'day'
      };
      
      // Calculate period days for previous period comparison
      const startDate = new Date(params.startDate);
      const endDate = new Date(params.endDate);
      const periodDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
      
      console.log('[ReportPage] Fetching with params:', params, 'Period days:', periodDays);
      
      const results = await Promise.allSettled([
        adminApi.getRevenueStats(params),
        adminApi.getMovieStats('30days'),
        adminApi.getDashboardStats(),
        adminApi.getSubscriptionStats(),
        adminApi.getUserGrowthReport(params).catch(() => null), // Optional API
        adminApi.getUsers({ ...params, limit: 1000 }) // Fetch users to count by registration date
      ]);

      const [revenueResponse, movieResponse, usersResponse, subscriptionsResponse, userGrowthResponse, usersListResponse] = results.map(r => r.status === 'fulfilled' ? r.value : null);
      
      // Log API results for debugging
      console.log('[ReportPage] API Results:', {
        revenue: revenueResponse ? 'OK' : 'FAILED',
        movies: movieResponse ? 'OK' : 'FAILED', 
        users: usersResponse ? 'OK' : 'FAILED',
        subscriptions: subscriptionsResponse ? 'OK' : 'FAILED',
        userGrowth: userGrowthResponse ? 'OK' : 'NOT_AVAILABLE'
      });
      
      const revenueData = revenueResponse?.data?.data || revenueResponse?.data || [];
      const moviePayload = movieResponse?.data?.data || movieResponse?.data || {};
      const revenueItems = Array.isArray(revenueData) ? revenueData : [];
      const movieStats = moviePayload.mostViewed || [];
      const dashboardStats = usersResponse?.data?.data || usersResponse?.data || {};
      const subscriptionStats = subscriptionsResponse?.data?.data || subscriptionsResponse?.data || {};
      const userGrowthPayload = userGrowthResponse?.data?.data || userGrowthResponse?.data || [];
      
      // Calculate metrics from available data
      const totalRevenueFromSubs = subscriptionStats.totalRevenue
        || subscriptionStats.revenue
        || subscriptionStats.revenueThisMonth
        || 0;

      const totalRevenue = revenueItems.length > 0
        ? revenueItems.reduce((sum, item) => sum + parseFloat((item.revenue ?? item.amount ?? item.total ?? 0)), 0)
        : parseFloat(totalRevenueFromSubs || 0);
      
      // Calculate new users from multiple sources
      const userGrowthList = Array.isArray(userGrowthPayload)
        ? userGrowthPayload
        : Array.isArray(userGrowthPayload?.daily)
          ? userGrowthPayload.daily
          : Array.isArray(userGrowthPayload?.items)
            ? userGrowthPayload.items
            : Array.isArray(userGrowthPayload?.users)
              ? userGrowthPayload.users
              : [];

      console.log('[ReportPage] User growth data:', userGrowthList);

      const newUsersFromPeriod = userGrowthList.reduce((sum, item) => {
        const val = item.new ?? item.count ?? item.newUsers ?? item.totalNew ?? item.registrations ?? 0;
        const parsed = typeof val === 'number' ? val : parseInt(val, 10) || 0;
        return sum + parsed;
      }, 0);

      // Count users from user list by registration date in period
      const usersListData = usersListResponse?.data?.data || usersListResponse?.data?.users || usersListResponse?.data || [];
      const usersInPeriod = Array.isArray(usersListData)
        ? usersListData.filter(u => {
            const regDate = new Date(u.createdAt || u.registeredDate || u.joinDate || 0);
            const startD = new Date(params.startDate);
            const endD = new Date(params.endDate);
            return regDate >= startD && regDate <= endD;
          }).length
        : 0;

      // Alternative: if no user growth API, calculate from subscription new users
      const newUsersFromSubs = subscriptionStats.newSubscriptions 
        ?? subscriptionStats.newUsers 
        ?? subscriptionsResponse?.data?.newUsers
        ?? 0;
      
      // Try getting from dashboard overview
      const newUsersFromDashboard = dashboardStats.overview?.newUsersToday 
        ?? dashboardStats.users?.newUsers 
        ?? dashboardStats.newUsers 
        ?? 0;

      const newUsers = usersInPeriod || newUsersFromPeriod || newUsersFromSubs || newUsersFromDashboard || 0;
      console.log('[ReportPage] Users in period:', { usersInPeriod, usersListLength: Array.isArray(usersListData) ? usersListData.length : 0 });
      const totalViews = dashboardStats.overview?.totalViews || revenueItems.reduce((sum, item) => sum + (item.count || 0), 0);
      const activeSubscriptions = subscriptionStats.activeSubscriptions || dashboardStats.subscriptions?.active || 0;
      
      // Calculate percent changes (compare with previous period)
      const prevStart = new Date(new Date(params.startDate).getTime() - periodDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const prevEnd = params.startDate;
      
      const prevRevenueResponse = await adminApi.getRevenueStats({
        startDate: prevStart,
        endDate: prevEnd,
        groupBy: 'day'
      }).catch(err => {
        console.error('[ReportPage] Error fetching previous period:', err);
        return { data: [] };
      });
      
      const prevRevenueData = prevRevenueResponse.data?.data || prevRevenueResponse.data || [];
      const prevRevenue = (Array.isArray(prevRevenueData) ? prevRevenueData : []).reduce((sum, item) => sum + parseFloat(item.revenue || 0), 0);
      const revenueChange = prevRevenue > 0 ? Math.round(((totalRevenue - prevRevenue) / prevRevenue) * 100) : 0;
      // Chưa có API so sánh giai đoạn trước cho user/views/subscriptions → đặt 0 để tránh số liệu giả
      const usersChange = 0;
      const viewsChange = 0;
      const subscriptionsChange = 0;
      
      console.log('[ReportPage] Stats:', { totalRevenue, newUsers, totalViews, activeSubscriptions, revenueChange });
      
      setQuickStats({
        revenue: totalRevenue,
        newUsers: newUsers,
        totalViews: totalViews,
        subscriptions: activeSubscriptions,
        revenueChange: revenueChange || 0,
        usersChange: usersChange,
        viewsChange: viewsChange,
        subscriptionsChange: subscriptionsChange,
      });
      
      setRevenueData(revenueData);
      setMovieStats(movieStats);
      
    } catch (error) {
      console.error('Error fetching report data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Không auto-fetch khi mount, chỉ fetch khi người dùng chọn ngày và bấm "Áp dụng"
  // useEffect đã xóa để tránh gọi API không cần thiết

  const handleExport = async (action) => {
    try {
      setExporting(action);
      
      const params = {};
      if (dateRange.from) params.startDate = dateRange.from;
      if (dateRange.to) params.endDate = dateRange.to;
      
      let response;
      let filename = '';
      let data = [];
      
      switch (action) {
        case 'export-revenue':
          response = await adminApi.exportRevenueReport(params);
          data = response.data?.data || response.data || [];
          filename = `bao-cao-doanh-thu-${dateRange.from || 'all'}.csv`;
          if (data.length > 0) {
            const revenueCSV = 'Ngày,Người dùng,Email,Số tiền (VND),Phương thức,Gói,Trạng thái\n' +
              data.map(row => {
                const amount = parseFloat(row.amount || row.revenue || row.total || 0);
                return `"${row.date || row.createdAt || ''}","${row.userName || row.user_name || ''}","${row.userEmail || row.user_email || ''}",${amount.toLocaleString('vi-VN')},"${row.method || row.paymentMethod || ''}","${row.planType || row.plan_name || ''}","${row.status || row.state || 'Thành công'}"`;
              }).join('\n');
            downloadCSV(revenueCSV, filename);
          } else {
            alert('Không có dữ liệu để xuất cho khoảng thời gian này');
          }
          break;
          
        case 'export-users':
          response = await adminApi.exportUsersReport(params) || { data: usersListResponse };
          data = response.data?.data || response.data?.users || response.data || [];
          filename = `bao-cao-nguoi-dung-${dateRange.from || 'all'}.csv`;
          if (Array.isArray(data) && data.length > 0) {
            const usersCSV = 'ID,Email,Họ tên,Vai trò,Trạng thái,Ngày đăng ký,Gói hiện tại,Hết hạn\n' +
              data.map(row => 
                `${row.id || row._id || ''},"${row.email || ''}","${row.fullName || row.full_name || row.name || ''}","${row.role || row.userRole || 'user'}","${row.status || row.state || 'Hoạt động'}","${row.registeredDate || row.registered_date || row.createdAt || ''}","${row.currentPlan || row.current_plan || row.subscription || ''}","${row.planEndDate || row.plan_end_date || row.expiredAt || ''}"`
              ).join('\n');
            downloadCSV(usersCSV, filename);
          } else {
            alert('Không có dữ liệu người dùng để xuất');
          }
          break;
          
        case 'export-subscriptions':
          response = await adminApi.exportSubscriptionsReport(params);
          data = response.data?.data || response.data || [];
          filename = `bao-cao-dang-ky-${dateRange.from || 'all'}.csv`;
          if (data.length > 0) {
            const subsCSV = 'ID,Người dùng,Email,Gói,Ngày bắt đầu,Ngày hết hạn,Trạng thái,Ngày tạo\n' +
              data.map(row => 
                `${row.id || row._id || ''},"${row.userName || row.user_name || row.name || ''}","${row.userEmail || row.user_email || row.email || ''}","${row.planName || row.plan_name || row.plan || ''}","${row.startDate || row.start_date || row.createdAt || ''}","${row.endDate || row.end_date || row.expiredAt || ''}","${row.status || row.state || 'Đang hoạt động'}","${row.createdAt || row.created_at || ''}"`
              ).join('\n');
            downloadCSV(subsCSV, filename);
          } else {
            alert('Không có dữ liệu đăng ký để xuất');
          }
          break;
          
        default:
          return;
      }
      
    } catch (error) {
      console.error('Error exporting report:', error);
      alert('Có lỗi khi xuất báo cáo. Vui lòng thử lại.');
    } finally {
      setExporting(null);
    }
  };

  const downloadCSV = (content, filename) => {
    const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const reportTypes = [
    {
      title: 'Báo cáo doanh thu',
      description: 'Thống kê doanh thu theo thời gian',
      icon: <TrendingUp className="w-8 h-8 text-green-500" />,
      action: 'export-revenue',
    },
    {
      title: 'Báo cáo người dùng',
      description: 'Tăng trưởng và hoạt động người dùng',
      icon: <Users className="w-8 h-8 text-blue-500" />,
      action: 'export-users',
    },
    {
      title: 'Báo cáo đăng ký',
      description: 'Thống kê các gói đăng ký',
      icon: <CreditCard className="w-8 h-8 text-yellow-500" />,
      action: 'export-subscriptions',
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Báo cáo & Thống kê
          </h1>
          <p className="text-gray-netflix-light">
            Xuất báo cáo và phân tích dữ liệu
          </p>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        )}

        {!loading && (
          <>
            {/* Date Range Filter */}
            <div className="bg-dark-lighter rounded-lg p-6 border border-dark">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                Chọn khoảng thời gian
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-gray-netflix-light mb-2">
                    Từ ngày
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={dateRange.from}
                      onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
                      className="w-full px-4 py-2 bg-dark text-white rounded-md border-2 border-transparent focus:border-primary focus:outline-none"
                    />
                    <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-netflix pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-netflix-light mb-2">
                    Đến ngày
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={dateRange.to}
                      onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
                      className="w-full px-4 py-2 bg-dark text-white rounded-md border-2 border-transparent focus:border-primary focus:outline-none"
                    />
                    <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-netflix pointer-events-none" />
                  </div>
                </div>
                <div className="flex items-end">
                  <Button
                    onClick={() => {
                      if (dateRange.from && dateRange.to) {
                        fetchDashboardData(dateRange);
                      } else {
                        alert('Vui lòng chọn cả ngày bắt đầu và ngày kết thúc');
                      }
                    }}
                    fullWidth
                  >
                    Áp dụng
                  </Button>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-dark-lighter rounded-lg p-6 border border-dark">
              <h3 className="text-lg font-semibold text-white mb-4">
                Thống kê nhanh
              </h3>
              
              {/* Message khi chưa chọn ngày */}
              {!dateRange.from && !dateRange.to && (
                <div className="text-center py-8 text-gray-netflix-light">
                  <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-60" />
                  <p>Vui lòng chọn khoảng thời gian và nhấn "Áp dụng" để xem thống kê</p>
                </div>
              )}
              
              {/* Stats cards - chỉ hiển thị khi đã chọn ngày */}
              {(dateRange.from || dateRange.to) && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">{[
                  { 
                    label: 'Doanh thu', 
                    value: formatCurrency(quickStats.revenue), 
                    change: `+${quickStats.revenueChange}%`,
                    icon: <TrendingUp className="w-5 h-5 text-green-500" />
                  },
                  { 
                    label: 'Tổng người dùng', 
                    value: formatNumber(quickStats.newUsers), 
                    change: `+${quickStats.usersChange}%`,
                    icon: <Users className="w-5 h-5 text-blue-500" />
                  },
                  { 
                    label: 'Lượt xem', 
                    value: formatNumber(quickStats.totalViews), 
                    change: `+${quickStats.viewsChange}%`,
                    icon: <Eye className="w-5 h-5 text-purple-500" />
                  },
                  { 
                    label: 'Gói đăng ký', 
                    value: formatNumber(quickStats.subscriptions), 
                    change: `+${quickStats.subscriptionsChange}%`,
                    icon: <CreditCard className="w-5 h-5 text-yellow-500" />
                  },
                ].map((stat, index) => (
                  <div
                    key={index}
                    className="bg-dark rounded-lg p-4 hover:bg-dark-lighter transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm text-gray-netflix-light">
                        {stat.label}
                      </p>
                      {stat.icon}
                    </div>
                    <p className="text-2xl font-bold text-white mb-1">
                      {stat.value}
                    </p>
                    <p className="text-sm text-green-500">{stat.change}</p>
                  </div>
                ))}
              </div>
              )}
            </div>

            {/* Revenue Chart */}
            <div className="bg-dark-lighter rounded-lg p-6 border border-dark">
              <h3 className="text-lg font-semibold text-white mb-4">
                Doanh thu theo ngày
              </h3>
              {revenueData.length > 0 ? (
                <RevenueChart data={revenueData} height={320} />
              ) : (
                <div className="h-64 flex flex-col items-center justify-center text-gray-netflix-light">
                  <AlertCircle className="w-10 h-10 mb-3 opacity-60" />
                  <p className="text-sm">Chưa có giao dịch trong khoảng thời gian này</p>
                </div>
              )}
            </div>

            {/* Report Types */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {reportTypes.map((report) => (
                <div
                  key={report.action}
                  className="bg-dark-lighter rounded-lg p-6 border border-dark hover:border-primary transition-colors"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-dark rounded-lg">
                        {report.icon}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-white mb-1">
                          {report.title}
                        </h3>
                        <p className="text-sm text-gray-netflix-light">
                          {report.description}
                        </p>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    fullWidth
                    leftIcon={<Download className="w-5 h-5" />}
                    onClick={() => handleExport(report.action)}
                    disabled={exporting === report.action}
                  >
                    {exporting === report.action ? 'Đang xuất...' : 'Xuất báo cáo CSV'}
                  </Button>
                </div>
              ))}
            </div>

            {/* Info Note */}
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-blue-300 font-medium mb-1">Lưu ý về báo cáo</p>
                <p className="text-blue-200 text-sm">
                  Báo cáo được xuất theo định dạng CSV. Nếu chọn khoảng thời gian, báo cáo sẽ 
                  lọc dữ liệu trong khoảng đó. Không chọn thời gian sẽ xuất toàn bộ dữ liệu.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
};

export default ReportPage;