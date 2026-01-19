import { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { store } from './store';
import { FilterProvider } from './context/FilterContext';
import { PaymentProvider } from './context/PaymentContext';
import ErrorBoundary from './components/common/ErrorBoundary/ErrorBoundary';
import AppRoutes from './routes';
import { storage } from './utils/storage';
import config from './config';
import authApi from './api/authApi';
import { loginSuccess, logout, selectAuth } from './store/slices/authSlice';
import { initGA, trackPageView } from './utils/gtag';
import { startAutoSyncActivityLogs } from './utils/activityLogger';
import './styles/index.css';

const AuthBootstrapper = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(selectAuth);

  useEffect(() => {
    const bootstrap = async () => {
      const storedToken = storage.get(config.storageKeys.token);
      const storedRefresh = storage.get(config.storageKeys.refreshToken);

      // Nếu không có token hoặc đã có user trong state thì bỏ qua
      if (!storedToken || user) return;

      try {
        const me = await authApi.getCurrentUser();
        const normalizedUser = me?.data?.user || me?.data || me;

        dispatch(
          loginSuccess({
            user: normalizedUser,
            token: storedToken,
            refreshToken: storedRefresh,
          })
        );
      } catch (err) {
        console.error('Auth bootstrap failed:', err?.message);
        dispatch(logout());
      }
    };

    bootstrap();
  }, [dispatch, user]);

  return null;
};

// Google Analytics tracker
const GATracker = () => {
  const location = useLocation();

  useEffect(() => {
    // Initialize GA4 on mount
    const gaId = import.meta.env.VITE_GA_ID;
    if (gaId) {
      initGA(gaId);
    }
  }, []);

  useEffect(() => {
    // Track page views on route change
    trackPageView(location.pathname + location.search);
  }, [location]);

  return null;
};

// Activity Logger initializer
const ActivityLoggerInit = () => {
  useEffect(() => {
    // Start auto-syncing activity logs to backend (every 5 minutes)
    const syncIntervalId = startAutoSyncActivityLogs(300000);
    
    return () => {
      // Cleanup interval on unmount
      if (syncIntervalId) {
        clearInterval(syncIntervalId);
      }
    };
  }, []);

  return null;
};

// React Query client với cấu hình mặc định
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 60 * 1000, // 1 phút
    },
  },
});

function App() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <HelmetProvider>
            <AuthBootstrapper />
            <ActivityLoggerInit />
            <FilterProvider>
              <PaymentProvider>
                <BrowserRouter>
                  <GATracker />
                  <AppRoutes />
                </BrowserRouter>
              </PaymentProvider>
            </FilterProvider>
          </HelmetProvider>
        </QueryClientProvider>
      </Provider>
    </ErrorBoundary>
  );
}

export default App;