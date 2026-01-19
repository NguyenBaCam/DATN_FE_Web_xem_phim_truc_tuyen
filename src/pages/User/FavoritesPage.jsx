import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Heart } from 'lucide-react';
import MovieList from '../../components/movie/MovieList/MovieList';
import {
  fetchFavorites,
  removeFromFavorites,
  addToWatchLater,
} from '../../store/thunks/movieThunks';
import {
  selectFavorites,
  selectWatchLater,
} from '../../store/slices/movieSlice';

const FavoritesPage = () => {
  const dispatch = useDispatch();
  const favorites = useSelector(selectFavorites);
  const watchLater = useSelector(selectWatchLater);

  useEffect(() => {
    dispatch(fetchFavorites());
  }, [dispatch]);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Heart className="w-8 h-8 text-primary fill-current" />
        <div>
          <h1 className="text-3xl font-bold text-white">Phim yêu thích</h1>
          <p className="text-gray-netflix mt-1">
            {favorites.data.length} phim
          </p>
        </div>
      </div>

      {/* Movie List */}
      <MovieList
        movies={favorites.data}
        loading={favorites.loading}
        onAddToFavorites={(movie) => dispatch(removeFromFavorites(movie.id))}
        onAddToWatchLater={(movie) => dispatch(addToWatchLater(movie))}
        favorites={favorites.data}
        watchLater={watchLater.data}
        emptyMessage="Bạn chưa thêm phim nào vào danh sách yêu thích"
      />
    </div>
  );
};

export default FavoritesPage;