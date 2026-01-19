import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Film, Menu, X } from 'lucide-react';
import Navbar from './Navbar';
import SearchBar from './SearchBar';
import UserMenu from './UserMenu';
import NotificationBell from '../../common/NotificationBell/NotificationBell';
import config from '../../../config';
import { useAuth } from '../../../hooks/useAuth';

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  // Handle scroll
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (mobileMenuOpen && !e.target.closest('.mobile-menu')) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [mobileMenuOpen]);

  // Prevent scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [mobileMenuOpen]);

  return (
    <header
      className={`
        fixed top-0 left-0 right-0 z-50
        transition-all duration-300
        ${scrolled ? 'bg-dark/95 backdrop-blur-md shadow-lg' : 'bg-gradient-to-b from-black/80 to-transparent'}
      `}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-4 h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-primary p-2 rounded-lg group-hover:bg-primary-light transition-colors">
              <Film className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white hidden sm:block">
              {config.app.name}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex flex-1 justify-center">
            <Navbar />
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-3 min-w-[220px] justify-end">
            {/* Search Bar */}
            <SearchBar />

            {/* Notification Bell */}
            {isAuthenticated && <NotificationBell />}

            {/* User Menu / Auth Buttons */}
            {isAuthenticated ? (
              <UserMenu />
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-white hover:text-primary transition-colors font-medium"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-primary hover:bg-primary-light text-white rounded-md transition-colors font-medium"
                >
                  Đăng ký
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setMobileMenuOpen(!mobileMenuOpen);
              }}
              className="md:hidden text-white hover:text-primary transition-colors mobile-menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-dark border-t border-dark-lighter mobile-menu">
          <div className="container mx-auto px-4 py-4">
            <Navbar mobile onItemClick={() => setMobileMenuOpen(false)} />

            {/* Mobile Auth Buttons */}
            {!isAuthenticated && (
              <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-dark-lighter">
                <Link
                  to="/login"
                  className="px-4 py-2 text-center text-white hover:bg-dark-lighter rounded-md transition-colors font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-center bg-primary hover:bg-primary-light text-white rounded-md transition-colors font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;