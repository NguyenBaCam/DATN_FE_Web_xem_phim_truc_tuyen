import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Film,
  MessageSquare,
  CreditCard,
  BarChart3,
  Menu,
  X,
  LogOut,
  Settings,
  Package,
  History,
  Bell,
  Send,
} from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import config from '../../../config';

const AdminLayout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    {
      path: '/admin/dashboard',
      icon: LayoutDashboard,
      label: 'Dashboard',
    },
    {
      path: '/admin/users',
      icon: Users,
      label: 'Quản lý người dùng',
    },
    {
      path: '/admin/movies',
      icon: Film,
      label: 'Quản lý phim',
    },
    {
      path: '/admin/comments',
      icon: MessageSquare,
      label: 'Quản lý bình luận',
    },
    {
      path: '/admin/subscriptions',
      icon: CreditCard,
      label: 'Quản lý đăng ký',
    },
    {
      path: '/admin/plans',
      icon: Package,
      label: 'Quản lý gói',
    },
    {
      path: '/admin/reports',
      icon: BarChart3,
      label: 'Báo cáo & Thống kê',
    },
    {
      path: '/admin/activity-logs',
      icon: History,
      label: 'Nhật ký hoạt động',
    },
    {
      path: '/admin/notifications',
      icon: Bell,
      label: 'Quản lý thông báo',
    },
    {
      path: '/admin/notifications/send',
      icon: Send,
      label: 'Gửi thông báo',
    },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-dark flex">
      {/* Sidebar */}
      <aside
        className={`
          fixed lg:sticky top-0 left-0 h-screen
          bg-dark-lighter border-r border-dark
          transition-all duration-300 z-40
          ${sidebarOpen ? 'w-64' : 'w-0 lg:w-20'}
        `}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-dark">
          {sidebarOpen && (
            <Link to="/admin/dashboard" className="flex items-center gap-2">
              <div className="bg-primary p-2 rounded-lg">
                <Film className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-white">{config.app.name}</span>
            </Link>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden text-gray-netflix hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-lg
                  transition-colors
                  ${
                    isActive
                      ? 'bg-primary text-white'
                      : 'text-gray-netflix-light hover:bg-dark hover:text-white'
                  }
                `}
                title={!sidebarOpen ? item.label : ''}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {sidebarOpen && <span className="font-medium">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User Section */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-dark">
          <div className={`flex items-center gap-3 ${!sidebarOpen && 'justify-center'}`}>
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium truncate">{user?.name}</p>
                <p className="text-xs text-gray-netflix truncate">Admin</p>
              </div>
            )}
          </div>

          {sidebarOpen && (
            <div className="flex gap-2 mt-3">
              <button
                onClick={() => navigate('/profile')}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-dark hover:bg-dark/80 text-gray-netflix-light rounded-md transition-colors"
              >
                <Settings className="w-4 h-4" />
                <span className="text-sm">Cài đặt</span>
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-md transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="text-sm">Thoát</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Header */}
        <header className="h-16 bg-dark-lighter border-b border-dark flex items-center justify-between px-6 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-gray-netflix hover:text-white lg:hidden"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className="flex items-center gap-4">
            {/* Quick Actions */}
            <Link
              to="/"
              className="text-sm text-gray-netflix-light hover:text-white transition-colors"
            >
              Xem trang web →
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default AdminLayout;