import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Clock } from 'lucide-react';
import MovieList from '../../components/movie/MovieList/MovieList';
import {
  fetchWatchLater,
  removeFromWatchLater,
  addToFavorites,
} from '../../store/thunks/movieThunks';
import {
  selectWatchLater,
  selectFavorites,
} from '../../store/slices/movieSlice';

const WatchLaterPage = () => {
  const dispatch = useDispatch();
  const watchLater = useSelector(selectWatchLater);
  const favorites = useSelector(selectFavorites);

  useEffect(() => {
    dispatch(fetchWatchLater());
  }, [dispatch]);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Clock className="w-8 h-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold text-white">Xem sau</h1>
          <p className="text-gray-netflix mt-1">
            {watchLater.data.length} phim
          </p>
        </div>
      </div>

      {/* Movie List */}
      <MovieList
        movies={watchLater.data}
        loading={watchLater.loading}
        onAddToFavorites={(movie) => dispatch(addToFavorites(movie))}
        onAddToWatchLater={(movie) => dispatch(removeFromWatchLater(movie.id))}
        favorites={favorites.data}
        watchLater={watchLater.data}
        emptyMessage="Bạn chưa thêm phim nào vào danh sách xem sau"
      />
    </div>
  );
};

export default WatchLaterPage;