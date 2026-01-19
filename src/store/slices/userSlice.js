import { createSlice } from '@reduxjs/toolkit';

const userSlice = createSlice({
  name: 'user',
  initialState: {
    profile: {
      data: null,
      loading: false,
      error: null,
    },
    subscription: {
      data: null,
      loading: false,
      error: null,
    },
    stats: {
      data: null,
      loading: false,
      error: null,
    },
  },
  reducers: {
    // Profile
    setProfileLoading: (state, action) => {
      state.profile.loading = action.payload;
    },
    setProfileData: (state, action) => {
      state.profile.data = action.payload;
      state.profile.loading = false;
      state.profile.error = null;
    },
    setProfileError: (state, action) => {
      state.profile.error = action.payload;
      state.profile.loading = false;
    },
    updateProfile: (state, action) => {
      state.profile.data = { ...state.profile.data, ...action.payload };
    },
    
    // Subscription
    setSubscriptionLoading: (state, action) => {
      state.subscription.loading = action.payload;
    },
    setSubscriptionData: (state, action) => {
      state.subscription.data = action.payload;
      state.subscription.loading = false;
      state.subscription.error = null;
    },
    setSubscriptionError: (state, action) => {
      state.subscription.error = action.payload;
      state.subscription.loading = false;
    },
    
    // Stats
    setStatsData: (state, action) => {
      state.stats.data = action.payload;
    },
  },
});

export const {
  setProfileLoading,
  setProfileData,
  setProfileError,
  updateProfile,
  setSubscriptionLoading,
  setSubscriptionData,
  setSubscriptionError,
  setStatsData,
} = userSlice.actions;

// Selectors
export const selectProfile = (state) => state.user.profile;
export const selectSubscription = (state) => state.user.subscription;
export const selectStats = (state) => state.user.stats;

export default userSlice.reducer;