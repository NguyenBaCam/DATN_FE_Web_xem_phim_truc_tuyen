import authApi from '../../api/authApi';
import {
  loginStart,
  loginSuccess,
  loginFailure,
  registerStart,
  registerSuccess,
  registerFailure,
  updateUserProfile,
  updateSubscription,
} from '../slices/authSlice';
import { showToast } from '../slices/uiSlice';

// Login thunk
export const loginUser = (credentials, redirectPath = '/') => async (dispatch) => {
  dispatch(loginStart());
  try {
    const response = await authApi.login(credentials);
    const user = response?.data?.user;
    const accessToken = response?.data?.accessToken;
    const normalizedUser = {
      ...user,
      name: user?.fullName || user?.name || user?.email,
    };

    dispatch(loginSuccess({
      user: normalizedUser,
      token: accessToken,
    }));
    
    dispatch(showToast({
      message: `Xin chào ${normalizedUser.name || 'bạn'}!`,
      type: 'success',
    }));
    
    return { success: true, redirectPath };
  } catch (error) {
    const errorMessage = error?.message || error?.data?.message || 'Đăng nhập thất bại';
    dispatch(loginFailure(errorMessage));
    dispatch(showToast({
      message: errorMessage,
      type: 'error',
    }));
    return { success: false, error: errorMessage };
  }
};

// Register thunk
export const registerUser = (userData) => async (dispatch) => {
  dispatch(registerStart());
  try {
    await authApi.register(userData);

    dispatch(registerSuccess());
    dispatch(showToast({
      message: 'Đăng ký thành công! Vui lòng đăng nhập để tiếp tục.',
      type: 'success',
    }));

    return { success: true, redirectTo: '/login', email: userData.email };
  } catch (error) {
    dispatch(registerFailure(error.message || 'Đăng ký thất bại'));
    dispatch(showToast({
      message: error.message || 'Đăng ký thất bại',
      type: 'error',
    }));
    return { success: false, error: error.message };
  }
};

// Refresh user data
export const refreshUserData = () => async (dispatch) => {
  try {
    const response = await authApi.getCurrentUser();
    dispatch(updateUserProfile(response.user));
  } catch (error) {
    console.error('Error refreshing user data:', error);
  }
};

// Check and update subscription status
export const checkSubscriptionStatus = () => async (dispatch) => {
  try {
    const response = await authApi.getCurrentUser();
    if (response.user.subscription) {
      dispatch(updateSubscription(response.user.subscription));
    }
  } catch (error) {
    console.error('Error checking subscription:', error);
  }
};