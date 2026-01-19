/**
 * Storage utility wrapper
 * 
 * Sử dụng tabSessionStorage để hỗ trợ multiple accounts trên các tab khác nhau:
 * - sessionStorage: Token, user, refreshToken (riêng biệt theo tab)
 * - localStorage: Theme, watch history, video quality (chia sẻ giữa các tab)
 */

import tabSessionStorage from './tabSessionStorage';

export const setItem = (key, value) => {
  return tabSessionStorage.setItem(key, value);
};

export const getItem = (key, defaultValue = null) => {
  return tabSessionStorage.getItem(key, defaultValue);
};

export const removeItem = (key) => {
  return tabSessionStorage.removeItem(key);
};

export const clear = () => {
  return tabSessionStorage.clear();
};

export const clearAll = () => {
  return tabSessionStorage.clearAll();
};

export default {
  setItem,
  getItem,
  removeItem,
  clear,
  clearAll,
};

// Named aggregate for compatibility
export const storage = {
  set: setItem,
  get: getItem,
  remove: removeItem,
  clear,
  clearAll,
};
