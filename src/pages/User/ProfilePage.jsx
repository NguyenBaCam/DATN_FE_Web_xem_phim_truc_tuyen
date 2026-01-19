import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  Edit2, 
  LogOut,
  Crown,
  Film,
  Heart,
  Clock,
  History
} from 'lucide-react';
import { logout, updateUserProfile } from '../../store/slices/authSlice';
import userApi from '../../api/userApi';
import Button from '../../components/common/Button/Button';
import Input from '../../components/common/Input/Input';
import Loading from '../../components/common/Loading/Loading';
import Modal from '../../components/common/Modal/Modal';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [stats, setStats] = useState({
    favorites: 0,
    watchLater: 0,
    watchHistory: 0
  });

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    avatar: '',
    subscriptionStatus: 'free',
    emailVerified: false,
    createdAt: null,
    subscriptionEndDate: null
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const normalizeList = (response) => response?.data?.data || response?.data || response || [];

  const formatDate = (dateString) => {
    if (!dateString) return 'Chưa cập nhật';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Chưa cập nhật';
      return date.toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return 'Chưa cập nhật';
    }
  };

  const getMembershipDuration = (createdAt) => {
    if (!createdAt) return 'Thành viên mới';
    try {
      const start = new Date(createdAt);
      const now = new Date();
      const diffTime = Math.abs(now - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays < 30) return `${diffDays} ngày`;
      if (diffDays < 365) return `${Math.floor(diffDays / 30)} tháng`;
      return `${Math.floor(diffDays / 365)} năm`;
    } catch {
      return 'Thành viên mới';
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchUserData();
    fetchUserStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, navigate]);

  const fetchUserData = () => {
    if (user) {
      setFormData({
        fullName: user.fullName || user.username || '',
        email: user.email || '',
        phone: user.phone || '',
        avatar: user.avatar || '',
        subscriptionStatus: user.subscriptionStatus || 'free',
        emailVerified: user.emailVerified || false,
        createdAt: user.createdAt || user.created_at || null,
        subscriptionEndDate: user.subscriptionEndDate || user.subscription_end_date || null
      });
    }
  };

  const fetchUserStats = async () => {
    try {
      const [favs, watchLater, history] = await Promise.all([
        userApi.getFavorites(),
        userApi.getWatchLater(),
        userApi.getWatchHistory()
      ]);
      setStats({
        favorites: normalizeList(favs).length,
        watchLater: normalizeList(watchLater).length,
        watchHistory: normalizeList(history).length
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const response = await userApi.updateProfile(formData);
      
      // Cập nhật Redux store với thông tin mới
      const updatedUser = response.data?.data || response.data;
      dispatch(updateUserProfile(updatedUser));
      
      alert('Cập nhật thông tin thành công!');
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      const errorMsg = error.response?.data?.message || 'Có lỗi xảy ra. Vui lòng thử lại!';
      alert(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('Mật khẩu xác nhận không khớp!');
      return;
    }

    try {
      setLoading(true);
      await userApi.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      alert('Đổi mật khẩu thành công!');
      setShowPasswordModal(false);
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      console.error('Error changing password:', error);
      alert('Có lỗi xảy ra. Vui lòng kiểm tra lại mật khẩu hiện tại!');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  if (!user) return <Loading />;

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary/20 to-purple-600/20 rounded-lg p-8 mb-8">
          <div className="flex flex-col md:flex-row items-center gap-6">
            {/* Avatar */}
            <div className="relative">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-5xl font-bold">
                {formData.avatar ? (
                  <img
                    src={formData.avatar}
                    alt={formData.fullName}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  formData.fullName[0]?.toUpperCase() || 'U'
                )}
              </div>
              {(user.subscriptionStatus === 'premium' || user.isPremium) && (
                <div className="absolute -top-2 -right-2 bg-yellow-500 rounded-full p-2">
                  <Crown className="w-6 h-6 text-white" />
                </div>
              )}
              {user.subscriptionStatus === 'basic' && (
                <div className="absolute -top-2 -right-2 bg-blue-500 rounded-full p-2">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl font-bold mb-2">{formData.fullName || 'Người dùng'}</h1>
              <p className="text-gray-400 mb-4">{formData.email}</p>
              {formData.emailVerified && (
                <span className="inline-flex items-center gap-1 text-green-500 text-sm">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Email đã xác thực
                </span>
              )}
              
              {user.subscriptionStatus === 'premium' && (
                <div className="inline-flex items-center gap-2 bg-yellow-500/20 text-yellow-500 px-4 py-2 rounded-full">
                  <Crown className="w-5 h-5" />
                  <span className="font-semibold">👑 Premium Member</span>
                </div>
              )}
              {user.subscriptionStatus === 'basic' && (
                <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-500 px-4 py-2 rounded-full">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span className="font-semibold">⭐ Basic Member</span>
                </div>
              )}
              {user.subscriptionStatus === 'free' && (
                <div className="inline-flex items-center gap-2 bg-gray-500/20 text-gray-400 px-4 py-2 rounded-full">
                  <User className="w-5 h-5" />
                  <span className="font-semibold">🆓 Free Member</span>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                icon={Edit2}
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? 'Hủy' : 'Sửa'}
              </Button>
              <Button
                variant="outline"
                icon={LogOut}
                onClick={handleLogout}
              >
                Đăng xuất
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar - Stats */}
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="bg-gray-800 rounded-lg p-6">
              <h2 className="text-xl font-bold mb-4">Thống kê</h2>
              
              <div className="space-y-4">
                <button
                  onClick={() => navigate('/favorites')}
                  className="w-full flex items-center justify-between p-4 bg-gray-700 rounded-lg hover:bg-gray-600 transition"
                >
                  <div className="flex items-center gap-3">
                    <Heart className="w-6 h-6 text-red-500" />
                    <span>Yêu thích</span>
                  </div>
                  <span className="font-bold text-xl">{stats.favorites}</span>
                </button>

                <button
                  onClick={() => navigate('/watch-later')}
                  className="w-full flex items-center justify-between p-4 bg-gray-700 rounded-lg hover:bg-gray-600 transition"
                >
                  <div className="flex items-center gap-3">
                    <Clock className="w-6 h-6 text-blue-500" />
                    <span>Xem sau</span>
                  </div>
                  <span className="font-bold text-xl">{stats.watchLater}</span>
                </button>

                <button
                  onClick={() => navigate('/history')}
                  className="w-full flex items-center justify-between p-4 bg-gray-700 rounded-lg hover:bg-gray-600 transition"
                >
                  <div className="flex items-center gap-3">
                    <History className="w-6 h-6 text-green-500" />
                    <span>Lịch sử</span>
                  </div>
                  <span className="font-bold text-xl">{stats.watchHistory}</span>
                </button>
              </div>
            </div>

            {/* Premium Card */}
            {!user.isPremium && (
              <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-lg p-6 border border-yellow-500/30">
                <div className="flex items-center gap-2 mb-4">
                  <Crown className="w-6 h-6 text-yellow-500" />
                  <h3 className="text-xl font-bold">Nâng cấp Premium</h3>
                </div>
                <ul className="space-y-2 mb-4 text-sm">
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    Xem phim không quảng cáo
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    Chất lượng 4K
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    Tải phim offline
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    Ưu tiên hỗ trợ
                  </li>
                </ul>
                <Button 
                  variant="primary" 
                  className="w-full"
                  onClick={() => navigate('/pricing')}
                >
                  Nâng cấp ngay
                </Button>
              </div>
            )}
            
            {/* Hiển thị gói cước hiện tại */}
            {(user.subscriptionStatus === 'basic' || user.subscriptionStatus === 'premium') && (
              <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-lg p-6 border border-blue-500/30">
                <div className="flex items-center gap-2 mb-4">
                  <Crown className="w-6 h-6 text-blue-400" />
                  <h3 className="text-xl font-bold">Gói cước hiện tại</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Gói:</span>
                    <span className="font-bold capitalize text-blue-400">
                      {user.subscriptionStatus === 'basic' ? '⭐ Cơ bản' : '👑 Premium'}
                    </span>
                  </div>
                  {user.subscriptionEndDate && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Hết hạn:</span>
                      <span className="font-semibold">
                        {new Date(user.subscriptionEndDate).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                  )}
                  <div className="mt-4 p-3 bg-gray-700 rounded-lg">
                    <p className="text-sm text-gray-300">
                      {user.subscriptionStatus === 'premium' 
                        ? '✨ Bạn đang sử dụng gói Premium với chất lượng cao nhất!' 
                        : '💎 Nâng cấp lên Premium để trải nghiệm tốt hơn!'}
                    </p>
                  </div>
                  {user.subscriptionStatus === 'basic' && (
                    <Button 
                      variant="primary" 
                      className="w-full mt-2"
                      onClick={() => navigate('/pricing')}
                    >
                      Nâng cấp lên Premium
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            {isEditing ? (
              /* Edit Form */
              <div className="bg-gray-800 rounded-lg p-6">
                <h2 className="text-2xl font-bold mb-6">Chỉnh sửa thông tin</h2>
                <form onSubmit={handleUpdateProfile} className="space-y-4">
                  <Input
                    label="Họ và tên"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    icon={User}
                    placeholder="Nguyễn Văn A"
                    required
                  />
                  
                  <Input
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    icon={Mail}
                    disabled
                    title="Email không thể thay đổi"
                  />
                  
                  <Input
                    label="Số điện thoại"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    icon={Phone}
                    placeholder="0987654321"
                  />
                  
                  <Input
                    label="Avatar URL"
                    name="avatar"
                    value={formData.avatar}
                    onChange={handleInputChange}
                    placeholder="https://example.com/avatar.jpg"
                  />
                  
                  <div className="p-4 bg-gray-700 rounded-lg">
                    <p className="text-sm text-gray-400 mb-2">Trạng thái tài khoản</p>
                    <div className="flex gap-4">
                      <span className="text-yellow-500 font-semibold capitalize">
                        {formData.subscriptionStatus === 'free' && '🆓 Miễn phí'}
                        {formData.subscriptionStatus === 'basic' && '⭐ Cơ bản'}
                        {formData.subscriptionStatus === 'premium' && '👑 Premium'}
                      </span>
                      <span className={formData.emailVerified ? 'text-green-500' : 'text-gray-500'}>
                        {formData.emailVerified ? '✓ Email đã xác thực' : '✗ Email chưa xác thực'}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={loading}
                      className="flex-1"
                    >
                      {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsEditing(false)}
                    >
                      Hủy
                    </Button>
                  </div>
                </form>
              </div>
            ) : (
              /* Profile Info */
              <div className="bg-gray-800 rounded-lg p-6">
                <h2 className="text-2xl font-bold mb-6">Thông tin cá nhân</h2>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-4 bg-gray-700 rounded-lg">
                    <User className="w-5 h-5 text-gray-400" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-400">Họ và tên</p>
                      <p className="font-semibold">{formData.fullName || 'Chưa cập nhật'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-4 bg-gray-700 rounded-lg">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-400">Email</p>
                      <p className="font-semibold">{formData.email}</p>
                    </div>
                  </div>

                  {formData.phone && (
                    <div className="flex items-center gap-3 p-4 bg-gray-700 rounded-lg">
                      <Phone className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-400">Số điện thoại</p>
                        <p className="font-semibold">{formData.phone}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3 p-4 bg-gray-700 rounded-lg">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-400">Ngày tham gia</p>
                      <p className="font-semibold">{formatDate(formData.createdAt)}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Thành viên {getMembershipDuration(formData.createdAt)}
                      </p>
                    </div>
                  </div>

                  {formData.subscriptionEndDate && formData.subscriptionStatus !== 'free' && (
                    <div className="flex items-center gap-3 p-4 bg-gray-700 rounded-lg">
                      <Crown className="w-5 h-5 text-yellow-400" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-400">Gói {formData.subscriptionStatus === 'premium' ? 'Premium' : 'Basic'} đến</p>
                        <p className="font-semibold text-yellow-400">{formatDate(formData.subscriptionEndDate)}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setShowPasswordModal(true)}
                    className="w-full"
                  >
                    Đổi mật khẩu
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      <Modal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        title="Đổi mật khẩu"
      >
        <form onSubmit={handleChangePassword} className="space-y-4">
          <Input
            label="Mật khẩu hiện tại"
            name="currentPassword"
            type="password"
            value={passwordData.currentPassword}
            onChange={handlePasswordChange}
            showPasswordToggle
            required
          />
          
          <Input
            label="Mật khẩu mới"
            name="newPassword"
            type="password"
            value={passwordData.newPassword}
            onChange={handlePasswordChange}
            showPasswordToggle
            required
          />
          
          <Input
            label="Xác nhận mật khẩu mới"
            name="confirmPassword"
            type="password"
            value={passwordData.confirmPassword}
            onChange={handlePasswordChange}
            showPasswordToggle
            required
          />

          <div className="flex gap-3">
            <Button
              type="submit"
              variant="primary"
              disabled={loading}
              className="flex-1"
            >
              {loading ? 'Đang đổi...' : 'Đổi mật khẩu'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowPasswordModal(false)}
            >
              Hủy
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProfilePage;