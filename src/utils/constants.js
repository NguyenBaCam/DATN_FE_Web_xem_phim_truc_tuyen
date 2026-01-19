// Tuyến đường API
export const API_ROUTES = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    REQUEST_OTP: '/auth/request-otp',
    LOGIN_OTP: '/auth/login-otp',
    CHANGE_PASSWORD: '/auth/change-password',
    ME: '/auth/me',
  },
  MOVIES: {
    LIST: '/movies',
    DETAIL: (id) => `/movies/${id}`,
    SEARCH: '/movies/search',
    TRENDING: '/movies/trending',
    POPULAR: '/movies/popular',
    TOP_RATED: '/movies/top-rated',
  },
  USER: {
    PROFILE: '/user/profile',
    UPDATE_PROFILE: '/user/profile',
    FAVORITES: '/favorites',
    WATCH_LATER: '/watch-later',
    WATCH_HISTORY: '/watch-history',
  },
  COMMENTS: {
    LIST: (movieId) => `/movies/${movieId}/comments`,
    CREATE: (movieId) => `/movies/${movieId}/comments`,
    UPDATE: (commentId) => `/comments/${commentId}`,
    DELETE: (commentId) => `/comments/${commentId}`,
  },
  SUBSCRIPTION: {
    PLANS: '/subscription/plans',
    SUBSCRIBE: '/subscription/subscribe',
    CANCEL: '/subscription/cancel',
    HISTORY: '/subscription/history',
  },
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    USERS: '/admin/users',
    MOVIES: '/admin/movies',
    COMMENTS: '/admin/comments',
    SUBSCRIPTIONS: '/admin/subscriptions',
    REPORTS: '/admin/reports',
  },
};

// Tuyến đường ứng dụng
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  VERIFY_OTP: '/verify-otp',
  RESET_PASSWORD: '/reset-password',
  
  // Tuyến đường phim
  MOVIES: '/movies',
  MOVIE_DETAIL: (id) => `/movie/${id}`,
  MOVIE_WATCH: (id) => `/watch/${id}`,
  SEARCH: '/search',
  GENRE: (id) => `/genre/${id}`,
  
  // Tuyến đường người dùng
  PROFILE: '/profile',
  CHANGE_PASSWORD: '/change-password',
  FAVORITES: '/favorites',
  WATCH_LATER: '/watch-later',
  WATCH_HISTORY: '/history',
  
  // Tuyến đường gói đăng ký
  PRICING: '/pricing',
  PAYMENT: '/payment',
  PAYMENT_RESULT: '/payment/result',
  
  // Tuyến đường quản trị
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    USERS: '/admin/users',
    MOVIES: '/admin/movies',
    COMMENTS: '/admin/comments',
    SUBSCRIPTIONS: '/admin/subscriptions',
    REPORTS: '/admin/reports',
  },
};

// Thể loại phim (TMDB)
export const GENRES = {
  ACTION: 28,
  ADVENTURE: 12,
  ANIMATION: 16,
  COMEDY: 35,
  CRIME: 80,
  DOCUMENTARY: 99,
  DRAMA: 18,
  FAMILY: 10751,
  FANTASY: 14,
  HISTORY: 36,
  HORROR: 27,
  MUSIC: 10402,
  MYSTERY: 9648,
  ROMANCE: 10749,
  SCIENCE_FICTION: 878,
  TV_MOVIE: 10770,
  THRILLER: 53,
  WAR: 10752,
  WESTERN: 37,
};

// Tùy chọn sắp xếp
export const SORT_OPTIONS = [
  { value: 'popularity.desc', label: 'Phổ biến nhất' },
  { value: 'vote_average.desc', label: 'Đánh giá cao nhất' },
  { value: 'release_date.desc', label: 'Mới nhất' },
  { value: 'release_date.asc', label: 'Cũ nhất' },
  { value: 'title.asc', label: 'A-Z' },
  { value: 'title.desc', label: 'Z-A' },
];

