import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import tmdbApi from '../../../api/tmdbApi';

const GenreMegaMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [movieGenres, setMovieGenres] = useState([]);
  const [tvGenres, setTVGenres] = useState([]);
  const [activeTab, setActiveTab] = useState('movie');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && movieGenres.length === 0) {
      fetchGenres();
    }
  }, [isOpen, movieGenres.length]);

  const fetchGenres = async () => {
    setLoading(true);
    try {
      const [movieRes, tvRes] = await Promise.all([
        tmdbApi.getMovieGenres(),
        tmdbApi.getTVGenres(),
      ]);
      setMovieGenres(movieRes.genres || []);
      setTVGenres(tvRes.genres || []);
    } catch (error) {
      console.error('Error fetching genres:', error);
    } finally {
      setLoading(false);
    }
  };

  const genres = activeTab === 'movie' ? movieGenres : tvGenres;
  const basePath = activeTab === 'movie' ? '/movies/genre' : '/tv-shows/genre';

  return (
    <div className="relative group">
      <button
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        className="flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors text-gray-netflix-light hover:text-white hover:bg-dark-lighter"
      >
        <span>Thể loại</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Mega Menu */}
      {isOpen && (
        <div
          className="absolute left-0 top-full mt-0 bg-dark-lighter border border-gray-700 rounded-lg shadow-2xl z-50 min-w-[600px]"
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

          {/* Genres Grid */}
          <div className="p-4">
            {loading ? (
              <div className="text-center py-8 text-gray-netflix-light">Đang tải...</div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {genres.map((genre) => (
                  <Link
                    key={genre.id}
                    to={`${basePath}/${genre.id}?movieType=${activeTab === 'tv' ? 'tv' : 'movie'}`}
                    onClick={() => setIsOpen(false)}
                    className="px-3 py-2 text-sm text-gray-netflix-light hover:text-white hover:bg-dark rounded transition-colors text-center"
                  >
                    {genre.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GenreMegaMenu;
