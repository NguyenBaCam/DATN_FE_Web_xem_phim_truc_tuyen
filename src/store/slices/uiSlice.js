import { createSlice } from '@reduxjs/toolkit';
import { generateId } from '../../utils/helpers';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    // Toast notifications
    toasts: [],
    
    // Global loading state
    loading: false,
    
    // Modal state
    modal: {
      isOpen: false,
      type: null,
      data: null,
    },
    
    // Sidebar state (for mobile)
    sidebarOpen: false,
    
    // Theme
    theme: 'dark',
  },
  reducers: {
    // Toast actions
    showToast: (state, action) => {
      const toast = {
        id: generateId(),
        message: action.payload.message,
        type: action.payload.type || 'info',
        duration: action.payload.duration || 3000,
        position: action.payload.position || 'top-right',
      };
      state.toasts.push(toast);
    },
    
    removeToast: (state, action) => {
      state.toasts = state.toasts.filter((toast) => toast.id !== action.payload);
    },
    
    clearToasts: (state) => {
      state.toasts = [];
    },
    
    // Loading actions
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    
    // Modal actions
    openModal: (state, action) => {
      state.modal = {
        isOpen: true,
        type: action.payload.type,
        data: action.payload.data,
      };
    },
    
    closeModal: (state) => {
      state.modal = {
        isOpen: false,
        type: null,
        data: null,
      };
    },
    
    // Sidebar actions
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload;
    },
    
    // Theme actions
    setTheme: (state, action) => {
      state.theme = action.payload;
    },
    
    toggleTheme: (state) => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
    },
  },
});

export const {
  showToast,
  removeToast,
  clearToasts,
  setLoading,
  openModal,
  closeModal,
  toggleSidebar,
  setSidebarOpen,
  setTheme,
  toggleTheme,
} = uiSlice.actions;

// Selectors
export const selectToasts = (state) => state.ui.toasts;
export const selectLoading = (state) => state.ui.loading;
export const selectModal = (state) => state.ui.modal;
export const selectSidebarOpen = (state) => state.ui.sidebarOpen;
export const selectTheme = (state) => state.ui.theme;

export default uiSlice.reducer;