// Chất lượng video
export const VIDEO_QUALITIES = [
  { value: '360p', label: 'SD 360p', bitrate: '500k' },
  { value: '480p', label: 'SD 480p', bitrate: '1M' },
  { value: '720p', label: 'HD 720p', bitrate: '2.5M' },
  { value: '1080p', label: 'Full HD 1080p', bitrate: '5M' },
  { value: '4k', label: '4K Ultra HD', bitrate: '15M' },
  { value: 'auto', label: 'Tự động', bitrate: 'auto' },
];

// Loại thông báo toast
export const TOAST_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
};

// Phân trang
export const ITEMS_PER_PAGE = {
  MOVIES: 20,
  COMMENTS: 10,
  USERS: 15,
  HISTORY: 15,
};

// Vai trò người dùng
export const USER_ROLES = {
  GUEST: 'guest',
  USER: 'user',
  ADMIN: 'admin',
};

// Trạng thái gói đăng ký
export const SUBSCRIPTION_STATUS = {
  ACTIVE: 'active',
  EXPIRED: 'expired',
  CANCELLED: 'cancelled',
  PENDING: 'pending',
};

// Phương thức thanh toán
export const PAYMENT_METHODS = {
  VNPAY: 'vnpay',
  MOMO: 'momo',
  ZALOPAY: 'zalopay',
};

// Thông báo lỗi
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Không thể kết nối đến server',
  UNAUTHORIZED: 'Vui lòng đăng nhập để tiếp tục',
  FORBIDDEN: 'Bạn không có quyền truy cập',
  NOT_FOUND: 'Không tìm thấy trang',
  SERVER_ERROR: 'Lỗi server, vui lòng thử lại sau',
  VALIDATION_ERROR: 'Dữ liệu không hợp lệ',
  UNKNOWN_ERROR: 'Đã có lỗi xảy ra',
};

// Thông báo thành công
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Đăng nhập thành công',
  REGISTER_SUCCESS: 'Đăng ký thành công',
  LOGOUT_SUCCESS: 'Đăng xuất thành công',
  UPDATE_SUCCESS: 'Cập nhật thành công',
  DELETE_SUCCESS: 'Xóa thành công',
  ADD_SUCCESS: 'Thêm thành công',
  COMMENT_SUCCESS: 'Bình luận thành công',
  SUBSCRIPTION_SUCCESS: 'Đăng ký gói thành công',
};

// Khóa lưu trữ local storage
export const STORAGE_KEYS = {
  TOKEN: 'vaphim_token',
  USER: 'vaphim_user',
  THEME: 'vaphim_theme',
  WATCH_HISTORY: 'vaphim_watch_history',
  VIDEO_QUALITY: 'vaphim_video_quality',
  VIDEO_VOLUME: 'vaphim_video_volume',
  LANGUAGE: 'vaphim_language',
};

// Date formats
export const DATE_FORMATS = {
  FULL: 'dd/MM/yyyy HH:mm:ss',
  DATE: 'dd/MM/yyyy',
  TIME: 'HH:mm:ss',
  DATETIME: 'dd/MM/yyyy HH:mm',
  MONTH_YEAR: 'MM/yyyy',
};

// Regex patterns
export const REGEX = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /(84|0[3|5|7|8|9])+([0-9]{8})\b/,
  USERNAME: /^[a-zA-Z0-9_]{3,20}$/,
  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-z\d@$!%*?&]{8,}$/,
  URL: /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/,
};

export default {
  API_ROUTES,
  ROUTES,
  GENRES,
  SORT_OPTIONS,
  VIDEO_QUALITIES,
  TOAST_TYPES,
  ITEMS_PER_PAGE,
  USER_ROLES,
  SUBSCRIPTION_STATUS,
  PAYMENT_METHODS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  STORAGE_KEYS,
  DATE_FORMATS,
  REGEX,
};