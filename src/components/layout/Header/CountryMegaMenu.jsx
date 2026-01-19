import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

const CountryMegaMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('movie');

  // Danh sách các quốc gia phổ biến
  const countries = useMemo(() => [
    { code: 'US', name: 'Mỹ' },
    { code: 'GB', name: 'Anh' },
    { code: 'KR', name: 'Hàn Quốc' },
    { code: 'JP', name: 'Nhật Bản' },
    { code: 'CN', name: 'Trung Quốc' },
    { code: 'FR', name: 'Pháp' },
    { code: 'DE', name: 'Đức' },
    { code: 'IT', name: 'Ý' },
    { code: 'ES', name: 'Tây Ban Nha' },
    { code: 'IN', name: 'Ấn Độ' },
    { code: 'TH', name: 'Thái Lan' },
    { code: 'HK', name: 'Hồng Kông' },
    { code: 'VN', name: 'Việt Nam' },
    { code: 'AU', name: 'Úc' },
    { code: 'CA', name: 'Canada' },
    { code: 'BR', name: 'Brazil' },
    { code: 'MX', name: 'Mexico' },
    { code: 'RU', name: 'Nga' },
  ], []);

  const basePath = activeTab === 'movie' ? '/movies/country' : '/tv-shows/country';

  return (
    <div className="relative group">
      <button
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        className="flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors text-gray-netflix-light hover:text-white hover:bg-dark-lighter"
      >
        <span>Quốc gia</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Mega Menu */}
      {isOpen && (
        <div
          className="absolute left-0 top-full mt-0 bg-dark-lighter border border-gray-700 rounded-lg shadow-2xl z-50 min-w-[500px]"
          onMouseEnter={() => setIsOpen(true)}
          onMouseLeave={() => setIsOpen(false)}
        >
          {/* Tabs */}
          <div className="flex border-b border-gray-700">
            <button
              onClick={() => setActiveTab('movie')}
              className={`flex-1 px-4 py-3 font-semibold transition-colors ${
                activeTab === 'movie'
                  ? 'text-yellow-500 border-b-2 border-yellow-500'
                  : 'text-gray-netflix-light hover:text-white'
              }`}
            >
              Phim lẻ
            </button>
            <button
              onClick={() => setActiveTab('tv')}
              className={`flex-1 px-4 py-3 font-semibold transition-colors ${
                activeTab === 'tv'
                  ? 'text-yellow-500 border-b-2 border-yellow-500'
                  : 'text-gray-netflix-light hover:text-white'
              }`}
            >
              Phim bộ
            </button>
          </div>

          {/* Countries Grid */}
          <div className="p-4">
            <div className="grid grid-cols-3 gap-2">
              {countries.map((country) => (
                <Link
                  key={country.code}
                  to={`${basePath}/${country.code}?movieType=${activeTab === 'tv' ? 'tv' : 'movie'}`}
                  onClick={() => setIsOpen(false)}
                  className="px-3 py-2 text-sm text-gray-netflix-light hover:text-white hover:bg-dark rounded transition-colors text-center"
                >
                  {country.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CountryMegaMenu;
