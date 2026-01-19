import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Filter } from 'lucide-react';
import MovieList from '../../components/movie/MovieList/MovieList';
import Pagination from '../../components/common/Pagination/Pagination';
import movieApi from '../../api/movieApi';
import { useDispatch, useSelector } from 'react-redux';
import { 
  selectFavorites, 
  selectWatchLater,
  selectGenres 
} from '../../store/slices/movieSlice';
import { 
  addToFavorites, 
  addToWatchLater,
  fetchGenres 
} from '../../store/thunks/movieThunks';

const GenrePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState('popularity.desc');

  const favorites = useSelector(selectFavorites);
  const watchLater = useSelector(selectWatchLater);
  const genres = useSelector(selectGenres);

  const currentGenre = genres.data.find((g) => g.id === parseInt(id));

  useEffect(() => {
    if (genres.data.length === 0) {
      dispatch(fetchGenres());
    }
  }, [dispatch, genres.data.length]);

  useEffect(() => {
    fetchMoviesByGenre();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, sortBy, currentPage]);

  const fetchMoviesByGenre = async () => {
    setLoading(true);
    try {
      const response = await movieApi.getMoviesByGenre(id, currentPage, sortBy);
      setMovies(response.results);
      setTotalPages(response.total_pages);
    } catch (error) {
      console.error('Error fetching movies by genre:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSortChange = (newSort) => {
    setSortBy(newSort);
    setCurrentPage(1);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">
            {currentGenre?.name || 'Thể loại'}
          </h1>
          <p className="text-gray-netflix mt-1">
            Khám phá các bộ phim thuộc thể loại này
          </p>
        </div>

        {/* Sort Options */}
        <div className="flex items-center gap-3">
          <Filter className="w-5 h-5 text-gray-netflix" />
          <select
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value)}
            className="px-4 py-2 bg-dark-lighter text-white rounded-md border-2 border-transparent focus:border-primary focus:outline-none"
          >
            <option value="popularity.desc">Phổ biến nhất</option>
            <option value="vote_average.desc">Đánh giá cao nhất</option>
            <option value="release_date.desc">Mới nhất</option>
            <option value="title.asc">A-Z</option>
          </select>
        </div>
      </div>

      {/* All Genres */}
      <div className="flex flex-wrap gap-2 mb-8">
        {genres.data.map((genre) => (
          <button
            key={genre.id}
            onClick={() => navigate(`/genre/${genre.id}`)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              parseInt(id) === genre.id
                ? 'bg-primary text-white'
                : 'bg-dark-lighter text-gray-netflix-light hover:bg-dark hover:text-white'
            }`}
          >
            {genre.name}
          </button>
        ))}
      </div>

      {/* Movie List */}
      <MovieList
        movies={movies}
        loading={loading}
        onAddToFavorites={(movie) => dispatch(addToFavorites(movie))}
        onAddToWatchLater={(movie) => dispatch(addToWatchLater(movie))}
        favorites={favorites.data}
        watchLater={watchLater.data}
      />

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="mt-12">
          <Pagination
            currentPage={currentPage}
            totalPages={Math.min(totalPages, 500)}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
};

export default GenrePage;