import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Heart,
  Clock,
  History,
  Settings,
  CreditCard,
  LogOut,
  ChevronDown,
  Shield,
} from 'lucide-react';
import { useClickOutside } from '../../../hooks/useClickOutside';
import { useAuth } from '../../../hooks/useAuth';

const UserMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const menuRef = useClickOutside(() => setIsOpen(false));

  const menuItems = [
    { icon: User, label: 'Hồ sơ', path: '/profile' },
    { icon: Heart, label: 'Yêu thích', path: '/favorites' },
    { icon: Clock, label: 'Xem sau', path: '/watch-later' },
    { icon: History, label: 'Lịch sử', path: '/history' },
    { icon: CreditCard, label: 'Gói đăng ký', path: '/pricing' },
    { icon: Settings, label: 'Cài đặt', path: '/settings' },
  ];

  // Add admin menu item if user is admin
  if (isAdmin) {
    menuItems.unshift({
      icon: Shield,
      label: 'Quản trị',
      path: '/admin/dashboard',
    });
  }

  const handleLogout = async () => {
    setIsOpen(false);
    await logout();
  };

  return (
    <div ref={menuRef} className="relative">
      {/* User Avatar Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-2 hover:bg-dark-lighter rounded-lg transition-colors relative"
      >
        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center relative">
          <span className="text-white font-semibold text-sm">
            {user?.fullName?.charAt(0).toUpperCase() || user?.name?.charAt(0).toUpperCase() || 'U'}
          </span>
          {/* Badge gói cước */}
          {user?.subscriptionStatus === 'premium' && (
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-500 rounded-full flex items-center justify-center">
              <span className="text-xs">👑</span>
            </div>
          )}
          {user?.subscriptionStatus === 'basic' && (
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-xs">⭐</span>
            </div>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-white transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-64 bg-dark-lighter rounded-lg shadow-2xl border border-dark overflow-hidden z-50 animate-scale-up">
          {/* User Info */}
          <div className="p-4 border-b border-dark">
            <p className="text-white font-semibold">{user?.fullName || user?.name}</p>
            <p className="text-sm text-gray-netflix-light">{user?.email}</p>
            {/* Hiển thị gói cước */}
            {user?.subscriptionStatus === 'premium' && (
              <span className="inline-flex items-center gap-1 mt-2 px-2 py-1 bg-yellow-500/20 text-yellow-500 text-xs rounded-full font-semibold">
                <span>👑</span> Premium
              </span>
            )}
            {user?.subscriptionStatus === 'basic' && (
              <span className="inline-flex items-center gap-1 mt-2 px-2 py-1 bg-blue-500/20 text-blue-500 text-xs rounded-full font-semibold">
                <span>⭐</span> Basic
              </span>
            )}
            {user?.subscriptionStatus === 'free' && (
              <span className="inline-flex items-center gap-1 mt-2 px-2 py-1 bg-gray-500/20 text-gray-400 text-xs rounded-full">
                🆓 Free
              </span>
            )}
          </div>

          {/* Menu Items */}
          <div className="py-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-gray-netflix-light hover:bg-dark hover:text-white transition-colors"
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Logout */}
          <div className="border-t border-dark">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 w-full text-red-500 hover:bg-dark transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserMenu;