import { Link } from 'react-router-dom';
import { Film, Tv, TrendingUp, Calendar } from 'lucide-react';
import GenreMegaMenu from './GenreMegaMenu';
import CountryMegaMenu from './CountryMegaMenu';

const Navbar = ({ mobile = false, onItemClick }) => {
  const navItems = [
    { path: '/movies', label: 'Phim lẻ', icon: Film },
    { path: '/tv-shows', label: 'Phim bộ', icon: Tv },
    { path: '/trending', label: 'Xu hướng', icon: TrendingUp },
    { path: '/schedule', label: 'Lịch chiếu', icon: Calendar },
  ];

  const linkClass = 'flex items-center gap-2 px-3 py-2 rounded-md font-medium transition-colors text-gray-netflix-light hover:text-white hover:bg-dark-lighter';

  if (mobile) {
    return (
      <nav className="flex flex-col space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`${linkClass} flex items-center gap-3 px-4 py-3`}
              onClick={onItemClick}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="flex items-center gap-2 justify-center">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.path}
            to={item.path}
            className={linkClass}
            onClick={onItemClick}
          >
            <Icon className="w-5 h-5" />
            <span>{item.label}</span>
          </Link>
        );
      })}
      
      {/* Mega Menus */}
      <GenreMegaMenu />
      <CountryMegaMenu />
    </nav>
  );
};

export default Navbar;