import { createSlice } from '@reduxjs/toolkit';
import { storage } from '../../utils/storage';
import config from '../../config';
import { jwtDecode } from 'jwt-decode';

// Hàm hỗ trợ kiểm tra token hết hạn
const isTokenExpired = (token) => {
  try {
    const decoded = jwtDecode(token);
    return decoded.exp * 1000 < Date.now();
  } catch {
    return true;
  }
};

/**
 * Initialize state from storage (sessionStorage cho auth data, localStorage cho preferences)
 * 
 * IMPORTANT: Sử dụng sessionStorage cho token, user, refreshToken để hỗ trợ multiple accounts
 * Mỗi tab browser có sessionStorage riêng biệt, cho phép đăng nhập 2 tài khoản khác nhau
 * trên 2 tab khác nhau mà không bị đồng bộ.
 */
const initializeAuth = () => {
  const token = storage.get(config.storageKeys.token);
  const refreshToken = storage.get(config.storageKeys.refreshToken);
  const user = storage.get(config.storageKeys.user);
  
  // Kiểm tra token có tồn tại và hợp lệ
  if (token && !isTokenExpired(token) && user) {
    return {
      isAuthenticated: true,
      user,
      token,
      refreshToken,
      loading: false,
      error: null,
    };
  }
  
  // Xóa dữ liệu không hợp lệ
  storage.remove(config.storageKeys.token);
  storage.remove(config.storageKeys.refreshToken);
  storage.remove(config.storageKeys.user);
  
  return {
    isAuthenticated: false,
    user: null,
    token: null,
    refreshToken: null,
    loading: false,
    error: null,
  };
};

const authSlice = createSlice({
  name: 'auth',
  initialState: initializeAuth(),
  reducers: {
    // Hành động đăng nhập
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (state, action) => {
      const { user, token, refreshToken } = action.payload;
      state.isAuthenticated = true;
      state.user = user;
      state.token = token;
      state.refreshToken = refreshToken || state.refreshToken;
      state.loading = false;
      state.error = null;
      
      // Lưu vào sessionStorage (riêng biệt theo tab) thay vì localStorage
      // Điều này cho phép mỗi tab có session login riêng
      storage.set(config.storageKeys.token, token);
      if (refreshToken) {
        storage.set(config.storageKeys.refreshToken, refreshToken);
      }
      storage.set(config.storageKeys.user, user);
    },
    loginFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
    },
    
    // Hành động đăng ký
    registerStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    registerSuccess: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.loading = false;
      state.error = null;
      
      // Xóa dữ liệu session hiện tại sau khi đăng ký thành công
      storage.remove(config.storageKeys.token);
      storage.remove(config.storageKeys.refreshToken);
      storage.remove(config.storageKeys.user);
    },
    registerFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // Đăng xuất
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.loading = false;
      state.error = null;
      
      // Xóa session auth data (sessionStorage - chỉ ảnh hưởng tab hiện tại)
      // Các tab khác vẫn giữ nguyên session của chúng
      storage.remove(config.storageKeys.token);
      storage.remove(config.storageKeys.refreshToken);
      storage.remove(config.storageKeys.user);
      // LƯU Ý: Không xóa watchHistory vì nó có thể là localStorage (shared)
    },
    
    // Cập nhật hồ sơ người dùng
    updateUserProfile: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      storage.set(config.storageKeys.user, state.user);
    },
    
    // Cập nhật gói đăng ký
    updateSubscription: (state, action) => {
      if (state.user) {
        const sub = action.payload || {};
        // Giữ nguyên object subscription gốc
        state.user.subscription = sub;
        // Ánh xạ các trường chung vào user cho selectors/UI
        const status = sub.status || sub.subscriptionStatus || 'premium';
        const endDate = sub.endDate || sub.subscriptionEndDate || null;
        const startDate = sub.startDate || sub.subscriptionStartDate || null;
        state.user.subscriptionStatus = status;
        state.user.subscriptionEndDate = endDate;
        state.user.subscriptionStartDate = startDate;
        storage.set(config.storageKeys.user, state.user);
      }
    },
    
    // Xóa lỗi
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  registerStart,
  registerSuccess,
  registerFailure,
  logout,
  updateUserProfile,
  updateSubscription,
  clearError,
} = authSlice.actions;

// Các selector
export const selectAuth = (state) => state.auth;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectCurrentUser = (state) => state.auth.user;
export const selectUserRole = (state) => state.auth.user?.role || config.roles.GUEST;
export const selectIsAdmin = (state) => state.auth.user?.role === config.roles.ADMIN;
export const selectHasSubscription = (state) => {
  const user = state.auth.user;
  if (!user) return false;
  
  // Kiểm tra trạng thái gói đăng ký
  const status = user.subscriptionStatus || user.subscription_status;
  if (status === 'free' || !status) return false;
  
  // Đối với gói premium/basic, kiểm tra ngày hết hạn nếu có
  const expiryDate = user.subscriptionEndDate || user.subscription_end_date;
  if (!expiryDate) {
    // Nếu không có ngày hết hạn nhưng có trạng thái premium/basic, coi như hợp lệ
    return status === 'premium' || status === 'basic';
  }
  
  // Kiểm tra gói đăng ký còn hợp lệ hay không
  try {
    const expiry = new Date(expiryDate);
    return expiry > new Date();
  } catch {
    return status === 'premium' || status === 'basic';
  }
};

export default authSlice.reducer;