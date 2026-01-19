import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Film, Tv } from 'lucide-react';
import Loading from '../../components/common/Loading/Loading';
import tmdbApi from '../../api/tmdbApi';

const GenresPage = () => {
  const [movieGenres, setMovieGenres] = useState([]);
  const [tvGenres, setTVGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('movie'); // 'movie' or 'tv'

  useEffect(() => {
    fetchGenres();
  }, []);

  const fetchGenres = async () => {
    setLoading(true);
    try {
      const [movieResponse, tvResponse] = await Promise.all([
        tmdbApi.getMovieGenres(),
        tmdbApi.getTVGenres(),
      ]);

      setMovieGenres(movieResponse.genres || []);
      setTVGenres(tvResponse.genres || []);
    } catch (error) {
      console.error('Error fetching genres:', error);
    } finally {
      setLoading(false);
    }
  };

  const currentGenres = activeTab === 'movie' ? movieGenres : tvGenres;
  const basePath = activeTab === 'movie' ? '/movies/genre' : '/tv-shows/genre';

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-4">Thể loại</h1>
        <p className="text-gray-netflix-light">
          Khám phá phim theo thể loại yêu thích của bạn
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
          <Film className="w-5 h-5" />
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
          <Tv className="w-5 h-5" />
          <span>Phim bộ</span>
          {activeTab === 'tv' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
          )}
        </button>
      </div>

      {/* Genres Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {currentGenres.map((genre) => (
          <Link
            key={genre.id}
            to={`${basePath}/${genre.id}`}
            className="group relative overflow-hidden rounded-lg bg-gradient-to-br from-dark-lighter to-dark hover:from-primary/20 hover:to-primary/5 p-6 transition-all duration-300 hover:scale-105 border border-dark-lighter hover:border-primary/50"
          >
            <div className="flex flex-col items-center justify-center h-full">
              <div className="text-4xl mb-3 transform group-hover:scale-110 transition-transform">
                🎬
              </div>
              <h3 className="text-lg font-semibold text-white text-center group-hover:text-primary transition-colors">
                {genre.name}
              </h3>
            </div>

            {/* Hover Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/10 to-primary/0 transform translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
          </Link>
        ))}
      </div>
    </div>
  );
};

export default GenresPage;
