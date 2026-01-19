import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import MovieList from '../../components/movie/MovieList/MovieList';
import Pagination from '../../components/common/Pagination/Pagination';
import CompactMovieFilter from '../../components/common/MovieFilter/CompactMovieFilter';
import tmdbApi from '../../api/tmdbApi';
import movieApi from '../../api/movieApi';
import { useDispatch, useSelector } from 'react-redux';
import { selectFavorites, selectWatchLater } from '../../store/slices/movieSlice';
import { addToFavorites, addToWatchLater } from '../../store/thunks/movieThunks';

const MovieListPage = ({ type = 'popular' }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [genres, setGenres] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  
  // Filters state
  const [filters, setFilters] = useState({
    country: searchParams.get('country') || '',
    genre: searchParams.get('genre') || '',
    year: searchParams.get('year') || '',
    ratingMin: searchParams.get('ratingMin') || '',
    ratingMax: searchParams.get('ratingMax') || '',
    sort: searchParams.get('sort') || 'popularity.desc',
    movieType: searchParams.get('movieType') || 'movie',
    page: parseInt(searchParams.get('page')) || 1,
  });

  const [totalPages, setTotalPages] = useState(1);

  const favorites = useSelector(selectFavorites);
  const watchLater = useSelector(selectWatchLater);

  const titles = {
    popular: 'Phim phổ biến',
    trending: 'Xu hướng',
    'top-rated': 'Đánh giá cao',
    latest: 'Phim mới',
  };

  // Fetch genres
  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const response = await tmdbApi.getMovieGenres();
        setGenres(response.genres || []);
      } catch (error) {
        console.error('Error fetching genres:', error);
      }
    };
    fetchGenres();
  }, []);

  // Fetch movies with filters
  const fetchMovies = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: filters.page,
        sort_by: filters.sort,
      };

      if (filters.genre) {
        params.with_genres = filters.genre;
      }

      if (filters.year) {
        params.primary_release_year = filters.year;
      }

      if (filters.country) {
        params.with_origin_country = filters.country;
      }

      if (filters.ratingMin) {
        params['vote_average.gte'] = filters.ratingMin;
      }

      if (filters.ratingMax) {
        params['vote_average.lte'] = filters.ratingMax;
      }

      if (filters.ratingMin || filters.ratingMax) {
        params['vote_count.gte'] = 100;
      }

      let response;
      
      // Use discover API if filters applied, otherwise use type-specific endpoints
      if (Object.values(filters).some(v => v && v !== 'popularity.desc')) {
        response = await tmdbApi.discoverMovies(params);
      } else {
        switch (type) {
          case 'trending':
            response = await movieApi.getTrending('week', filters.page);
            break;
          case 'top-rated':
            response = await movieApi.getTopRated(filters.page);
            break;
          case 'latest':
            response = await movieApi.getUpcoming(filters.page);
            break;
          default:
            response = await movieApi.getPopular(filters.page);
        }
      }
      
      setMovies(response.results || []);
      setTotalPages(Math.min(response.total_pages || 1, 500));
      setTotalResults(response.total_results || 0);
    } catch (error) {
      console.error('Error fetching movies:', error);
      setMovies([]);
      setTotalResults(0);
    } finally {
      setLoading(false);
    }
  }, [type, filters]);

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  // Update URL params when filters change
  useEffect(() => {
    const params = {};
    Object.keys(filters).forEach(key => {
      if (filters[key]) {
        params[key] = filters[key];
      }
    });
    setSearchParams(params);
  }, [filters, setSearchParams]);

  const handleFilterChange = (newFilters) => {
    // If movieType changed, navigate to corresponding page
    if (newFilters.movieType && newFilters.movieType !== filters.movieType) {
      if (newFilters.movieType === 'tv') {
        navigate('/tv-shows');
      } else if (newFilters.movieType === 'movie') {
        navigate('/movies');
      }
    }
    setFilters(newFilters);
  };

  const handlePageChange = (page) => {
    setFilters(prev => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Baseline = initial defaults for listing pages
  const baselineFilters = {
    country: '',
    genre: '',
    year: '',
    ratingMin: '',
    ratingMax: '',
    sort: 'popularity.desc',
    movieType: 'movie',
  };

  const hasCustomFilters = Object.keys(baselineFilters).some(
    key => (filters[key] || '') !== (baselineFilters[key] || '')
  );

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white mb-2">
          {hasCustomFilters ? 'Duyệt Tìm Phim' : (titles[type] || 'Phim')}
        </h1>
        <p className="text-gray-netflix-light text-lg">
          {!loading && totalResults > 0 && (
            <>
              Tìm thấy <span className="text-yellow-500 font-semibold">{totalResults.toLocaleString()}</span> phim
              {(filters.country || filters.genre || filters.year || filters.ratingMin || filters.movieType) && (
                <span className="ml-1">phù hợp với bộ lọc</span>
              )}
            </>
          )}
        </p>
      </div>

      {/* Compact Filter */}
      <CompactMovieFilter
        filters={filters}
        onFilterApply={handleFilterChange}
        genres={genres}
        showCountry={true}
        showGenre={true}
        showYear={true}
        showRating={true}
        showSort={true}
        showMovieType={true}
      />

      {/* Movie List */}
      <MovieList
        movies={movies}
        loading={loading}
        onAddToFavorites={(movie) => dispatch(addToFavorites(movie))}
        onAddToWatchLater={(movie) => dispatch(addToWatchLater(movie))}
        favorites={favorites.data}
        watchLater={watchLater.data}
        emptyMessage="Không tìm thấy phim nào"
      />

      {/* Pagination */}
      {!loading && movies.length > 0 && (
        <div className="mt-8">
          <Pagination
            currentPage={filters.page}
            totalPages={Math.min(totalPages, 500)}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
};

export default MovieListPage;