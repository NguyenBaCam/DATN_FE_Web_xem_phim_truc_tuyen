import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  loginStart,
  loginSuccess,
  loginFailure,
  registerStart,
  registerSuccess,
  registerFailure,
  logout as logoutAction,
  selectAuth,
  selectIsAuthenticated,
  selectCurrentUser,
  selectUserRole,
  selectIsAdmin,
  selectHasSubscription,
} from '../store/slices/authSlice';
import authApi from '../api/authApi';
import { showToast } from '../store/slices/uiSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const auth = useSelector(selectAuth);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);
  const userRole = useSelector(selectUserRole);
  const isAdmin = useSelector(selectIsAdmin);
  const hasSubscription = useSelector(selectHasSubscription);

  // Hàm đăng nhập
  const login = async (credentials, redirectTo = '/') => {
    try {
      console.log('🔐 [LOGIN] Bắt đầu đăng nhập...', {
        email: credentials.email,
        timestamp: new Date().toISOString()
      });
      
      dispatch(loginStart());
      const response = await authApi.login(credentials);

      console.log('✅ [LOGIN] Phản hồi từ server:', {
        success: response?.success,
        hasData: !!response?.data,
        hasUser: !!response?.data?.user,
        hasToken: !!response?.data?.accessToken
      });

      const user = response?.data?.user;
      const accessToken = response?.data?.accessToken;
      const normalizedUser = {
        ...user,
        name: user?.fullName || user?.name || user?.email,
      };
      const displayName = normalizedUser.name || 'bạn';
      
      dispatch(loginSuccess({
        user: normalizedUser,
        token: accessToken,
      }));
      
      dispatch(showToast({
        message: `Xin chào ${displayName}!`,
        type: 'success',
      }));
      
      console.log('✅ [LOGIN] Đăng nhập thành công!', {
        userEmail: normalizedUser.email,
        userRole: normalizedUser.role
      });
      
      // Điều hướng theo vai trò người dùng
      if (normalizedUser.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate(redirectTo);
      }
      
      return { success: true };
    } catch (error) {
      // Log chi tiết lỗi
      console.error('❌ [LOGIN ERROR] Chi tiết lỗi:', {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status,
        statusText: error?.response?.statusText,
        fullError: error
      });

      let errorMessage = 'Đăng nhập thất bại';
      
      if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.response?.status === 401) {
        errorMessage = 'Email hoặc mật khẩu không đúng';
      } else if (error?.response?.status === 404) {
        errorMessage = 'Không tìm thấy tài khoản với email này';
      } else if (error?.response?.status === 403) {
        errorMessage = 'Tài khoản đã bị khóa';
      } else if (error?.message) {
        errorMessage = error.message;
      }

      console.error('❌ [LOGIN] Thông báo lỗi:', errorMessage);
      
      dispatch(loginFailure(errorMessage));
      dispatch(showToast({
        message: errorMessage,
        type: 'error',
      }));
      return { success: false, error: errorMessage };
    }
  };

  // Hàm đăng ký
  const register = async (userData) => {
    try {
      dispatch(registerStart());
      const response = await authApi.register(userData);

      dispatch(registerSuccess());
      dispatch(showToast({
        message: response?.message || 'Đăng ký thành công! Vui lòng đăng nhập để tiếp tục.',
        type: 'success',
      }));

      navigate('/login', { state: { email: userData.email } });
      return { success: true };
    } catch (error) {
      const errorMessage = error?.message || error?.data?.message || 'Đăng ký thất bại';
      dispatch(registerFailure(errorMessage));
      dispatch(showToast({
        message: errorMessage,
        type: 'error',
      }));
      return { success: false, error: errorMessage };
    }
  };

  // Hàm đăng xuất
  const logout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Lỗi đăng xuất:', error);
    } finally {
      dispatch(logoutAction());
      dispatch(showToast({
        message: 'Đã đăng xuất',
        type: 'info',
      }));
      navigate('/login');
    }
  };

  // Quên mật khẩu
  const forgotPassword = async (email) => {
    try {
      await authApi.forgotPassword(email);
      dispatch(showToast({
        message: 'Email khôi phục mật khẩu đã được gửi',
        type: 'success',
      }));
      return { success: true };
    } catch (error) {
      dispatch(showToast({
        message: error.message || 'Gửi email thất bại',
        type: 'error',
      }));
      return { success: false, error: error.message };
    }
  };

  // Yêu cầu OTP (demo)
  const requestOtp = async (email) => {
    try {
      await authApi.requestOtp(email);
      dispatch(showToast({
        message: 'OTP đã được gửi tới email (demo)',
        type: 'success',
      }));
      return { success: true };
    } catch (error) {
      dispatch(showToast({
        message: error.message || 'Gửi OTP thất bại',
        type: 'error',
      }));
      return { success: false, error: error.message };
    }
  };

  // Đăng nhập bằng OTP (demo)
  const loginWithOtp = async (email, otp, redirectTo = '/') => {
    try {
      dispatch(loginStart());
      const response = await authApi.loginWithOtp(email, otp);

      const user = response?.data?.user;
      const accessToken = response?.data?.accessToken;
      const normalizedUser = {
        ...user,
        name: user?.fullName || user?.name || user?.email,
      };
      const displayName = normalizedUser.name || 'bạn';

      dispatch(loginSuccess({
        user: normalizedUser,
        token: accessToken,
      }));

      dispatch(showToast({
        message: `Xin chào ${displayName}!`,
        type: 'success',
      }));

      // Sau khi đăng nhập OTP, yêu cầu người dùng đổi mật khẩu
      dispatch(showToast({
        message: 'Đăng nhập OTP thành công. Vui lòng đổi mật khẩu.',
        type: 'info',
      }));
      navigate('/change-password');
      return { success: true };
    } catch (error) {
      const errorMessage = error?.message || error?.data?.message || 'Đăng nhập OTP thất bại';
      dispatch(loginFailure(errorMessage));
      dispatch(showToast({
        message: errorMessage,
        type: 'error',
      }));
      return { success: false, error: errorMessage };
    }
  };

  // Đặt lại mật khẩu
  const resetPassword = async (token, newPassword) => {
    try {
      await authApi.resetPassword(token, newPassword);
      dispatch(showToast({
        message: 'Đổi mật khẩu thành công',
        type: 'success',
      }));
      navigate('/login');
      return { success: true };
    } catch (error) {
      dispatch(showToast({
        message: error.message || 'Đổi mật khẩu thất bại',
        type: 'error',
      }));
      return { success: false, error: error.message };
    }
  };

  // Đổi mật khẩu
  const changePassword = async (oldPassword, newPassword) => {
    try {
      await authApi.changePassword(oldPassword, newPassword);
      dispatch(showToast({
        message: 'Đổi mật khẩu thành công',
        type: 'success',
      }));
      return { success: true };
    } catch (error) {
      dispatch(showToast({
        message: error.message || 'Đổi mật khẩu thất bại',
        type: 'error',
      }));
      return { success: false, error: error.message };
    }
  };

  return {
    // Trạng thái
    ...auth,
    isAuthenticated,
    user,
    userRole,
    isAdmin,
    hasSubscription,
    
    // Hành động
    login,
    register,
    logout,
    forgotPassword,
    requestOtp,
    loginWithOtp,
    resetPassword,
    changePassword,
  };
};

export default useAuth;