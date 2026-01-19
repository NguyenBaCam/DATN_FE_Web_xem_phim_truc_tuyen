import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';
import Button from '../../components/common/Button/Button';

const NotFoundPage = () => {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        {/* 404 Text */}
        <h1 className="text-9xl font-bold text-primary mb-4">404</h1>
        
        {/* Message */}
        <h2 className="text-3xl font-bold text-white mb-4">
          Trang không tồn tại
        </h2>
        <p className="text-gray-netflix-light mb-8">
          Trang bạn đang tìm kiếm có thể đã bị xóa, đổi tên hoặc tạm thời không khả dụng.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/">
            <Button
              variant="primary"
              leftIcon={<Home className="w-5 h-5" />}
            >
              Về trang chủ
            </Button>
          </Link>
          <Link to="/search">
            <Button
              variant="outline"
              leftIcon={<Search className="w-5 h-5" />}
            >
              Tìm kiếm phim
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;