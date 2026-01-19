import { tmdbClient } from './axiosClient';
import { TMDB_ENDPOINTS } from '@/config';

const tmdbApi = {
  // ============ PHIM LẺ (MOVIES) ============
  
  // Phim trending trong tuần
  getTrending: (page = 1) => {
    return tmdbClient.get(TMDB_ENDPOINTS.TRENDING, { params: { page } });
  },

  // Phim phổ biến
  getPopular: (page = 1) => {
    return tmdbClient.get(TMDB_ENDPOINTS.POPULAR, { params: { page } });
  },

  // Phim đánh giá cao
  getTopRated: (page = 1) => {
    return tmdbClient.get(TMDB_ENDPOINTS.TOP_RATED, { params: { page } });
  },

  // Phim đang chiếu
  getNowPlaying: (page = 1) => {
    return tmdbClient.get(TMDB_ENDPOINTS.NOW_PLAYING, { params: { page } });
  },

  // Phim sắp chiếu
  getUpcoming: (page = 1) => {
    return tmdbClient.get(TMDB_ENDPOINTS.UPCOMING, { params: { page } });
  },

  // Chi tiết phim với đầy đủ thông tin
  getMovieDetail: (id) => {
    return tmdbClient.get(TMDB_ENDPOINTS.MOVIE_DETAIL(id), {
      params: { 
        append_to_response: 'credits,videos,similar,recommendations,images',
        include_image_language: 'vi,en,null'
      }
    });
  },

  // Diễn viên của phim
  getMovieCredits: (id) => {
    return tmdbClient.get(TMDB_ENDPOINTS.MOVIE_CREDITS(id));
  },

  // Video/Trailer của phim
  getMovieVideos: (id) => {
    return tmdbClient.get(TMDB_ENDPOINTS.MOVIE_VIDEOS(id));
  },

  // Phim tương tự
  getSimilarMovies: (id, page = 1) => {
    return tmdbClient.get(TMDB_ENDPOINTS.MOVIE_SIMILAR(id), { params: { page } });
  },

  // Phim đề xuất
  getRecommendations: (id, page = 1) => {
    return tmdbClient.get(TMDB_ENDPOINTS.MOVIE_RECOMMENDATIONS(id), { params: { page } });
  },

  // Hình ảnh của phim
  getMovieImages: (id) => {
    return tmdbClient.get(TMDB_ENDPOINTS.MOVIE_IMAGES(id), {
      params: { include_image_language: 'vi,en,null' }
    });
  },

  // ============ PHIM BỘ (TV SHOWS) ============
  
  getTVTrending: (page = 1) => {
    return tmdbClient.get(TMDB_ENDPOINTS.TV_TRENDING, { params: { page } });
  },

  getTVPopular: (page = 1) => {
    return tmdbClient.get(TMDB_ENDPOINTS.TV_POPULAR, { params: { page } });
  },

  getTVTopRated: (page = 1) => {
    return tmdbClient.get(TMDB_ENDPOINTS.TV_TOP_RATED, { params: { page } });
  },

  getTVOnAir: (page = 1) => {
    return tmdbClient.get(TMDB_ENDPOINTS.TV_ON_AIR, { params: { page } });
  },

  getTVAiringToday: (page = 1) => {
    return tmdbClient.get(TMDB_ENDPOINTS.TV_AIRING_TODAY, { params: { page } });
  },

  getTVDetail: (id) => {
    return tmdbClient.get(TMDB_ENDPOINTS.TV_DETAIL(id), {
      params: { 
        append_to_response: 'credits,videos,similar,recommendations,images',
        include_image_language: 'vi,en,null'
      }
    });
  },

  getTVSeason: (id, season) => {
    return tmdbClient.get(TMDB_ENDPOINTS.TV_SEASON(id, season));
  },

  getTVEpisode: (id, season, episode) => {
    return tmdbClient.get(TMDB_ENDPOINTS.TV_EPISODE(id, season, episode));
  },

  // ============ TÌM KIẾM ============
  
  searchMovies: (query, page = 1) => {
    return tmdbClient.get(TMDB_ENDPOINTS.SEARCH_MOVIE, { 
      params: { query, page } 
    });
  },

  searchTV: (query, page = 1) => {
    return tmdbClient.get(TMDB_ENDPOINTS.SEARCH_TV, { 
      params: { query, page } 
    });
  },

  searchMulti: (query, page = 1) => {
    return tmdbClient.get(TMDB_ENDPOINTS.SEARCH_MULTI, { 
      params: { query, page } 
    });
  },

  searchPerson: (query, page = 1) => {
    return tmdbClient.get(TMDB_ENDPOINTS.SEARCH_PERSON, { 
      params: { query, page } 
    });
  },

  // ============ THỂ LOẠI ============
  
  getMovieGenres: () => {
    return tmdbClient.get(TMDB_ENDPOINTS.MOVIE_GENRES);
  },

  getTVGenres: () => {
    return tmdbClient.get(TMDB_ENDPOINTS.TV_GENRES);
  },

  // ============ KHÁM PHÁ (DISCOVER) ============
  
  discoverMovies: (params = {}) => {
    return tmdbClient.get(TMDB_ENDPOINTS.DISCOVER_MOVIE, { params });
  },

  discoverTV: (params = {}) => {
    return tmdbClient.get(TMDB_ENDPOINTS.DISCOVER_TV, { params });
  },

  // Lọc phim theo thể loại
  getMoviesByGenre: (genreId, page = 1, sortBy = 'popularity.desc') => {
    return tmdbClient.get(TMDB_ENDPOINTS.DISCOVER_MOVIE, {
      params: {
        with_genres: genreId,
        page,
        sort_by: sortBy,
      }
    });
  },

  // Lọc phim theo năm
  getMoviesByYear: (year, page = 1) => {
    return tmdbClient.get(TMDB_ENDPOINTS.DISCOVER_MOVIE, {
      params: {
        primary_release_year: year,
        page,
        sort_by: 'popularity.desc',
      }
    });
  },

  // Lọc phim theo quốc gia
  getMoviesByCountry: (countryCode, page = 1, sortBy = 'popularity.desc') => {
    return tmdbClient.get(TMDB_ENDPOINTS.DISCOVER_MOVIE, {
      params: {
        with_origin_country: countryCode,
        page,
        sort_by: sortBy,
        'vote_count.gte': 50, // Chỉ lấy phim có tối thiểu 50 lượt đánh giá để đảm bảo chất lượng
      }
    });
  },

  // ============ DIỄN VIÊN/NGƯỜI NỔI TIẾNG (PERSON) ============
  
  getPersonDetail: (id) => {
    return tmdbClient.get(TMDB_ENDPOINTS.PERSON_DETAIL(id), {
      params: { append_to_response: 'movie_credits,tv_credits,images,external_ids' }
    });
  },

  getPersonMovies: (id) => {
    return tmdbClient.get(TMDB_ENDPOINTS.PERSON_MOVIE_CREDITS(id));
  },

  getPersonTV: (id) => {
    return tmdbClient.get(TMDB_ENDPOINTS.PERSON_TV_CREDITS(id));
  },

  getPopularPeople: (page = 1) => {
    return tmdbClient.get(TMDB_ENDPOINTS.PERSON_POPULAR, { params: { page } });
  },

  // ============ HÀM HỖ TRỢ ============

  // Lấy trailer YouTube
  getTrailer: async (id, type = 'movie') => {
    try {
      const endpoint = type === 'movie' 
        ? TMDB_ENDPOINTS.MOVIE_VIDEOS(id)
        : TMDB_ENDPOINTS.TV_VIDEOS(id);
      
      const response = await tmdbClient.get(endpoint);
      const trailer = response.results?.find(
        v => v.type === 'Trailer' && v.site === 'YouTube'
      );
      return trailer || response.results?.[0] || null;
    } catch (error) {
      console.error('Lỗi lấy trailer:', error);
      return null;
    }
  },

  // Tìm kiếm nâng cao
  advancedSearch: (params) => {
    const {
      query,
      page = 1,
      type = 'movie', // 'movie' (phim lẻ) hoặc 'tv' (phim bộ)
      year,
      genre,
      sortBy = 'popularity.desc',
    } = params;

    if (query) {
      // Nếu có query, dùng search
      return type === 'movie' 
        ? tmdbApi.searchMovies(query, page)
        : tmdbApi.searchTV(query, page);
    }

    // Nếu không có query, dùng discover với filters
    const discoverParams = {
      page,
      sort_by: sortBy,
    };

    if (year) {
      discoverParams[type === 'movie' ? 'primary_release_year' : 'first_air_date_year'] = year;
    }

    if (genre) {
      discoverParams.with_genres = genre;
    }

    return type === 'movie'
      ? tmdbApi.discoverMovies(discoverParams)
      : tmdbApi.discoverTV(discoverParams);
  },
};

export default tmdbApi;