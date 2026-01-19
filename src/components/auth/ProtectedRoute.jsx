import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Loading from '../common/Loading/Loading';

/**
 * Component bảo vệ tuyến đường (Protected Route)
 * Dùng để chặn truy cập nếu chưa đáp ứng điều kiện (đăng nhập/admin/đăng ký)
 */
const ProtectedRoute = ({ 
  children, 
  requireAuth = true,
  requireAdmin = false,
  requireSubscription = false,
  redirectTo = '/login'
}) => {
  const location = useLocation();
  const { isAuthenticated, isAdmin, hasSubscription, loading } = useAuth();

  // Hiển thị trạng thái tải khi kiểm tra xác thực
  if (loading) {
    return <Loading fullScreen />;
  }

  // Kiểm tra đăng nhập
  if (requireAuth && !isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Kiểm tra quyền admin
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  // Kiểm tra gói đăng ký
  if (requireSubscription && !hasSubscription) {
    return <Navigate to="/pricing" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;