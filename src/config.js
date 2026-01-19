// Cấu hình ứng dụng
export const config = {
  // Điểm cuối API
  api: {
    // Prefer VITE_API_URL (matches .env.example); fall back to legacy VITE_API_BASE_URL
    baseURL: import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
    tmdb: {
      baseURL: import.meta.env.VITE_TMDB_BASE_URL || 'https://api.themoviedb.org/3',
      apiKey: import.meta.env.VITE_TMDB_API_KEY,
      // Support both VITE_TMDB_IMAGE_BASE_URL (used in code) and VITE_TMDB_IMAGE_URL (from .env.example)
      imageBaseURL: import.meta.env.VITE_TMDB_IMAGE_BASE_URL || import.meta.env.VITE_TMDB_IMAGE_URL || 'https://image.tmdb.org/t/p',
    },
    ophim: {
      // PhimAPI.com thay thế OPhim
      baseURL: import.meta.env.VITE_OPHIM_API_URL || import.meta.env.VITE_OPHIM_BASE_URL || 'https://phimapi.com',
    },
    // Điểm cuối API Backend
    endpoints: {
      auth: '/auth',
      user: '/user',
      favorites: '/favorites',
      watchLater: '/watch-later',
      comments: '/comments',
      ratings: '/ratings',
      subscriptions: '/subscriptions',
      payment: '/payments',
      movies: '/movies',
    },
  },

  // Kích thước ảnh
  imageSizes: {
    poster: {
      small: 'w185',
      medium: 'w342',
      large: 'w500',
      xlarge: 'w780',
      original: 'original',
    },
    backdrop: {
      small: 'w300',
      medium: 'w780',
      large: 'w1280',
      original: 'original',
    },
    profile: {
      small: 'w45',
      medium: 'w185',
      large: 'h632',
      original: 'original',
    },
    logo: {
      small: 'w92',
      medium: 'w154',
      large: 'w300',
      xlarge: 'w500',
      original: 'original',
    },
  },

  // Cài đặt chất lượng video
  video: {
    qualities: ['360p', '480p', '720p', '1080p', 'auto'],
    defaultQuality: import.meta.env.VITE_VIDEO_QUALITY_DEFAULT || '720p',
    autoplay: import.meta.env.VITE_VIDEO_AUTOPLAY === 'true',
  },

  // Pagination
  pagination: {
    moviesPerPage: 20,
    commentsPerPage: 10,
    historyPerPage: 15,
  },

  // Subscription Plans
  subscriptionPlans: [
    {
      id: 1,
      name: '1 Tháng',
      duration: 1,
      price: 70000,
      originalPrice: 80000,
      discount: 12,
      features: ['Chất lượng HD', 'Xem không giới hạn', 'Không quảng cáo'],
    },
    {
      id: 2,
      name: '3 Tháng',
      duration: 3,
      price: 180000,
      originalPrice: 210000,
      discount: 15,
      features: ['Chất lượng Full HD', 'Xem không giới hạn', 'Không quảng cáo', 'Ưu tiên hỗ trợ'],
      popular: true,
    },
    {
      id: 3,
      name: '6 Tháng',
      duration: 6,
      price: 300000,
      originalPrice: 420000,
      discount: 30,
      features: ['Chất lượng 4K', 'Xem không giới hạn', 'Không quảng cáo', 'Ưu tiên hỗ trợ', 'Tải xuống offline'],
    },
  ],

  // Vai trò người dùng
  roles: {
    GUEST: 'guest',
    USER: 'user',
    ADMIN: 'admin',
  },

  // Chất lượng video cho người dùng
  qualityByRole: {
    guest: ['360p', '480p'],
    user: ['360p', '480p', '720p', '1080p'],
    admin: ['360p', '480p', '720p', '1080p', '4k'],
  },

  // Khóa Local Storage
  storageKeys: {
    token: 'vaphim_token',
    refreshToken: 'vaphim_refresh_token',
    user: 'vaphim_user',
    theme: 'vaphim_theme',
    watchHistory: 'vaphim_watch_history',
    videoQuality: 'vaphim_video_quality',
  },

  // Features
  features: {
    enableComments: import.meta.env.VITE_ENABLE_COMMENTS === 'true',
    enableSubscriptions: import.meta.env.VITE_ENABLE_SUBSCRIPTIONS === 'true',
    enableAnalytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
  },

  // App Info
  app: {
    name: import.meta.env.VITE_APP_NAME || 'VaPhim',
    version: import.meta.env.VITE_APP_VERSION || '1.0.0',
    description: import.meta.env.VITE_APP_DESCRIPTION || 'Watch Movies Online',
  },

  // Payment
  payment: {
    returnUrl: import.meta.env.VITE_PAYMENT_RETURN_URL || 'http://localhost:5173/payment/result',
  },

  // Social Links
  social: {
    facebook: 'https://facebook.com/vaphim',
    twitter: 'https://twitter.com/vaphim',
    instagram: 'https://instagram.com/vaphim',
  },
};

// TMDB endpoint definitions for client wrappers
export const TMDB_ENDPOINTS = {
  TRENDING: '/trending/movie/week',
  POPULAR: '/movie/popular',
  TOP_RATED: '/movie/top_rated',
  NOW_PLAYING: '/movie/now_playing',
  UPCOMING: '/movie/upcoming',
  MOVIE_DETAIL: (id) => `/movie/${id}`,
  MOVIE_CREDITS: (id) => `/movie/${id}/credits`,
  MOVIE_VIDEOS: (id) => `/movie/${id}/videos`,
  MOVIE_SIMILAR: (id) => `/movie/${id}/similar`,
  MOVIE_RECOMMENDATIONS: (id) => `/movie/${id}/recommendations`,
  MOVIE_IMAGES: (id) => `/movie/${id}/images`,
  TV_TRENDING: '/trending/tv/week',
  TV_POPULAR: '/tv/popular',
  TV_TOP_RATED: '/tv/top_rated',
  TV_ON_AIR: '/tv/on_the_air',
  TV_AIRING_TODAY: '/tv/airing_today',
  TV_DETAIL: (id) => `/tv/${id}`,
  TV_SEASON: (id, season) => `/tv/${id}/season/${season}`,
  TV_EPISODE: (id, season, episode) => `/tv/${id}/season/${season}/episode/${episode}`,
  TV_VIDEOS: (id) => `/tv/${id}/videos`,
  SEARCH_MOVIE: '/search/movie',
  SEARCH_TV: '/search/tv',
  SEARCH_MULTI: '/search/multi',
  SEARCH_PERSON: '/search/person',
  MOVIE_GENRES: '/genre/movie/list',
  TV_GENRES: '/genre/tv/list',
  DISCOVER_MOVIE: '/discover/movie',
  DISCOVER_TV: '/discover/tv',
  PERSON_DETAIL: (id) => `/person/${id}`,
  PERSON_MOVIE_CREDITS: (id) => `/person/${id}/movie_credits`,
  PERSON_TV_CREDITS: (id) => `/person/${id}/tv_credits`,
  PERSON_POPULAR: '/person/popular',
};

// Helper function to get TMDB image URL
export const getTMDBImageURL = (path, size = 'original', type = 'poster') => {
  if (!path) return '/placeholder-movie.jpg';
  const sizeMap = config.imageSizes[type];
  const imageSize = sizeMap[size] || sizeMap.medium;
  return `${config.api.tmdb.imageBaseURL}/${imageSize}${path}`;
};

// Helper function to check user permission
export const checkPermission = (userRole, requiredRole) => {
  const roleHierarchy = {
    guest: 0,
    user: 1,
    admin: 2,
  };
  return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
};

export default config;