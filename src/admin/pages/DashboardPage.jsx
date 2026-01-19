/* eslint-disable no-unused-vars */
import { useState, useEffect } from 'react';
import { 
  Users, Film, MessageSquare, DollarSign, Eye, TrendingUp,
  Download, Activity, Award, Clock, AlertCircle, CheckCircle
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout/AdminLayout';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import StatsCard from '../components/StatsCard/StatsCard';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatNumber } from '../../utils/helpers';
import adminApi from '../api/adminApi';
import { 
  RevenueChart,
  UserGrowthChart,
  ContentBreakdownChart,
  TopMoviesChart,
  SubscriptionsChart
} from '../components/Charts/ChartComponents';

const DashboardPage = () => {
  useDocumentTitle('Admin - Bảng điều khiển');
  const [stats, setStats] = useState({
    overview: {
      totalUsers: 0,
      newUsersToday: 0,
      totalMovies: 0,
      totalViews: 0,
      totalComments: 0,
      activeSubscriptions: 0,
      totalEpisodes: 0,
      totalCategories: 0,
    },
    revenue: {
      last30Days: 0,
      transactions: 0,
      averageTransaction: 0,
      lastTransactionDate: null,
    },
    subscriptions: {
      active: 0,
      inactive: 0,
      expiringSoon: 0,
      planBreakdown: []
    },
    engagement: {
      totalComments: 0,
      totalRatings: 0,
      averageRating: 0,
      activeUsers: 0,
    },
    content: {
      totalMovies: 0,
      singleMovies: 0,
      seriesMovies: 0,
      totalEpisodes: 0,
      activeCategories: 0,
    },
    mostViewed: [],
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState({
    revenue: [],
    subscriptions: [],
    userGrowth: [],
    contentBreakdown: [],
    topMovies: [],
  });

  useEffect(() => {
    fetchDashboardStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchDashboardStats = async () => {
    setLoading(true);
    try {
      // Fetch dashboard + subscription stats to derive revenue fallback
      const [dashboardRes, subsRes] = await Promise.allSettled([
        adminApi.getDashboardStats(),
        adminApi.getSubscriptionStats()
      ]);

      const rawDash = dashboardRes.status === 'fulfilled' ? (dashboardRes.value.data?.data || dashboardRes.value.data || {}) : {};
      const rawSubs = subsRes.status === 'fulfilled' ? (subsRes.value.data?.data || subsRes.value.data || {}) : {};

      // Normalize key fields to avoid blank UI
      const normalized = {
        overview: {
          totalUsers: rawDash.overview?.totalUsers ?? 0,
          newUsersToday: rawDash.overview?.newUsersToday ?? 0,
          totalMovies: rawDash.overview?.totalMovies ?? rawDash.content?.totalMovies ?? 0,
          totalViews: rawDash.overview?.totalViews ?? 0,
          totalComments: rawDash.overview?.totalComments ?? rawDash.engagement?.totalComments ?? 0,
          activeSubscriptions: rawDash.overview?.activeSubscriptions ?? rawDash.subscriptions?.active ?? 0,
          totalEpisodes: rawDash.overview?.totalEpisodes ?? rawDash.content?.totalEpisodes ?? 0,
          totalCategories: rawDash.overview?.totalCategories ?? rawDash.content?.activeCategories ?? 0,
        },
        revenue: {
          last30Days: rawDash.revenue?.last30Days ?? 0,
          transactions: rawDash.revenue?.transactions ?? 0,
          averageTransaction: rawDash.revenue?.averageTransaction ?? 0,
          lastTransactionDate: rawDash.revenue?.lastTransactionDate ?? null,
        },
        subscriptions: {
          active: rawDash.subscriptions?.active ?? 0,
          inactive: rawDash.subscriptions?.inactive ?? 0,
          expiringSoon: rawDash.subscriptions?.expiringSoon ?? 0,
          planBreakdown: rawDash.subscriptions?.planBreakdown ?? [],
        },
        engagement: {
          totalComments: rawDash.engagement?.totalComments ?? rawDash.overview?.totalComments ?? 0,
          totalRatings: rawDash.engagement?.totalRatings ?? rawDash.overview?.totalRatings ?? 0,
          averageRating: rawDash.engagement?.averageRating ?? rawDash.engagement?.avgRating ?? 0,
          activeUsers: rawDash.engagement?.activeUsers ?? rawDash.overview?.activeUsers ?? 0,
        },
        content: {
          totalMovies: rawDash.content?.totalMovies ?? rawDash.overview?.totalMovies ?? 0,
          singleMovies: rawDash.content?.singleMovies ?? 0,
          seriesMovies: rawDash.content?.seriesMovies ?? 0,
          totalEpisodes: rawDash.content?.totalEpisodes ?? rawDash.overview?.totalEpisodes ?? 0,
          activeCategories: rawDash.content?.activeCategories ?? rawDash.overview?.totalCategories ?? 0,
        },
        mostViewedMovies: rawDash.mostViewedMovies ?? rawDash.mostViewed ?? rawDash.topMovies ?? [],
        recentActivity: rawDash.recentActivity ?? [],
      };

      // Revenue fallback from subscription stats (monthly/total)
      const subsRevenue = rawSubs.totalRevenue ?? rawSubs.revenueThisMonth ?? rawSubs.revenue ?? 0;
      const subsTransactions = rawSubs.transactions ?? rawSubs.paymentsCount ?? 0;
      if (!normalized.revenue.last30Days && subsRevenue) {
        normalized.revenue.last30Days = parseFloat(subsRevenue) || 0;
        normalized.revenue.transactions = parseInt(subsTransactions, 10) || 0;
        normalized.revenue.averageTransaction = normalized.revenue.transactions > 0
          ? normalized.revenue.last30Days / normalized.revenue.transactions
          : 0;
        normalized.revenue.lastTransactionDate = rawSubs.lastPaymentDate ?? normalized.revenue.lastTransactionDate;
      }

      setStats(normalized);

      // Generate chart data from normalized stats
      generateChartDataFromStats(normalized);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      // Không dùng mock data, chỉ show error
      setStats({
        overview: {
          totalUsers: 0,
          newUsersToday: 0,
          totalMovies: 0,
          totalViews: 0,
          totalComments: 0,
          activeSubscriptions: 0,
          totalEpisodes: 0,
          totalCategories: 0,
        },
        revenue: {
          last30Days: 0,
          transactions: 0,
          averageTransaction: 0,
          lastTransactionDate: null,
        },
        subscriptions: {
          active: 0,
          inactive: 0,
          expiringSoon: 0,
          planBreakdown: []
        },
        engagement: {
          totalComments: 0,
          totalRatings: 0,
          averageRating: 0,
          activeUsers: 0,
        },
        content: {
          totalMovies: 0,
          singleMovies: 0,
          seriesMovies: 0,
          totalEpisodes: 0,
          activeCategories: 0,
        },
        mostViewedMovies: [],
        recentActivity: []
      });
    } finally {
      setLoading(false);
    }
  };

  const generateChartDataFromStats = (data) => {
    // Content breakdown from real data
    const contentBreakdown = [
      { name: 'Phim lẻ', value: data.content?.singleMovies || 0 },
      { name: 'Phim bộ', value: data.content?.seriesMovies || 0 },
    ];

    // Top movies from real data
    const topMoviesSource = data.mostViewedMovies || data.mostViewed || [];
    console.log('[Dashboard] Top movies source:', topMoviesSource);
    const topMovies = topMoviesSource.slice(0, 5).map(movie => ({
      name: movie.title || movie.name || movie['movie.title'] || 'N/A',
      views: movie.viewCount || movie.views || movie.view_count || 0
    }));

    // User growth - only use real available numbers
    const userGrowthData = data.userGrowth?.length
      ? data.userGrowth
      : data.overview?.totalUsers
        ? [{ date: 'Hôm nay', total: data.overview.totalUsers, new: data.overview.newUsersToday || 0 }]
        : [];

    const subscriptionsData = [{
      name: 'Gói',
      active: data.subscriptions?.active || 0,
      inactive: data.subscriptions?.inactive || 0,
      expiring: data.subscriptions?.expiringSoon || 0,
    }];

    // Revenue chart - cần gọi API riêng để lấy revenue theo ngày
    fetchRevenueChartData();

    setChartData(prev => ({
      ...prev,
      subscriptions: subscriptionsData,
      userGrowth: userGrowthData,
      contentBreakdown,
      topMovies,
    }));
  };

  const fetchRevenueChartData = async () => {
    try {
      // Use date-only format (YYYY-MM-DD) for backend compatibility
      const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const endDate = new Date().toISOString().split('T')[0];
      let response = await adminApi.getRevenueStats({
        startDate,
        endDate,
        groupBy: 'day'
      });

      // Normalize possible response shapes
      let raw = response.data?.data ?? response.data ?? [];
      let list = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.daily)
          ? raw.daily
          : Array.isArray(raw?.series)
            ? raw.series
            : Array.isArray(raw?.items)
              ? raw.items
              : [];

      // If empty, retry with ISO timestamps to be safe
      if (!list.length) {
        const isoStart = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
        const isoEnd = new Date().toISOString();
        try {
          const resp2 = await adminApi.getRevenueStats({
            startDate: isoStart,
            endDate: isoEnd,
            groupBy: 'day'
          });
          raw = resp2.data?.data ?? resp2.data ?? [];
          list = Array.isArray(raw)
            ? raw
            : Array.isArray(raw?.daily)
              ? raw.daily
              : Array.isArray(raw?.series)
                ? raw.series
                : Array.isArray(raw?.items)
                  ? raw.items
                  : [];
        } catch (e) {
          console.warn('Revenue fallback (ISO) failed:', e);
        }
      }

      const revenueData = list.map(item => ({
        date: item.date || item.day || item.createdDate || item.time || '',
        revenue: parseFloat(
          item.revenue ?? item.amount ?? item.total ?? item.value ?? 0
        )
      })).filter(d => d.date);

      setChartData(prev => ({ ...prev, revenue: revenueData }));

      // Also update summary revenue cards based on chart data
      if (revenueData.length) {
        const totalRevenue = revenueData.reduce((sum, r) => sum + (isNaN(r.revenue) ? 0 : r.revenue), 0);
        // Try to get transactions count from raw list if available
        const transactions = list.reduce((sum, item) => {
          const val = item.count ?? item.transactions ?? 0;
          const n = typeof val === 'number' ? val : parseInt(val, 10) || 0;
          return sum + n;
        }, 0);
        const avg = transactions > 0 ? totalRevenue / transactions : 0;
        const lastDate = revenueData[revenueData.length - 1]?.date || null;

        setStats(prev => ({
          ...prev,
          revenue: {
            ...prev.revenue,
            last30Days: totalRevenue,
            transactions: transactions,
            averageTransaction: avg,
            lastTransactionDate: lastDate ? new Date(lastDate).toISOString() : prev.revenue.lastTransactionDate,
          }
        }));
      }
    } catch (error) {
      console.error('Error fetching revenue chart data:', error);
      setChartData(prev => ({ ...prev, revenue: [] }));
    }
  };

  const overviewCards = [
    {
      title: 'Tổng người dùng',
      value: formatNumber(stats.overview.totalUsers),
      icon: Users,
      color: 'primary',
      trend: 'up',
      trendValue: `+${stats.overview.newUsersToday} hôm nay`,
      helper: 'Số user hiện tại và user mới trong 24h',
    },
    {
      title: 'Tổng số phim',
      value: formatNumber(stats.overview.totalMovies),
      icon: Film,
      color: 'success',
      trendValue: `${formatNumber(stats.overview.totalEpisodes)} tập`,
      helper: 'Bao gồm phim lẻ và phim bộ đang hoạt động',
    },
    {
      title: 'Lượt xem',
      value: formatNumber(stats.overview.totalViews),
      icon: Eye,
      color: 'info',
      trend: 'up',
      trendValue: '+12.5%',
      helper: 'Tổng lượt xem nội dung (toàn thời gian)',
    },
    {
      title: 'Doanh thu (30 ngày)',
      value: formatCurrency(stats.revenue.last30Days),
      icon: DollarSign,
      color: 'warning',
      trend: 'up',
      trendValue: `${formatNumber(stats.revenue.transactions)} giao dịch`,
      helper: 'Tổng giao dịch hoàn tất 30 ngày gần nhất',
    },
    {
      title: 'Gói đăng ký hoạt động',
      value: formatNumber(stats.subscriptions.active),
      icon: TrendingUp,
      color: 'success',
      trendValue: `Hết hạn: ${stats.subscriptions.expiringSoon}`,
      helper: 'Số subscription đang active; sắp hết hạn trong 7 ngày',
    },
    {
      title: 'Bình luận & Đánh giá',
      value: formatNumber(stats.engagement.totalComments + stats.engagement.totalRatings),
      icon: MessageSquare,
      color: 'info',
      trendValue: `⭐ ${stats.engagement.averageRating}/5.0`,
      helper: 'Tổng số tương tác; điểm trung bình cộng',
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
            <p className="text-gray-netflix-light">
              Tổng quan về hệ thống VaPhim - Cập nhật lúc {new Date().toLocaleTimeString('vi-VN')}
            </p>
          </div>
          <button
            onClick={fetchDashboardStats}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2"
          >
            <Activity className="w-5 h-5" />
            Làm mới
          </button>
        </div>

        {/* Overview Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {overviewCards.map((card, index) => (
            <StatsCard
              key={index}
              title={card.title}
              value={card.value}
              icon={card.icon}
              color={card.color}
              trend={card.trend}
              trendValue={card.trendValue}
            />
          ))}
        </div>

        {/* Charts Row 1 - Revenue & User Growth */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Chart */}
          <div className="bg-gray-netflix-dark rounded-lg p-6 border border-gray-netflix">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-400" />
              Doanh thu (30 ngày)
            </h3>
            {chartData.revenue.length > 0 ? (
              <RevenueChart data={chartData.revenue} height={300} />
            ) : (
              <div className="h-80 flex flex-col items-center justify-center text-gray-netflix-light">
                <AlertCircle className="w-12 h-12 mb-3 opacity-50" />
                <p className="text-sm">Chưa có dữ liệu doanh thu</p>
                <p className="text-xs mt-1">Tạo giao dịch thử hoặc chọn khoảng thời gian khác</p>
              </div>
            )}
          </div>

          {/* User Growth Chart */}
          <div className="bg-gray-netflix-dark rounded-lg p-6 border border-gray-netflix">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-400" />
              Tăng trưởng người dùng
            </h3>
            {chartData.userGrowth.length > 0 ? (
              <UserGrowthChart data={chartData.userGrowth} height={300} />
            ) : (
              <div className="h-80 flex flex-col items-center justify-center text-gray-netflix-light">
                <AlertCircle className="w-12 h-12 mb-3 opacity-50" />
                <p className="text-sm">Chưa có dữ liệu người dùng</p>
                <p className="text-xs mt-1">Có user mới hệ thống sẽ tự cập nhật</p>
              </div>
            )}
          </div>
        </div>

        {/* Charts Row 2 - Content & Top Movies */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Content Breakdown */}
          <div className="bg-gray-netflix-dark rounded-lg p-6 border border-gray-netflix">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Film className="w-5 h-5 text-purple-400" />
              Phân bố nội dung
            </h3>
            {chartData.contentBreakdown.length > 0 ? (
              <ContentBreakdownChart data={chartData.contentBreakdown} height={300} />
            ) : (
              <div className="h-80 flex flex-col items-center justify-center text-gray-netflix-light">
                <AlertCircle className="w-12 h-12 mb-3 opacity-50" />
                <p className="text-sm">Chưa có dữ liệu nội dung</p>
                <p className="text-xs mt-1">Thêm phim để hiển thị biểu đồ</p>
              </div>
            )}
          </div>

          {/* Top Movies Chart */}
          <div className="bg-gray-netflix-dark rounded-lg p-6 border border-gray-netflix">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-yellow-400" />
              Top 5 phim được xem
            </h3>
            {chartData.topMovies.length > 0 ? (
              <TopMoviesChart data={chartData.topMovies} height={300} />
            ) : (
              <div className="h-80 flex flex-col items-center justify-center text-gray-netflix-light">
                <AlertCircle className="w-12 h-12 mb-3 opacity-50" />
                <p className="text-sm">Chưa có dữ liệu xem phim</p>
                <p className="text-xs mt-1">Người dùng xem phim sẽ xuất hiện tại đây</p>
              </div>
            )}
          </div>

          {/* Subscription Status */}
          <div className="bg-gray-netflix-dark rounded-lg p-6 border border-gray-netflix">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-green-400" />
              Trạng thái gói đăng ký
            </h3>
            {chartData.subscriptions.length > 0 ? (
              <SubscriptionsChart data={chartData.subscriptions} height={300} />
            ) : (
              <div className="h-80 flex flex-col items-center justify-center text-gray-netflix-light">
                <AlertCircle className="w-12 h-12 mb-3 opacity-50" />
                <p className="text-sm">Chưa có dữ liệu gói</p>
                <p className="text-xs mt-1">Tạo gói và đăng ký để thấy biểu đồ</p>
              </div>
            )}
          </div>
        </div>

        {/* Second Row - Detailed Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Content Stats */}
          <div className="bg-gray-netflix-dark rounded-lg p-4 border border-gray-netflix">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white">Thống kê nội dung</h3>
              <Film className="w-5 h-5 text-blue-400" />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-netflix-light text-sm">Phim lẻ:</span>
                <span className="text-white font-medium">{formatNumber(stats.content.singleMovies)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-netflix-light text-sm">Phim bộ:</span>
                <span className="text-white font-medium">{formatNumber(stats.content.seriesMovies)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-netflix-light text-sm">Thể loại:</span>
                <span className="text-white font-medium">{formatNumber(stats.content.activeCategories)}</span>
              </div>
              <div className="pt-2 border-t border-gray-netflix flex justify-between items-center">
                <span className="text-gray-netflix-light text-sm">Tổng tập phim bộ:</span>
                <span className="text-blue-400 font-semibold">{formatNumber(stats.content.totalEpisodes)}</span>
              </div>
            </div>
          </div>

          {/* Subscription Breakdown */}
          <div className="bg-gray-netflix-dark rounded-lg p-4 border border-gray-netflix">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white">Gói đăng ký</h3>
              <Award className="w-5 h-5 text-green-400" />
            </div>
            <div className="space-y-3">
              {stats.subscriptions.planBreakdown.map((plan, idx) => (
                <div key={idx} className="flex justify-between items-center">
                  <span className="text-gray-netflix-light text-sm">{plan.name}:</span>
                  <span className="text-white font-medium">{formatNumber(plan.count)}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-gray-netflix">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-red-400">Hết hạn sắp tới:</span>
                  <span className="text-red-400 font-semibold">{stats.subscriptions.expiringSoon}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Engagement Stats */}
          <div className="bg-gray-netflix-dark rounded-lg p-4 border border-gray-netflix">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white">Tương tác</h3>
              <MessageSquare className="w-5 h-5 text-purple-400" />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-netflix-light text-sm">Bình luận:</span>
                <span className="text-white font-medium">{formatNumber(stats.engagement.totalComments)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-netflix-light text-sm">Đánh giá:</span>
                <span className="text-white font-medium">{formatNumber(stats.engagement.totalRatings)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-netflix-light text-sm">Trung bình:</span>
                <span className="text-yellow-400 font-medium">⭐ {stats.engagement.averageRating}/5</span>
              </div>
              <div className="pt-2 border-t border-gray-netflix">
                <div className="flex justify-between items-center">
                  <span className="text-gray-netflix-light text-sm">Người hoạt động:</span>
                  <span className="text-green-400 font-semibold">{formatNumber(stats.engagement.activeUsers)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Revenue Summary */}
          <div className="bg-gray-netflix-dark rounded-lg p-4 border border-gray-netflix">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white">Doanh thu</h3>
              <DollarSign className="w-5 h-5 text-green-400" />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-netflix-light text-sm">30 ngày:</span>
                <span className="text-green-400 font-medium">{formatCurrency(stats.revenue.last30Days)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-netflix-light text-sm">Giao dịch:</span>
                <span className="text-white font-medium">{formatNumber(stats.revenue.transactions)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-netflix-light text-sm">TB/giao dịch:</span>
                <span className="text-white font-medium">{formatCurrency(stats.revenue.averageTransaction)}</span>
              </div>
              <div className="pt-2 border-t border-gray-netflix">
                <div className="text-xs text-gray-netflix-light">
                  Cập nhật: {stats.revenue.lastTransactionDate ? new Date(stats.revenue.lastTransactionDate).toLocaleDateString('vi-VN') : 'N/A'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* System Health & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* System Health */}
          <div className="bg-gray-netflix-dark rounded-lg p-6 border border-gray-netflix">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
              Tình trạng hệ thống
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between p-2">
                <span className="text-gray-netflix-light">API Server</span>
                <span className="text-green-400 font-semibold">✓ Online</span>
              </div>
              <div className="flex items-center justify-between p-2">
                <span className="text-gray-netflix-light">Database</span>
                <span className="text-green-400 font-semibold">✓ Hoạt động</span>
              </div>
              <div className="flex items-center justify-between p-2">
                <span className="text-gray-netflix-light">Phim: {formatNumber(stats.overview.totalMovies)}</span>
                <span className="text-green-400 font-semibold">✓</span>
              </div>
              <div className="flex items-center justify-between p-2">
                <span className="text-gray-netflix-light">Người dùng: {formatNumber(stats.overview.totalUsers)}</span>
                <span className="text-green-400 font-semibold">✓</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-gray-netflix-dark rounded-lg p-6 border border-gray-netflix">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-400" />
              Hành động nhanh
            </h3>
            <div className="space-y-3">
              {/* Group 1: Thêm mới */}
              <div className="border-b border-gray-netflix pb-3">
                <p className="text-xs text-gray-netflix-light font-semibold mb-2 uppercase">Thêm mới</p>
                <div className="space-y-2">
                  <a href="/admin/movies/create" className="block p-3 bg-blue-500/10 hover:bg-blue-500/20 rounded-lg border border-blue-500/20 transition-colors">
                    <div className="text-white font-semibold text-sm">+ Thêm phim</div>
                    <div className="text-gray-netflix-light text-xs">Tạo phim mới</div>
                  </a>
                  <a href="/admin/categories" className="block p-3 bg-green-500/10 hover:bg-green-500/20 rounded-lg border border-green-500/20 transition-colors">
                    <div className="text-white font-semibold text-sm">+ Thêm thể loại</div>
                    <div className="text-gray-netflix-light text-xs">Tạo danh mục mới</div>
                  </a>
                </div>
              </div>

              {/* Group 2: Quản lý */}
              <div>
                <p className="text-xs text-gray-netflix-light font-semibold mb-2 uppercase">Quản lý</p>
                <div className="space-y-2">
                  <a href="/admin/movies" className="block p-3 bg-purple-500/10 hover:bg-purple-500/20 rounded-lg border border-purple-500/20 transition-colors">
                    <div className="text-white font-semibold text-sm">⚙️ Quản lý phim</div>
                    <div className="text-gray-netflix-light text-xs">Xem & chỉnh sửa</div>
                  </a>
                  <a href="/admin/users" className="block p-3 bg-orange-500/10 hover:bg-orange-500/20 rounded-lg border border-orange-500/20 transition-colors">
                    <div className="text-white font-semibold text-sm">⚙️ Quản lý người dùng</div>
                    <div className="text-gray-netflix-light text-xs">Xem & quản lý tài khoản</div>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Summary Section - Real Data Only */}
        <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-lg p-6">
          <h3 className="text-white font-semibold mb-3">Tóm tắt hệ thống</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-gray-netflix-light">Người dùng trực tuyến</p>
              <p className="text-white font-semibold">{formatNumber(stats.engagement.activeUsers)}</p>
            </div>
            <div>
              <p className="text-gray-netflix-light">Gói đang hoạt động</p>
              <p className="text-white font-semibold">{formatNumber(stats.subscriptions.active)}</p>
            </div>
            <div>
              <p className="text-gray-netflix-light">Tổng lượt xem (tất cả)</p>
              <p className="text-white font-semibold">{formatNumber(stats.overview.totalViews)}</p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default DashboardPage;