import axios from 'axios';
import appConfig from '../config';
import { storage } from '../utils/storage';
import { normalizeDatabaseMovie } from '../utils/normalizeMovie';
import { normalizeUser, normalizeArray, normalizeNotification } from '../utils/normalizeData';

// Tạo instance axios cho API chính
const axiosClient = axios.create({
  baseURL: appConfig.api.baseURL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Xử lý làm mới token
let isRefreshing = false;
let refreshQueue = [];

const processQueue = (token) => {
  refreshQueue.forEach((cb) => cb(token));
  refreshQueue = [];
};

const refreshAccessToken = async () => {
  const refreshToken = storage.get(appConfig.storageKeys.refreshToken);
  if (!refreshToken) {
    throw new Error('Không có refresh token');
  }

  try {
    const response = await axios.post(
      `${appConfig.api.baseURL}/auth/refresh-token`,
      { refreshToken },
      { headers: { 'Content-Type': 'application/json' } }
    );

    const newAccessToken = response?.data?.accessToken || response?.accessToken || response?.token;
    const newRefreshToken = response?.data?.refreshToken || response?.refreshToken;

    if (!newAccessToken) {
      throw new Error('Không có access token được trả về');
    }

    storage.set(appConfig.storageKeys.token, newAccessToken);
    if (newRefreshToken) {
      storage.set(appConfig.storageKeys.refreshToken, newRefreshToken);
    }

    return newAccessToken;
  } catch (err) {
    // Xóa session khi làm mới token thất bại
    storage.remove(appConfig.storageKeys.token);
    storage.remove(appConfig.storageKeys.refreshToken);
    storage.remove(appConfig.storageKeys.user);
    throw err;
  }
};

// Hàm hỗ trợ để ánh xạ tên trường tiếng Anh sang tiếng Việt cho body yêu cầu
const mapRequestBodyToVietnamese = (data, endpoint) => {
  if (!data || typeof data !== 'object') return data;
  
  // Common field mappings
  const commonMappings = {
    // Các trường người dùng
    userId: 'MaNguoiDung',
    fullName: 'HoTen',
    email: 'Email',
    
    // Movie fields  
    movieId: 'PhimId',
    tmdbId: 'TmdbId',
    title: 'TieuDe',
    
    // Rating/Comment fields
    rating: 'rating', // Keep as is
    content: 'content', // Keep as is
    parentId: 'parentId', // Keep as is
    
    // Payment fields
    planType: 'planType', // Keep as is
    paymentMethod: 'paymentMethod', // Keep as is
    couponCode: 'couponCode', // Keep as is
  };
  
  // Don't map for specific endpoints that already use correct names
  const skipMapping = endpoint.includes('/auth/login') || 
                      endpoint.includes('/auth/register') ||
                      endpoint.includes('/auth/refresh') ||
                      endpoint.includes('/auth/request-otp') ||
                      endpoint.includes('/auth/login-otp') ||
                      endpoint.includes('/auth/forgot-password') ||
                      endpoint.includes('/auth/reset-password') ||
                      endpoint.includes('/auth/verify-email') ||
                      endpoint.includes('/admin/notifications') ||
                      endpoint.includes('/comments/') ||
                      endpoint.includes('/ratings/');
  
  if (skipMapping) return data;
  
  // Ánh xạ các trường
  const mapped = {};
  for (const key in data) {
    const mappedKey = commonMappings[key] || key;
    mapped[mappedKey] = data[key];
  }
  
  return mapped;
};

// Interceptor yêu cầu
axiosClient.interceptors.request.use(
  (config) => {
    // Lấy token từ storage
    const token = storage.get(appConfig.storageKeys.token);
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Ánh xạ tên trường body yêu cầu sang tiếng Việt
    if (config.data && (config.method === 'post' || config.method === 'put' || config.method === 'patch')) {
      config.data = mapRequestBodyToVietnamese(config.data, config.url || '');
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor phản hồi
axiosClient.interceptors.response.use(
  (response) => {
    const data = response.data;
    
    // Auto-normalize data based on endpoint
    if (data && data.data) {
      const endpoint = response.config.url || '';
      
      // Normalize movies
      if (endpoint.includes('/movies') || endpoint.includes('/phim')) {
        if (Array.isArray(data.data.movies)) {
          data.data.movies = normalizeArray(data.data.movies, normalizeDatabaseMovie);
        } else if (Array.isArray(data.data)) {
          data.data = normalizeArray(data.data, normalizeDatabaseMovie);
        } else if (data.data && typeof data.data === 'object') {
          data.data = normalizeDatabaseMovie(data.data);
        }
      }
      
      // Normalize notifications
      if (endpoint.includes('/notifications')) {
        console.log('🔔 [Normalizer] Before normalize:', data.data);
        if (Array.isArray(data.data)) {
          data.data = normalizeArray(data.data, normalizeNotification);
          console.log('🔔 [Normalizer] After normalize array:', data.data);
        } else if (data.data && typeof data.data === 'object') {
          data.data = normalizeNotification(data.data);
          console.log('🔔 [Normalizer] After normalize object:', data.data);
        }
      }
      
      // Normalize user data
      if (endpoint.includes('/auth') || endpoint.includes('/user')) {
        if (data.data.user) {
          data.data.user = normalizeUser(data.data.user);
        } else if (Array.isArray(data.data)) {
          data.data = normalizeArray(data.data, normalizeUser);
        } else if (data.data && typeof data.data === 'object' && data.data.email) {
          data.data = normalizeUser(data.data);
        }
      }
    }
    
    return data;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // Xử lý Network Error (Backend offline hoặc không kết nối được)
    if (!error.response) {
      console.error('🔴 Network Error:', error.message);
      
      // Retry logic cho network errors
      if (!originalRequest._networkRetryCount) {
        originalRequest._networkRetryCount = 0;
      }
      
      if (originalRequest._networkRetryCount < 2) {
        originalRequest._networkRetryCount++;
        console.log(`🔄 Retrying request (${originalRequest._networkRetryCount}/2)...`);
        
        // Đợi 3 giây trước khi retry
        await new Promise(resolve => setTimeout(resolve, 3000));
        return axiosClient(originalRequest);
      }
      
      return Promise.reject({
        message: 'Không thể kết nối đến server. Vui lòng kiểm tra kết nối Internet hoặc backend có đang chạy không.',
        code: 'NETWORK_ERROR',
        isNetworkError: true,
        originalError: error
      });
    }
    
    // Xử lý 429 Rate Limit với retry
    if (error.response?.status === 429 && !originalRequest._retryCount) {
      originalRequest._retryCount = (originalRequest._retryCount || 0) + 1;
      
      if (originalRequest._retryCount <= 3) {
        // Exponential backoff: 1s, 2s, 4s
        const delay = Math.pow(2, originalRequest._retryCount - 1) * 1000;
        
        await new Promise(resolve => setTimeout(resolve, delay));
        return axiosClient(originalRequest);
      }
    }
    
    // Xử lý 401 Unauthorized với retry làm mới token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const storedRefreshToken = storage.get(appConfig.storageKeys.refreshToken);
      if (!storedRefreshToken) {
        window.location.href = '/login';
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          refreshQueue.push(async (token) => {
            if (!token) {
              reject(error);
              return;
            }
            originalRequest.headers.Authorization = `Bearer ${token}`;
            try {
              const res = await axiosClient(originalRequest);
              resolve(res);
            } catch (err) {
              reject(err);
            }
          });
        });
      }

      isRefreshing = true;

      try {
        const newToken = await refreshAccessToken();
        processQueue(newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return axiosClient(originalRequest);
      } catch (err) {
        processQueue(null);
        window.location.href = '/login';
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }
    
    // Xử lý lỗi mạng
    if (!error.response) {
      return Promise.reject({
        message: 'Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.',
        code: 'NETWORK_ERROR',
      });
    }
    
    // Trả về thông báo lỗi từ server hoặc thông báo mặc định
    return Promise.reject(
      error.response?.data || {
        message: 'Đã có lỗi xảy ra. Vui lòng thử lại sau.',
        code: 'UNKNOWN_ERROR',
      }
    );
  }
);

// Tạo instance axios cho TMDB API
export const tmdbClient = axios.create({
  baseURL: appConfig.api.tmdb.baseURL,
  timeout: 30000,
  params: {
    api_key: appConfig.api.tmdb.apiKey,
    language: 'vi-VN',
  },
});

// Interceptor phản hồi TMDB
tmdbClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (import.meta.env.DEV) console.error('Lỗi TMDB API:', error);
    return Promise.reject(error);
  }
);

// Tạo instance axios cho PhimAPI (thay OPhim)
export const ophimClient = axios.create({
  baseURL: appConfig.api.ophim.baseURL,
  timeout: 30000,
});

// Interceptor phản hồi PhimAPI
ophimClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (import.meta.env.DEV) console.error('Lỗi PhimAPI:', error);
    return Promise.reject(error);
  }
);

export default axiosClient;