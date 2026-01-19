import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Calendar } from 'lucide-react';
import MovieList from '../../components/movie/MovieList/MovieList';
import Pagination from '../../components/common/Pagination/Pagination';
import Loading from '../../components/common/Loading/Loading';
import tmdbApi from '../../api/tmdbApi';
import { useDispatch, useSelector } from 'react-redux';
import { addToFavorites, removeFromFavorites, addToWatchLater } from '../../store/thunks/movieThunks';
import { selectFavorites, selectWatchLater } from '../../store/slices/movieSlice';

const UpcomingPage = () => {
  const dispatch = useDispatch();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  const favorites = useSelector(selectFavorites);
  const watchLater = useSelector(selectWatchLater);

  useEffect(() => {
    const fetchUpcomingMovies = async () => {
      setLoading(true);
      try {
        const response = await tmdbApi.getUpcoming(currentPage);
        setMovies(response.results || []);
        setTotalPages(Math.min(response.total_pages || 1, 500));
        setTotalResults(response.total_results || 0);
      } catch (error) {
        console.error('Error fetching upcoming movies:', error);
        setMovies([]);
      } finally {
        setLoading(false);
      }
    };

    fetchUpcomingMovies();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  const handleAddToFavorites = (movie) => {
    const isFavorite = favorites.data.some(fav => fav.id === movie.id || fav.tmdbId === movie.id);
    if (isFavorite) {
      dispatch(removeFromFavorites(movie.id));
    } else {
      dispatch(addToFavorites(movie));
    }
  };

  const handleAddToWatchLater = (movie) => {
    dispatch(addToWatchLater(movie));
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  return (
    <div className="min-h-screen bg-dark-main pt-20">
      <Helmet>
        <title>Phim Sắp Chiếu - VaPhim</title>
        <meta name="description" content="Cập nhật danh sách phim sắp chiếu tại rạp. Đặt lịch xem trước cho những bộ phim bom tấn sắp ra mắt." />
      </Helmet>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-primary rounded-lg">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Phim Sắp Chiếu</h1>
              <p className="text-gray-netflix mt-1">
                Khám phá {totalResults.toLocaleString()} phim sắp được ra mắt
              </p>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <Loading />
          </div>
        )}

        {/* Movie List */}
        {!loading && (
          <>
            <MovieList
              movies={movies}
              loading={loading}
              onAddToFavorites={handleAddToFavorites}
              onAddToWatchLater={handleAddToWatchLater}
              favorites={favorites.data}
              watchLater={watchLater.data}
              emptyMessage="Không tìm thấy phim sắp chiếu"
            />

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default UpcomingPage;
