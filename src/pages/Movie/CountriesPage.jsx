import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe } from 'lucide-react';

const CountriesPage = () => {
  const [activeTab, setActiveTab] = useState('movie'); // 'movie' or 'tv'

  // Danh sách các quốc gia phổ biến với mã ISO 3166-1
  const countries = [
    { code: 'US', name: 'Hoa Kỳ', flag: '🇺🇸' },
    { code: 'KR', name: 'Hàn Quốc', flag: '🇰🇷' },
    { code: 'JP', name: 'Nhật Bản', flag: '🇯🇵' },
    { code: 'CN', name: 'Trung Quốc', flag: '🇨🇳' },
    { code: 'HK', name: 'Hồng Kông', flag: '🇭🇰' },
    { code: 'TH', name: 'Thái Lan', flag: '🇹🇭' },
    { code: 'IN', name: 'Ấn Độ', flag: '🇮🇳' },
    { code: 'GB', name: 'Anh', flag: '🇬🇧' },
    { code: 'FR', name: 'Pháp', flag: '🇫🇷' },
    { code: 'DE', name: 'Đức', flag: '🇩🇪' },
    { code: 'IT', name: 'Ý', flag: '🇮🇹' },
    { code: 'ES', name: 'Tây Ban Nha', flag: '🇪🇸' },
    { code: 'RU', name: 'Nga', flag: '🇷🇺' },
    { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
    { code: 'MX', name: 'Mexico', flag: '🇲🇽' },
    { code: 'CA', name: 'Canada', flag: '🇨🇦' },
    { code: 'AU', name: 'Úc', flag: '🇦🇺' },
    { code: 'SE', name: 'Thụy Điển', flag: '🇸🇪' },
    { code: 'NO', name: 'Na Uy', flag: '🇳🇴' },
    { code: 'DK', name: 'Đan Mạch', flag: '🇩🇰' },
    { code: 'PL', name: 'Ba Lan', flag: '🇵🇱' },
    { code: 'TR', name: 'Thổ Nhĩ Kỳ', flag: '🇹🇷' },
    { code: 'AE', name: 'UAE', flag: '🇦🇪' },
    { code: 'ID', name: 'Indonesia', flag: '🇮🇩' },
    { code: 'MY', name: 'Malaysia', flag: '🇲🇾' },
    { code: 'SG', name: 'Singapore', flag: '🇸🇬' },
    { code: 'PH', name: 'Philippines', flag: '🇵🇭' },
    { code: 'VN', name: 'Việt Nam', flag: '🇻🇳' },
  ];

  const getBasePath = () => activeTab === 'movie' ? '/movies/country' : '/tv-shows/country';

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-4">Quốc gia</h1>
        <p className="text-gray-netflix-light">
          Khám phá phim từ các quốc gia trên thế giới
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-8 border-b border-dark-lighter">
        <button
          onClick={() => setActiveTab('movie')}
          className={`flex items-center gap-2 px-6 py-3 font-medium transition-colors relative ${
            activeTab === 'movie'
              ? 'text-primary'
              : 'text-gray-netflix-light hover:text-white'
          }`}
        >
          <Globe className="w-5 h-5" />
          <span>Phim lẻ</span>
          {activeTab === 'movie' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('tv')}
          className={`flex items-center gap-2 px-6 py-3 font-medium transition-colors relative ${
            activeTab === 'tv'
              ? 'text-primary'
              : 'text-gray-netflix-light hover:text-white'
          }`}
        >
          <Globe className="w-5 h-5" />
          <span>Phim bộ</span>
          {activeTab === 'tv' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
          )}
        </button>
      </div>

      {/* Countries Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {countries.map((country) => {
          const basePath = getBasePath();
          return (
            <Link
              key={country.code}
              to={`${basePath}/${country.code}`}
              className="group relative overflow-hidden rounded-lg bg-gradient-to-br from-dark-lighter to-dark hover:from-primary/20 hover:to-primary/5 p-6 transition-all duration-300 hover:scale-105 border border-dark-lighter hover:border-primary/50"
            >
              <div className="flex flex-col items-center justify-center h-full">
                <div className="text-5xl mb-3 transform group-hover:scale-110 transition-transform">
                  {country.flag}
                </div>
                <h3 className="text-lg font-semibold text-white text-center group-hover:text-primary transition-colors">
                  {country.name}
                </h3>
              </div>

              {/* Hover Effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/10 to-primary/0 transform translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CountriesPage;
