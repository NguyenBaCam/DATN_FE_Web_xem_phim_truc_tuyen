import { useAuth } from '../../hooks/useAuth';
import Loading from '../common/Loading/Loading';

/**
 * Component tuyến đường không bắt buộc đăng nhập (Optional Auth Route)
 * Cho phép cả khách (guest) và người dùng đã đăng nhập truy cập
 * Không chuyển hướng (redirect) khách; chỉ kiểm tra trạng thái xác thực
 */
const OptionalAuthRoute = ({ children }) => {
  const { loading } = useAuth();

  // Hiển thị trạng thái tải khi kiểm tra xác thực
  if (loading) {
    return <Loading fullScreen />;
  }

  // Luôn hiển thị children - không yêu cầu xác thực
  // Khách và người dùng đã đăng nhập đều được phép truy cập
  return children;
};

export default OptionalAuthRoute;
