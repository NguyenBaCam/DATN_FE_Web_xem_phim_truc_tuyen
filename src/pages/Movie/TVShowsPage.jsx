import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import MovieList from '../../components/movie/MovieList/MovieList';
import Pagination from '../../components/common/Pagination/Pagination';
import CompactMovieFilter from '../../components/common/MovieFilter/CompactMovieFilter';
import tmdbApi from '../../api/tmdbApi';
import useDocumentTitle from '../../hooks/useDocumentTitle';

const TVShowsPage = () => {
  useDocumentTitle('Phim bộ');
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [genres, setGenres] = useState([]);
  const [totalResults, setTotalResults] = useState(0); // Tổng số phim bộ đã lọc
  
  // Filters state
  const [filters, setFilters] = useState({
    country: searchParams.get('country') || '',
    genre: searchParams.get('genre') || '',
    year: searchParams.get('year') || '',
    ratingMin: searchParams.get('ratingMin') || '',
    ratingMax: searchParams.get('ratingMax') || '',
    sort: searchParams.get('sort') || 'popularity.desc',
    movieType: searchParams.get('movieType') || 'tv',
    page: parseInt(searchParams.get('page')) || 1,
  });
  
  const [totalPages, setTotalPages] = useState(1);
  const firstRenderRef = useRef(true);

  // Ensure movieType is always 'tv' on this page
  useEffect(() => {
    if (firstRenderRef.current && filters.movieType !== 'tv') {
      setFilters(prev => ({
        ...prev,
        movieType: 'tv',
      }));
      firstRenderRef.current = false;
    }
  }, [filters.movieType]);

  // Fetch genres
  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const response = await tmdbApi.getTVGenres();
        setGenres(response.genres || []);
      } catch (error) {
        console.error('Error fetching genres:', error);
      }
    };
    fetchGenres();
  }, []);

  // Fetch TV shows
  const fetchShows = useCallback(async () => {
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
        params.first_air_date_year = filters.year;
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

      // Chỉ lấy phim có ít nhất 100 votes để đảm bảo rating đáng tin cậy
      if (filters.ratingMin || filters.ratingMax) {
        params['vote_count.gte'] = 100;
      }

      const response = await tmdbApi.discoverTV(params);
      
      setShows(response.results || []);
      setTotalPages(Math.min(response.total_pages || 1, 500)); // TMDB limits to 500 pages
      setTotalResults(response.total_results || 0); // Lưu tổng số phim bộ
    } catch (error) {
      console.error('Error fetching TV shows:', error);
      setShows([]);
      setTotalResults(0);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchShows();
  }, [fetchShows]);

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

  // Baseline = initial page defaults
  const baselineFilters = {
    country: '',
    genre: '',
    year: '',
    ratingMin: '',
    ratingMax: '',
    sort: 'popularity.desc',
    movieType: 'tv',
  };

  const hasCustomFilters = Object.keys(baselineFilters).some(
    key => (filters[key] || '') !== (baselineFilters[key] || '')
  );

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white mb-2">
          {hasCustomFilters ? 'Duyệt Tìm Phim' : 'Phim bộ'}
        </h1>
        <p className="text-gray-netflix-light text-lg">
          {!loading && totalResults > 0 && (
            <>
              Tìm thấy <span className="text-yellow-500 font-semibold">{totalResults.toLocaleString()}</span> phim bộ
              {(filters.country || filters.genre || filters.year || filters.ratingMin) && (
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

      {/* TV Shows List */}
      <MovieList
        movies={shows}
        loading={loading}
        emptyMessage="Không tìm thấy phim bộ nào"
      />

      {/* Pagination */}
      {!loading && shows.length > 0 && (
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

export default TVShowsPage;
