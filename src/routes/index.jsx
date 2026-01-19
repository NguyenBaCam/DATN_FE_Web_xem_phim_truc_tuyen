import { Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import OptionalAuthRoute from '../components/auth/OptionalAuthRoute';
import Loading from '../components/common/Loading/Loading';

// Bố cục
import MainLayout from '../components/layout/MainLayout';

// Trang công khai
import HomePage from '../pages/Home/HomePage';
import MovieDetailPage from '../pages/Movie/MovieDetailPage';
import MovieListPage from '../pages/Movie/MovieListPage';
import MoviesPage from '../pages/Movie/MoviesPage';
import TVShowsPage from '../pages/Movie/TVShowsPage';
import MovieListByGenrePage from '../pages/Movie/MovieListByGenrePage';
import MovieListByCountryPage from '../pages/Movie/MovieListByCountryPage';
import SearchResultPage from '../pages/Movie/SearchResultPage';
import GenrePage from '../pages/Genre/GenrePage';
import GenresPage from '../pages/Genre/GenresPage';
import CountriesPage from '../pages/Movie/CountriesPage';
import SchedulePage from '../pages/Movie/SchedulePage';
import PersonDetailPage from '../pages/Person/PersonDetailPage';
import NowPlayingPage from '../pages/Movie/NowPlayingPage';
import PopularPage from '../pages/Movie/PopularPage';
import TopRatedPage from '../pages/Movie/TopRatedPage';
import UpcomingPage from '../pages/Movie/UpcomingPage';

// Trang xác thực
import LoginPage from '../pages/Auth/LoginPage';
import RegisterPage from '../pages/Auth/RegisterPage';
import ForgotPasswordPage from '../pages/Auth/ForgotPasswordPage';
import ResetPasswordPage from '../pages/Auth/ResetPasswordPage';
import VerifyOtpPage from '../pages/Auth/VerifyOtpPage';

// Trang người dùng (Bảo vệ) - Tải lười
const MovieWatchPage = lazy(() => import('../pages/Movie/MovieWatchPage'));
const ProfilePage = lazy(() => import('../pages/User/ProfilePage'));
const ChangePasswordPage = lazy(() => import('../pages/User/ChangePasswordPage'));
const FavoritesPage = lazy(() => import('../pages/User/FavoritesPage'));
const WatchLaterPage = lazy(() => import('../pages/User/WatchLaterPage'));
const WatchHistoryPage = lazy(() => import('../pages/User/WatchHistoryPage'));
const NotificationCenter = lazy(() => import('../pages/User/NotificationCenter'));

// Trang gói đăng ký - Tải lười
const PricingPage = lazy(() => import('../pages/Subscription/PricingPage'));
const PaymentPage = lazy(() => import('../pages/Subscription/PaymentPage'));
const PaymentResultPage = lazy(() => import('../pages/Subscription/PaymentResultPage'));

// Trang admin (Bảo vệ) - Tải lười
const DashboardPage = lazy(() => import('../admin/pages/DashboardPage'));
const UserManagementPage = lazy(() => import('../admin/pages/UserManagementPage'));
const MovieManagementPage = lazy(() => import('../admin/pages/MovieManagementPages'));
const CommentManagementPage = lazy(() => import('../admin/pages/CommentManagementPages'));
const SubscriptionManagementPage = lazy(() => import('../admin/pages/SubscriptionManagementPage'));
const PlanManagementPage = lazy(() => import('../admin/pages/PlanManagementPage'));
const MovieDetailManagementPage = lazy(() => import('../admin/pages/MovieDetailManagementPage'));
const CategoryManagementPage = lazy(() => import('../admin/pages/CategoryManagementPage'));
const MovieCreateEditPage = lazy(() => import('../admin/pages/MovieCreateEditPage'));
const MovieFormPage = lazy(() => import('../admin/pages/movie/MovieFormPage'));
const ActivityLogPage = lazy(() => import('../admin/pages/ActivityLogPage'));
const NotificationPage = lazy(() => import('../admin/pages/NotificationPage'));
const NotificationSendPage = lazy(() => import('../admin/pages/NotificationSendPage'));
const ReportPage = lazy(() => import('../admin/pages/ReportPage'));

// Trang khác
import NotFoundPage from '../pages/NotFound/NotFoundPage';

// Component dự phòng tải lười
const LazyLoadFallback = () => <Loading fullScreen />;

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<MainLayout><HomePage /></MainLayout>} />
      <Route path="/movies" element={<MainLayout><MoviesPage /></MainLayout>} />
      <Route path="/tv-shows" element={<MainLayout><TVShowsPage /></MainLayout>} />
      <Route path="/movie/:id" element={<MainLayout><MovieDetailPage /></MainLayout>} />
      <Route path="/movies/genre/:genreId" element={<MainLayout><MovieListByGenrePage /></MainLayout>} />
      <Route path="/tv-shows/genre/:genreId" element={<MainLayout><MovieListByGenrePage /></MainLayout>} />
      <Route path="/movies/country/:countryCode" element={<MainLayout><MovieListByCountryPage /></MainLayout>} />
      <Route path="/tv-shows/country/:countryCode" element={<MainLayout><MovieListByCountryPage /></MainLayout>} />
      <Route path="/search" element={<MainLayout><SearchResultPage /></MainLayout>} />
      <Route path="/genre/:id" element={<MainLayout><GenrePage /></MainLayout>} />
      <Route path="/genres" element={<MainLayout><GenresPage /></MainLayout>} />
      <Route path="/countries" element={<MainLayout><CountriesPage /></MainLayout>} />
      <Route path="/schedule" element={<MainLayout><SchedulePage /></MainLayout>} />
      <Route path="/person/:id" element={<MainLayout><PersonDetailPage /></MainLayout>} />
      <Route path="/trending" element={<MainLayout><MovieListPage type="trending" /></MainLayout>} />
      <Route path="/movies/now-playing" element={<MainLayout><NowPlayingPage /></MainLayout>} />
      <Route path="/movies/popular" element={<MainLayout><PopularPage /></MainLayout>} />
      <Route path="/movies/top-rated" element={<MainLayout><TopRatedPage /></MainLayout>} />
      <Route path="/movies/upcoming" element={<MainLayout><UpcomingPage /></MainLayout>} />
      <Route path="/pricing" element={<MainLayout><Suspense fallback={<LazyLoadFallback />}><PricingPage /></Suspense></MainLayout>} />

      {/* Auth Routes */}
      <Route path="/login" element={<MainLayout hideHeader hideFooter><LoginPage /></MainLayout>} />
      <Route path="/register" element={<MainLayout hideHeader hideFooter><RegisterPage /></MainLayout>} />
      <Route path="/forgot-password" element={<MainLayout hideHeader hideFooter><ForgotPasswordPage /></MainLayout>} />
      <Route path="/verify-otp" element={<MainLayout hideHeader hideFooter><VerifyOtpPage /></MainLayout>} />
      <Route path="/reset-password" element={<MainLayout hideHeader hideFooter><ResetPasswordPage /></MainLayout>} />

      {/* Protected User Routes */}
      {/* /watch/:id - Allow both guest and authenticated users */}
      <Route
        path="/watch/:id"
        element={
          <OptionalAuthRoute>
            <MainLayout>
              <Suspense fallback={<LazyLoadFallback />}>
                <MovieWatchPage />
              </Suspense>
            </MainLayout>
          </OptionalAuthRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Suspense fallback={<LazyLoadFallback />}>
                <ProfilePage />
              </Suspense>
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/change-password"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Suspense fallback={<LazyLoadFallback />}>
                <ChangePasswordPage />
              </Suspense>
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/favorites"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Suspense fallback={<LazyLoadFallback />}>
                <FavoritesPage />
              </Suspense>
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/watch-later"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Suspense fallback={<LazyLoadFallback />}>
                <WatchLaterPage />
              </Suspense>
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/history"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Suspense fallback={<LazyLoadFallback />}>
                <WatchHistoryPage />
              </Suspense>
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Suspense fallback={<LazyLoadFallback />}>
                <NotificationCenter />
              </Suspense>
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* Subscription Routes */}
      <Route
        path="/payment"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Suspense fallback={<LazyLoadFallback />}>
                <PaymentPage />
              </Suspense>
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/payment/result"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Suspense fallback={<LazyLoadFallback />}>
                <PaymentResultPage />
              </Suspense>
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute requireAdmin>
            <Suspense fallback={<LazyLoadFallback />}>
              <DashboardPage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute requireAdmin>
            <Suspense fallback={<LazyLoadFallback />}>
              <UserManagementPage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/movies"
        element={
          <ProtectedRoute requireAdmin>
            <Suspense fallback={<LazyLoadFallback />}>
              <MovieManagementPage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/movies/create"
        element={
          <ProtectedRoute requireAdmin>
            <Suspense fallback={<LazyLoadFallback />}>
              <MovieFormPage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/movies/edit/:id"
        element={
          <ProtectedRoute requireAdmin>
            <Suspense fallback={<LazyLoadFallback />}>
              <MovieFormPage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/movies/:id"
        element={
          <ProtectedRoute requireAdmin>
            <Suspense fallback={<LazyLoadFallback />}>
              <MovieDetailManagementPage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/comments"
        element={
          <ProtectedRoute requireAdmin>
            <Suspense fallback={<LazyLoadFallback />}>
              <CommentManagementPage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/subscriptions"
        element={
          <ProtectedRoute requireAdmin>
            <Suspense fallback={<LazyLoadFallback />}>
              <SubscriptionManagementPage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/plans"
        element={
          <ProtectedRoute requireAdmin>
            <Suspense fallback={<LazyLoadFallback />}>
              <PlanManagementPage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/categories"
        element={
          <ProtectedRoute requireAdmin>
            <Suspense fallback={<LazyLoadFallback />}>
              <CategoryManagementPage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/activity-logs"
        element={
          <ProtectedRoute requireAdmin>
            <Suspense fallback={<LazyLoadFallback />}>
              <ActivityLogPage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/notifications"
        element={
          <ProtectedRoute requireAdmin>
            <Suspense fallback={<LazyLoadFallback />}>
              <NotificationPage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/notifications/send"
        element={
          <ProtectedRoute requireAdmin>
            <Suspense fallback={<LazyLoadFallback />}>
              <NotificationSendPage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <ProtectedRoute requireAdmin>
            <Suspense fallback={<LazyLoadFallback />}>
              <ReportPage />
            </Suspense>
          </ProtectedRoute>
        }
      />

      {/* 404 Page */}
      <Route path="/404" element={<MainLayout><NotFoundPage /></MainLayout>} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
};

export default AppRoutes;