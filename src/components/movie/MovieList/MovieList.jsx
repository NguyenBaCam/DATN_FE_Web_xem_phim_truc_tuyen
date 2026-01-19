import MovieCard from '../MovieCard/MovieCard';
import { MovieListSkeleton } from '../../common/Loading/Loading';

const MovieList = ({
  movies = [],
  loading = false,
  error = null,
  onAddToFavorites,
  onAddToWatchLater,
  favorites = [],
  watchLater = [],
  emptyMessage = 'Không tìm thấy phim nào',
  columns = {
    xs: 2,
    sm: 3,
    md: 4,
    lg: 5,
    xl: 5,
  },
}) => {
  // Check if movie is in favorites
  const isFavorite = (movieId) => {
    return favorites.some((fav) => fav.id === movieId || fav.tmdbId === movieId);
  };

  // Check if movie is in watch later
  const isInWatchLater = (movieId) => {
    return watchLater.some((movie) => movie.id === movieId || movie.tmdbId === movieId);
  };

  // Generate grid columns class
  const getGridColumns = () => {
    return `
      grid-cols-${columns.xs}
      sm:grid-cols-${columns.sm}
      md:grid-cols-${columns.md}
      lg:grid-cols-${columns.lg}
      xl:grid-cols-${columns.xl}
    `;
  };

  // Loading state
  if (loading) {
    return <MovieListSkeleton count={12} />;
  }

  // Error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="text-center space-y-4">
          <div className="text-6xl">😔</div>
          <h3 className="text-xl font-semibold text-white">Đã có lỗi xảy ra</h3>
          <p className="text-gray-netflix">{error}</p>
        </div>
      </div>
    );
  }

  // Empty state
  if (!movies || movies.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="text-center space-y-4">
          <div className="text-6xl">🎬</div>
          <h3 className="text-xl font-semibold text-white">{emptyMessage}</h3>
          <p className="text-gray-netflix">Hãy thử tìm kiếm với từ khóa khác</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`grid ${getGridColumns()} gap-4 sm:gap-6`}>
      {movies.map((movie) => (
        <MovieCard
          key={movie.id}
          movie={movie}
          onAddToFavorites={onAddToFavorites}
          onAddToWatchLater={onAddToWatchLater}
          isFavorite={isFavorite(movie.id)}
          isInWatchLater={isInWatchLater(movie.id)}
        />
      ))}
    </div>
  );
};

export default MovieList;