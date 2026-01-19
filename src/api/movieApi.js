import { tmdbClient, ophimClient } from './axiosClient';
import axiosClient from './axiosClient';
import { 
  mapMoviesFromAPI, 
  mapPaginationFromAPI,
  mapWatchHistoryListFromAPI,
  mapWatchHistoryToAPI
} from '../utils/dataMapper';

const movieApi = {
  // ========== TMDB API Methods ==========
  
  // Get trending movies
  getTrending: (timeWindow = 'week', page = 1) => {
    return tmdbClient.get(`/trending/movie/${timeWindow}`, {
      params: { page },
    });
  },

  // Get popular movies
  getPopular: (page = 1) => {
    return tmdbClient.get('/movie/popular', {
      params: { page },
    });
  },

  // Get top rated movies
  getTopRated: (page = 1) => {
    return tmdbClient.get('/movie/top_rated', {
      params: { page },
    });
  },

  // Get upcoming movies
  getUpcoming: (page = 1) => {
    return tmdbClient.get('/movie/upcoming', {
      params: { page },
    });
  },

  // Get now playing movies
  getNowPlaying: (page = 1) => {
    return tmdbClient.get('/movie/now_playing', {
      params: { page },
    });
  },

  // Get movie details
  getMovieDetails: (MaPhim) => {
    return tmdbClient.get(`/movie/${MaPhim}`, {
      params: {
        append_to_response: 'videos,credits,similar,recommendations,keywords,images',
      },
    });
  },

  // Get TV details (normalized append data similar to movie)
  getTVDetails: (tvId) => {
    return tmdbClient.get(`/tv/${tvId}`, {
      params: {
        append_to_response: 'videos,credits,similar,recommendations,keywords,images',
      },
    });
  },

  // Search movies
  searchMovies: (query, page = 1) => {
    return tmdbClient.get('/search/movie', {
      params: { query, page },
    });
  },

  // Search TV shows
  searchTV: (query, page = 1) => {
    return tmdbClient.get('/search/tv', {
      params: { query, page },
    });
  },

  // Get movies by genre
  getMoviesByGenre: (genreId, page = 1, sortBy = 'popularity.desc') => {
    return tmdbClient.get('/discover/movie', {
      params: {
        with_genres: genreId,
        page,
        sort_by: sortBy,
      },
    });
  },

  // Get all genres
  getGenres: () => {
    return tmdbClient.get('/genre/movie/list');
  },

  // Get countries/regions
  getCountries: () => {
    return tmdbClient.get('/configuration/countries');
  },

  // Get TV genres
  getTVGenres: () => {
    return tmdbClient.get('/genre/tv/list');
  },

  // Get popular keywords
  getPopularKeywords: () => {
    // TMDB doesn't have a direct popular keywords endpoint
    // We'll use predefined popular keywords
    return Promise.resolve({
      data: {
        keywords: [
          { id: 9715, name: 'Siêu anh hùng' },
          { id: 12377, name: 'Zombie' },
          { id: 4379, name: 'Du hành thời gian' },
          { id: 9882, name: 'Mafia' },
          { id: 9882, name: 'Thảm họa' },
          { id: 180547, name: 'Học đường' },
          { id: 9717, name: 'Điệp viên' },
          { id: 6152, name: 'Chiến tranh thế giới' },
          { id: 161176, name: 'Hậu tận thế' },
          { id: 14760, name: 'Samurai' },
        ],
      },
    });
  },

  // Get popular people (actors/directors)
  getPopularPeople: (page = 1) => {
    return tmdbClient.get('/person/popular', {
      params: { page },
    });
  },

  // Discover movies by keyword
  discoverByKeyword: (keywordId, page = 1, mediaType = 'movie') => {
    const endpoint = mediaType === 'tv' ? '/discover/tv' : '/discover/movie';
    return tmdbClient.get(endpoint, {
      params: {
        with_keywords: keywordId,
        page,
        sort_by: 'popularity.desc',
      },
    });
  },

  // Discover movies by person (actor/director)
  discoverByPerson: (personId, page = 1, mediaType = 'movie') => {
    const endpoint = mediaType === 'tv' ? '/discover/tv' : '/discover/movie';
    return tmdbClient.get(endpoint, {
      params: {
        with_people: personId,
        page,
        sort_by: 'popularity.desc',
      },
    });
  },

  // Get TV series (popular, top rated, etc.)
  getPopularTV: (page = 1) => {
    return tmdbClient.get('/tv/popular', {
      params: { page },
    });
  },

  getTopRatedTV: (page = 1) => {
    return tmdbClient.get('/tv/top_rated', {
      params: { page },
    });
  },

  // Discover TV series
  discoverTV: (filters = {}) => {
    const {
      page = 1,
      sortBy = 'popularity.desc',
      genreIds = [],
      year,
      minRating,
      maxRating,
    } = filters;

    return tmdbClient.get('/discover/tv', {
      params: {
        page,
        sort_by: sortBy,
        with_genres: genreIds.join(','),
        first_air_date_year: year,
        'vote_average.gte': minRating,
        'vote_average.lte': maxRating,
      },
    });
  },

  // Get TV series by genre
  getTVByGenre: (genreId, page = 1, sortBy = 'popularity.desc') => {
    return tmdbClient.get('/discover/tv', {
      params: {
        with_genres: genreId,
        page,
        sort_by: sortBy,
      },
    });
  },

  // Get TV series by country
  getTVByCountry: (countryCode, page = 1, sortBy = 'popularity.desc') => {
    return tmdbClient.get('/discover/tv', {
      params: {
        with_origin_country: countryCode.toUpperCase(),
        page,
        sort_by: sortBy,
        language: 'vi-VN',
      },
    });
  },

  // Get movies by country
  getMoviesByCountry: (countryCode, page = 1, filters = {}) => {
    const upperCode = countryCode.toUpperCase();
    
    const params = {
      with_origin_country: upperCode,
      page,
      sort_by: filters.sortBy || 'popularity.desc',
      language: 'vi-VN',
    };

    // Add optional filters
    if (filters.genreId) {
      params.with_genres = filters.genreId;
    }
    if (filters.year) {
      params.primary_release_year = filters.year;
    }
    if (filters.minRating) {
      params['vote_average.gte'] = filters.minRating;
    }

    console.log('🔍 TMDB Country Request:', {
      country: upperCode,
      page,
      params,
    });
    
    return tmdbClient.get('/discover/movie', { params });
  },

  // Get movie videos (trailers, teasers)
  getMovieVideos: (MaPhim) => {
    return tmdbClient.get(`/movie/${MaPhim}/videos`);
  },

  // Get movie credits (cast & crew)
  getMovieCredits: (MaPhim) => {
    return tmdbClient.get(`/movie/${MaPhim}/credits`);
  },

  // Get similar movies
  getSimilarMovies: (MaPhim, page = 1) => {
    return tmdbClient.get(`/movie/${MaPhim}/similar`, {
      params: { page },
    });
  },

  // Get movie recommendations
  getRecommendations: (MaPhim, page = 1) => {
    return tmdbClient.get(`/movie/${MaPhim}/recommendations`, {
      params: { page },
    });
  },

  // Advanced search/filter
  discoverMovies: (filters = {}) => {
    const {
      page = 1,
      sortBy = 'popularity.desc',
      genreIds = [],
      year,
      minRating,
      maxRating,
      withCast,
      withCrew,
    } = filters;

    return tmdbClient.get('/discover/movie', {
      params: {
        page,
        sort_by: sortBy,
        with_genres: genreIds.join(','),
        year,
        'vote_average.gte': minRating,
        'vote_average.lte': maxRating,
        with_cast: withCast,
        with_crew: withCrew,
      },
    });
  },

  // ========== PhimAPI Methods (thay thế OPhim) ==========
  
  // Get movie stream links from PhimAPI
  getMovieStreamLinks: (slug) => {
    // PhimAPI endpoint
    return ophimClient.get(`/phim/${slug}`);
  },

  // Get KKPhim/PhimAPI details by TMDB ID
  // type: 'movie' or 'tv'
  getPhimApiByTMDB: (type, id) => {
    return ophimClient.get(`/tmdb/${type}/${id}`);
  },

  // Search in PhimAPI
  searchOPhim: (keyword) => {
    // PhimAPI search endpoint
    return ophimClient.get('/v1/api/tim-kiem', {
      params: { keyword },
    });
  },

  // ========== Backend API Methods ==========
  
  // Save watch history
  saveWatchHistory: async (movieData) => {
    const apiData = mapWatchHistoryToAPI(movieData);
    const response = await axiosClient.post('/watch-history', apiData);
    return response;
  },

  // Get user watch history
  getWatchHistory: async (page = 1, limit = 15) => {
    const response = await axiosClient.get('/watch-history', {
      params: { page, limit },
    });
    return {
      data: mapWatchHistoryListFromAPI(response.data || response),
      pagination: response.pagination ? mapPaginationFromAPI(response.pagination) : null,
    };
  },

  // Delete watch history item (when finished watching)
  deleteWatchHistory: (MaPhim) => {
    return axiosClient.delete(`/watch-history/${MaPhim}`);
  },

  // Clear all watch history
  clearWatchHistory: () => {
    return axiosClient.delete('/watch-history/all');
  },

  // Add to favorites
  addToFavorites: (MaPhim) => {
    return axiosClient.post(`/favorites/${MaPhim}`);
  },

  // Toggle favorite
  toggleFavorite: (MaPhim) => {
    return axiosClient.post(`/favorites/${MaPhim}/toggle`);
  },

  // Remove from favorites
  removeFromFavorites: (MaPhim) => {
    return axiosClient.delete(`/favorites/${MaPhim}`);
  },

  // Get user favorites
  getFavorites: (page = 1, limit = 20) => {
    return axiosClient.get('/favorites', {
      params: { page, limit },
    });
  },

  // Check if movie is in favorites
  checkFavorite: (MaPhim) => {
    return axiosClient.get(`/favorites/check/${MaPhim}`);
  },

  // Add to watch later
  addToWatchLater: (MaPhim) => {
    return axiosClient.post(`/watch-later/${MaPhim}`);
  },

  // Toggle watch later
  toggleWatchLater: (MaPhim) => {
    return axiosClient.post(`/watch-later/${MaPhim}/toggle`);
  },

  // Remove from watch later
  removeFromWatchLater: (MaPhim) => {
    return axiosClient.delete(`/watch-later/${MaPhim}`);
  },

  // Get watch later list
  getWatchLater: (page = 1, limit = 20) => {
    return axiosClient.get('/watch-later', {
      params: { page, limit },
    });
  },

  // Increment view count
  incrementViewCount: (MaPhim) => {
    return axiosClient.post(`/movies/${MaPhim}/view`);
  },

  // Get movie stats from backend
  getMovieStats: (MaPhim) => {
    return axiosClient.get(`/movies/${MaPhim}/stats`);
  },

  // Rate a movie
  rateMovie: (MaPhim, ratingData) => {
    return axiosClient.post(`/ratings/${MaPhim}`, ratingData);
  },

  // Get user's rating for a movie
  getUserRating: (MaPhim) => {
    return axiosClient.get(`/ratings/${MaPhim}`);
  },

  // Update rating - same as rateMovie since backend uses upsert
  updateRating: (MaPhim, ratingData) => {
    return axiosClient.post(`/ratings/${MaPhim}`, ratingData);
  },

  // Delete rating
  deleteRating: (MaPhim) => {
    return axiosClient.delete(`/ratings/${MaPhim}`);
  },

  // Get continue watching list
  getContinueWatching: async (params = {}) => {
    const response = await axiosClient.get('/watch-history/continue-watching', {
      params,
    });
    return mapWatchHistoryListFromAPI(response.data || response);
  },

  // Get platform statistics (total ratings, average popularity, etc.)
  getPlatformStats: () => {
    return axiosClient.get('/stats/platform');
  },

  // ========== TMDB Person/Cast API Methods ==========
  
  // Get person details (actor/director)
  getPersonDetails: (personId) => {
    return tmdbClient.get(`/person/${personId}`, {
      params: {
        append_to_response: 'movie_credits,tv_credits,images,external_ids',
      },
    });
  },

  // Get person movie credits
  getPersonMovieCredits: (personId) => {
    return tmdbClient.get(`/person/${personId}/movie_credits`);
  },

  // Get person TV credits
  getPersonTVCredits: (personId) => {
    return tmdbClient.get(`/person/${personId}/tv_credits`);
  },

  // Search people
  searchPerson: (query, page = 1) => {
    return tmdbClient.get('/search/person', {
      params: { query, page },
    });
  },

  // ========== Hybrid API Methods (Database + TMDB Merged) ==========

  // Get hybrid trending movies (database + TMDB, deduplicated)
  getHybridTrending: (params = {}) => {
    return axiosClient.get('/movies/hybrid/trending', { params });
  },

  // Get hybrid popular movies
  getHybridPopular: (params = {}) => {
    return axiosClient.get('/movies/hybrid/popular', { params });
  },

  // Get hybrid latest movies (mostly from database)
  getHybridLatest: (params = {}) => {
    return axiosClient.get('/movies/hybrid/latest', { params });
  },

  // Search hybrid (database + TMDB)
  searchHybrid: (query, params = {}) => {
    return axiosClient.get('/movies/hybrid/search', {
      params: { q: query, ...params },
    });
  },

  // ========== Database Movie API Methods ==========

  // Get movies from backend database
  getBackendMovies: async (params = {}) => {
    const response = await axiosClient.get('/movies', { params });
    return {
      movies: mapMoviesFromAPI(response.movies || response.data),
      pagination: response.pagination ? mapPaginationFromAPI(response.pagination) : null,
    };
  },

  // Get trending movies from backend
  getBackendTrending: async (params = {}) => {
    const response = await axiosClient.get('/movies/trending', { params });
    return {
      movies: mapMoviesFromAPI(response.movies || response.data),
      pagination: response.pagination ? mapPaginationFromAPI(response.pagination) : null,
    };
  },

  // Get popular movies from backend  
  getBackendPopular: async (params = {}) => {
    const response = await axiosClient.get('/movies/popular', { params });
    return {
      movies: mapMoviesFromAPI(response.movies || response.data),
      pagination: response.pagination ? mapPaginationFromAPI(response.pagination) : null,
    };
  },

  // Get latest movies from backend
  getBackendLatest: async (params = {}) => {
    const response = await axiosClient.get('/movies/latest', { params });
    return {
      movies: mapMoviesFromAPI(response.movies || response.data),
      pagination: response.pagination ? mapPaginationFromAPI(response.pagination) : null,
    };
  },

  // Search movies in backend database
  searchBackendMovies: async (query, params = {}) => {
    const response = await axiosClient.get('/movies/search', {
      params: { q: query, ...params },
    });
    return {
      movies: mapMoviesFromAPI(response.movies || response.data),
      pagination: response.pagination ? mapPaginationFromAPI(response.pagination) : null,
    };
  },

  // Get database movie detail
  getMovieDetail: async (MaPhim) => {
    const response = await axiosClient.get(`/movies/${MaPhim}`, {
      headers: { 'X-Suppress-Error-Log': true },
    });
    return response;
  },

  // Get database movie by TMDB ID
  getMovieByTmdbId: async (tmdbId) => {
    const response = await axiosClient.get(`/movies/tmdb/${tmdbId}`, {
      headers: { 'X-Suppress-Error-Log': true },
    });
    return response;
  },

  // Get episodes for a movie (Backend already returns English)
  getEpisodesByMovie: async (movieId, params = {}) => {
    const response = await axiosClient.get(`/episodes/movie/${movieId}`, {
      params: { ...params, limit: 1000 },
      headers: { 'X-Suppress-Error-Log': true },
    });
    return response.map ? response : response;
  },

  // Create episode (for admin)
  createEpisode: (episodeData) => {
    return axiosClient.post('/admin/episodes', episodeData);
  },

  // Update episode (for admin)
  updateEpisode: (episodeId, episodeData) => {
    return axiosClient.put(`/admin/episodes/${episodeId}`, episodeData);
  },

  // Delete episode (for admin)
  deleteEpisode: (episodeId) => {
    return axiosClient.delete(`/admin/episodes/${episodeId}`);
  },

  // Get latest database movies (newly added by admin)
  getLatestDatabaseMovies: (params = {}) => {
    return axiosClient.get('/movies/database/latest', { params });
  },
};

export default movieApi;