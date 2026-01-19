import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useParams, useNavigate } from 'react-router-dom';
import MovieList from '../../components/movie/MovieList/MovieList';
import Pagination from '../../components/common/Pagination/Pagination';
import CompactMovieFilter from '../../components/common/MovieFilter/CompactMovieFilter';
import tmdbApi from '../../api/tmdbApi';

const MovieListByCountryPage = () => {
  const { countryCode } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // Detect if viewing movies or TV shows from pathname
  const isTV = window.location.pathname.includes('/tv-shows/');
  const defaultMovieType = isTV ? 'tv' : 'movie';
  
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [genres, setGenres] = useState([]);
  const [countryName, setCountryName] = useState('');
  const [totalResults, setTotalResults] = useState(0);

  const countryNames = {
    US: 'Mỹ', GB: 'Anh', KR: 'Hàn Quốc', JP: 'Nhật Bản', CN: 'Trung Quốc',
    FR: 'Pháp', DE: 'Đức', IT: 'Ý', ES: 'Tây Ban Nha', IN: 'Ấn Độ',
    TH: 'Thái Lan', HK: 'Hồng Kông', VN: 'Việt Nam', AU: 'Úc', CA: 'Canada',
  };
  
  // Filters state
  const [filters, setFilters] = useState({
    country: countryCode || searchParams.get('country') || '',
    genre: searchParams.get('genre') || '',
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
        setGenres(response.genres || []);
      } catch (error) {
        console.error('Error fetching genres:', error);
      }
    };
    fetchGenres();
  }, []);

  useEffect(() => {
    // Priority: filters.country (from filter) > countryCode (from URL)
    const currentCountryCode = filters.country || countryCode;
    
    if (currentCountryCode) {
      const country = countryNames[currentCountryCode];
      setCountryName(country || currentCountryCode);
    } else {
      // No country selected = show all
      setCountryName('Tất cả');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countryCode, filters.country]);

  // Reset page and update country when URL countryCode changes
  useEffect(() => {
    if (countryCode && countryCode !== filters.country) {
      setFilters(prev => ({
        ...prev,
        country: countryCode,
        movieType: defaultMovieType,
        page: 1,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countryCode, isTV]);

  // Fetch movies
  const fetchMovies = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: filters.page,
        sort_by: filters.sort,
        with_origin_country: filters.country,
      };

      if (filters.genre) {
        params.with_genres = filters.genre;
      }

      if (filters.year) {
        params.primary_release_year = filters.year;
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
      const basePath = newFilters.movieType === 'tv' ? '/tv-shows/country' : '/movies/country';
      navigate(`${basePath}/${countryCode}`);
    }
    setFilters(newFilters);
  };

  const handlePageChange = (page) => {
    setFilters(prev => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Baseline = state when landing from mega menu (or default page type)
  const baselineFilters = {
    country: countryCode || '',
    genre: '',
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
            : `${filters.movieType === 'tv' ? 'Phim bộ' : 'Phim lẻ'} - ${countryName}`
          }
        </h1>
        <p className="text-gray-netflix-light text-lg">
          {!loading && totalResults > 0 && (
            <>
              Tìm thấy <span className="text-yellow-500 font-semibold">{totalResults.toLocaleString()}</span> phim
              {(filters.genre || filters.year || filters.ratingMin || filters.movieType) && (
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

export default MovieListByCountryPage;
