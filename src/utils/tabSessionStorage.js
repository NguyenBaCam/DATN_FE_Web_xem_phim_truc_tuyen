/**
 * Tab-specific Session Storage Manager
 * 
 * Cấu trúc lưu trữ để hỗ trợ multiple accounts trên các tab khác nhau:
 * - sessionStorage: Lưu trữ riêng biệt theo mỗi tab (token, user, refreshToken)
 * - localStorage: Chia sẻ giữa các tab (theme, watch history, video quality)
 * 
 * Cách sử dụng:
 * - Auth data (session-specific): token, refreshToken, user
 * - User preferences (shared): theme, videoQuality, watchHistory
 */

const SESSION_KEYS = new Set([
  'vaphim_token',
  'vaphim_refresh_token',
  'vaphim_user'
]);

const setItem = (key, value) => {
  try {
    const serializedValue = JSON.stringify(value);
    
    // Sử dụng sessionStorage cho auth-related data
    if (SESSION_KEYS.has(key)) {
      sessionStorage.setItem(key, serializedValue);
    } else {
      // Sử dụng localStorage cho các data khác (preferences, theme, etc.)
      localStorage.setItem(key, serializedValue);
    }
  } catch (error) {
    console.error(`Error saving to storage (key: ${key}):`, error);
  }
};

const getItem = (key, defaultValue = null) => {
  try {
    let item;
    
    // Ưu tiên sessionStorage cho auth-related data
    if (SESSION_KEYS.has(key)) {
      item = sessionStorage.getItem(key);
    } else {
      // Lấy từ localStorage cho các data khác
      item = localStorage.getItem(key);
    }
    
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading from storage (key: ${key}):`, error);
    return defaultValue;
  }
};

const removeItem = (key) => {
  try {
    // Xóa từ cả sessionStorage và localStorage
    sessionStorage.removeItem(key);
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing from storage (key: ${key}):`, error);
  }
};

const clear = () => {
  try {
    // Chỉ xóa session keys từ sessionStorage (giữ lại localStorage)
    SESSION_KEYS.forEach(key => sessionStorage.removeItem(key));
  } catch (error) {
    console.error('Error clearing session storage:', error);
  }
};

const clearAll = () => {
  try {
    sessionStorage.clear();
    localStorage.clear();
  } catch (error) {
    console.error('Error clearing all storage:', error);
  }
};

/**
 * Kiểm tra xem một key có phải session-specific hay không
 */
const isSessionKey = (key) => {
  return SESSION_KEYS.has(key);
};

/**
 * Lấy tất cả session keys từ sessionStorage
 */
const getSessionKeys = () => {
  const keys = [];
  for (let i = 0; i < sessionStorage.length; i++) {
    const key = sessionStorage.key(i);
    if (SESSION_KEYS.has(key)) {
      keys.push(key);
    }
  }
  return keys;
};

export default {
  setItem,
  getItem,
  removeItem,
  clear,
  clearAll,
  isSessionKey,
  getSessionKeys,
  SESSION_KEYS,
};

// Named exports for compatibility
export const storage = {
  set: setItem,
  get: getItem,
  remove: removeItem,
  clear,
  clearAll,
  isSessionKey,
  getSessionKeys,
};
