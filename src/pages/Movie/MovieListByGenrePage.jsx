import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useParams, useNavigate } from 'react-router-dom';
import MovieList from '../../components/movie/MovieList/MovieList';
import Pagination from '../../components/common/Pagination/Pagination';
import CompactMovieFilter from '../../components/common/MovieFilter/CompactMovieFilter';
import tmdbApi from '../../api/tmdbApi';

const MovieListByGenrePage = () => {
  const { genreId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // Detect if viewing movies or TV shows from pathname
  const isTV = window.location.pathname.includes('/tv-shows/');
  const defaultMovieType = isTV ? 'tv' : 'movie';
  
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [genres, setGenres] = useState([]);
  const [genreName, setGenreName] = useState('');
  const [totalResults, setTotalResults] = useState(0);
  
  // Filters state
  const [filters, setFilters] = useState({
    country: searchParams.get('country') || '',
    genre: genreId || searchParams.get('genre') || '',
    year: searchParams.get('year') || '',
    ratingMin: searchParams.get('ratingMin') || '',
    ratingMax: searchParams.get('ratingMax') || '',
    sort: searchParams.get('sort') || 'popularity.desc',
    movieType: searchParams.get('movieType') || defaultMovieType,
    page: parseInt(searchParams.get('page')) || 1,
  });
  
  const [totalPages, setTotalPages] = useState(1);
  const firstRenderRef = useRef(true);

  // Force movieType to match current page type
  useEffect(() => {
    if (firstRenderRef.current && filters.movieType !== defaultMovieType) {
      setFilters(prev => ({
        ...prev,
        movieType: defaultMovieType,
      }));
      firstRenderRef.current = false;
    }
  }, [filters.movieType, defaultMovieType]);

  // Fetch genres
  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const response = await tmdbApi.getMovieGenres();
        const allGenres = response.genres || [];
        setGenres(allGenres);
        
        // Priority: filters.genre (from filter) > genreId (from URL)
        const currentGenreIds = filters.genre || genreId;
        if (currentGenreIds) {
          const genreIdArray = currentGenreIds.toString().split(',').filter(Boolean);
          
          if (genreIdArray.length > 1) {
            // Multiple genres
            const genreNames = genreIdArray
              .map(id => allGenres.find(g => g.id.toString() === id)?.name)
              .filter(Boolean);
            setGenreName(genreNames.length > 0 ? genreNames.join(', ') : 'Thể loại');
          } else if (genreIdArray.length === 1) {
            // Single genre
            const genre = allGenres.find(g => g.id.toString() === genreIdArray[0]);
            setGenreName(genre?.name || 'Thể loại');
          }
        } else {
          // No genre selected = show all
          setGenreName('Tất cả');
        }
      } catch (error) {
        console.error('Error fetching genres:', error);
      }
    };
    fetchGenres();
  }, [genreId, filters.genre]);

  // Reset page and update genre when URL genreId changes
  useEffect(() => {
    if (genreId && genreId !== filters.genre) {
      setFilters(prev => ({
        ...prev,
        genre: genreId,
        movieType: defaultMovieType,
        page: 1,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [genreId, isTV]);

  // Fetch movies
  const fetchMovies = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: filters.page,
        sort_by: filters.sort,
        with_genres: filters.genre,
      };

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

      const response = await tmdbApi.discoverMovies(params);
      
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
  }, [filters]);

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
    // If movieType changed, navigate to corresponding page (tv or movies)
    if (newFilters.movieType && newFilters.movieType !== filters.movieType) {
      const basePath = newFilters.movieType === 'tv' ? '/tv-shows/genre' : '/movies/genre';
      navigate(`${basePath}/${genreId}`);
    }
    setFilters(newFilters);
  };

  const handlePageChange = (page) => {
    setFilters(prev => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Baseline = state when landing from mega menu (or default page type)
  const baselineFilters = {
    country: '',
    genre: genreId || '',
    year: '',
    ratingMin: '',
    ratingMax: '',
    movieType: defaultMovieType,
  };

  // Show 'Duyệt Tìm Phim' only when user has changed any filter from baseline
  const hasCustomFilters = Object.keys(baselineFilters).some(
    key => (filters[key] || '') !== (baselineFilters[key] || '')
  );

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white mb-2">
          {hasCustomFilters 
            ? 'Duyệt Tìm Phim'
            : `${filters.movieType === 'tv' ? 'Phim bộ' : 'Phim lẻ'} - ${genreName}`
          }
        </h1>
        <p className="text-gray-netflix-light text-lg">
          {!loading && totalResults > 0 && (
            <>
              Tìm thấy <span className="text-yellow-500 font-semibold">{totalResults.toLocaleString()}</span> phim
              {(filters.country || filters.year || filters.ratingMin || filters.movieType) && (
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
        emptyMessage="Không tìm thấy phim nào"
      />

      {/* Pagination */}
      {!loading && movies.length > 0 && (
        <div className="mt-8">
          <Pagination
            currentPage={filters.page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
};

export default MovieListByGenrePage;
