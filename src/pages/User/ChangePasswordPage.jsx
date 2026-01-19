import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ArrowLeft } from 'lucide-react';
import Input from '../../components/common/Input/Input';
import Button from '../../components/common/Button/Button';
import { useAuth } from '../../hooks/useAuth';
import { validateField } from '../../utils/validation';

const ChangePasswordPage = () => {
  const navigate = useNavigate();
  const { changePassword } = useAuth();
  
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    const currentPasswordError = validateField(
      'Mật khẩu hiện tại',
      formData.currentPassword,
      { required: true }
    );
    if (currentPasswordError) newErrors.currentPassword = currentPasswordError;

    const newPasswordError = validateField(
      'Mật khẩu mới',
      formData.newPassword,
      { required: true, password: true }
    );
    if (newPasswordError) newErrors.newPassword = newPasswordError;

    const confirmPasswordError = validateField(
      'Xác nhận mật khẩu',
      formData.confirmPassword,
      { required: true, match: formData.newPassword }
    );
    if (confirmPasswordError) newErrors.confirmPassword = confirmPasswordError;

    // Check if new password is same as current
    if (formData.newPassword === formData.currentPassword) {
      newErrors.newPassword = 'Mật khẩu mới phải khác mật khẩu hiện tại';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    const result = await changePassword(
      formData.currentPassword,
      formData.newPassword
    );
    setLoading(false);

    if (result.success) {
      // Reset form
      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      // Redirect to profile after 1 second
      setTimeout(() => navigate('/profile'), 1000);
    } else {
      setErrors({ submit: result.error });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate('/profile')}
          className="inline-flex items-center gap-2 text-gray-netflix-light hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Quay lại trang cá nhân</span>
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-primary p-3 rounded-lg">
            <Lock className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Đổi mật khẩu</h1>
            <p className="text-gray-netflix mt-1">
              Cập nhật mật khẩu để bảo vệ tài khoản của bạn
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-dark-lighter rounded-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Current Password */}
            <Input
              label="Mật khẩu hiện tại"
              type="password"
              name="currentPassword"
              value={formData.currentPassword}
              onChange={handleChange}
              error={errors.currentPassword}
              leftIcon={<Lock className="w-5 h-5" />}
              placeholder="Nhập mật khẩu hiện tại"
              required
              fullWidth
            />

            {/* New Password */}
            <Input
              label="Mật khẩu mới"
              type="password"
              name="newPassword"
              value={formData.newPassword}
              onChange={handleChange}
              error={errors.newPassword}
              leftIcon={<Lock className="w-5 h-5" />}
              placeholder="Nhập mật khẩu mới"
              helperText="Tối thiểu 8 ký tự, bao gồm chữ hoa, chữ thường và số"
              required
              fullWidth
            />

            {/* Confirm Password */}
            <Input
              label="Xác nhận mật khẩu mới"
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
              leftIcon={<Lock className="w-5 h-5" />}
              placeholder="Nhập lại mật khẩu mới"
              required
              fullWidth
            />

            {/* Submit Error */}
            {errors.submit && (
              <div className="p-4 bg-red-500/10 border border-red-500 rounded-md">
                <p className="text-sm text-red-500">{errors.submit}</p>
              </div>
            )}

            {/* Password Requirements */}
            <div className="bg-dark rounded-lg p-4">
              <h3 className="text-sm font-semibold text-white mb-2">
                Yêu cầu mật khẩu:
              </h3>
              <ul className="space-y-1 text-sm text-gray-netflix-light">
                <li>• Tối thiểu 8 ký tự</li>
                <li>• Ít nhất 1 chữ hoa (A-Z)</li>
                <li>• Ít nhất 1 chữ thường (a-z)</li>
                <li>• Ít nhất 1 số (0-9)</li>
                <li>• Khác với mật khẩu hiện tại</li>
              </ul>
            </div>

            {/* Submit Button */}
            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                fullWidth
              >
                Đổi mật khẩu
              </Button>
            </div>
          </form>
        </div>

        {/* Security Tips */}
        <div className="mt-6 bg-primary/10 border border-primary rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-3">
            💡 Mẹo bảo mật
          </h3>
          <ul className="space-y-2 text-sm text-gray-netflix-light">
            <li>• Không chia sẻ mật khẩu với bất kỳ ai</li>
            <li>• Sử dụng mật khẩu khác nhau cho các tài khoản khác nhau</li>
            <li>• Thay đổi mật khẩu định kỳ (3-6 tháng)</li>
            <li>• Tránh sử dụng thông tin cá nhân dễ đoán trong mật khẩu</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ChangePasswordPage;