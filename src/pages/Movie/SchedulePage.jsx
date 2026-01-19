import { useState, useEffect, useCallback } from 'react';
import { Calendar, Film, Tv } from 'lucide-react';
import MovieList from '../../components/movie/MovieList/MovieList';
import Pagination from '../../components/common/Pagination/Pagination';
import tmdbApi from '../../api/tmdbApi';

const SchedulePage = () => {
  const [activeTab, setActiveTab] = useState('movie'); // 'movie' or 'tv'
  const [movies, setMovies] = useState([]);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [timeRange, setTimeRange] = useState('upcoming'); // 'upcoming', 'now_playing', 'today'

  const fetchMovies = useCallback(async () => {
    setLoading(true);
    try {
      let response;
      
      if (timeRange === 'upcoming') {
        response = await tmdbApi.getUpcoming(currentPage);
      } else if (timeRange === 'now_playing') {
        response = await tmdbApi.getNowPlaying(currentPage);
      } else {
        // Get movies released this week
        const today = new Date();
        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        
        response = await tmdbApi.discoverMovies({
          page: currentPage,
          'primary_release_date.gte': weekAgo.toISOString().split('T')[0],
          'primary_release_date.lte': today.toISOString().split('T')[0],
          sort_by: 'primary_release_date.desc',
        });
      }

      setMovies(response.results || []);
      setTotalPages(Math.min(response.total_pages || 1, 500));
    } catch (error) {
      console.error('Error fetching movies:', error);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, timeRange]);

  const fetchTVShows = useCallback(async () => {
    setLoading(true);
    try {
      let response;
      
      if (timeRange === 'upcoming') {
        response = await tmdbApi.getTVOnAir(currentPage);
      } else if (timeRange === 'now_playing') {
        response = await tmdbApi.getTVOnAir(currentPage);
      } else {
        response = await tmdbApi.getTVAiringToday(currentPage);
      }

      setShows(response.results || []);
      setTotalPages(Math.min(response.total_pages || 1, 500));
    } catch (error) {
      console.error('Error fetching TV shows:', error);
      setShows([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, timeRange]);

  useEffect(() => {
    if (activeTab === 'movie') {
      fetchMovies();
    } else {
      fetchTVShows();
    }
  }, [activeTab, fetchMovies, fetchTVShows]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };

  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
    setCurrentPage(1);
  };

  const currentData = activeTab === 'movie' ? movies : shows;

  const timeRangeOptions = activeTab === 'movie' 
    ? [
        { value: 'now_playing', label: 'Đang chiếu' },
        { value: 'upcoming', label: 'Sắp chiếu' },
        { value: 'week', label: 'Tuần này' },
      ]
    : [
        { value: 'today', label: 'Hôm nay' },
        { value: 'now_playing', label: 'Đang phát sóng' },
        { value: 'upcoming', label: 'Sắp phát sóng' },
      ];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <Calendar className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold text-white">Lịch chiếu</h1>
        </div>
        <p className="text-gray-netflix-light">
          Xem lịch chiếu và phát sóng phim mới nhất
        </p>
      </div>

      {/* Tabs and Filters */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 border-b border-dark-lighter pb-4">
        {/* Tabs */}
        <div className="flex gap-4">
          <button
            onClick={() => handleTabChange('movie')}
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
            onClick={() => handleTabChange('tv')}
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

        {/* Time Range Filter */}
        <div className="flex gap-2">
          {timeRangeOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => handleTimeRangeChange(option.value)}
              className={`px-4 py-2 rounded-md font-medium transition-colors ${
                timeRange === option.value
                  ? 'bg-primary text-white'
                  : 'bg-dark-lighter text-gray-netflix-light hover:text-white hover:bg-dark-lighter/80'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <MovieList
        movies={currentData}
        loading={loading}
        emptyMessage="Không có lịch chiếu"
      />

      {/* Pagination */}
      {!loading && currentData.length > 0 && (
        <div className="mt-8">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
};

export default SchedulePage;
