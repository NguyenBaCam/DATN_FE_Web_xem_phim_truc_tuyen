/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Film, Lock, CheckCircle, AlertCircle } from 'lucide-react';
import Input from '../../components/common/Input/Input';
import Button from '../../components/common/Button/Button';
import { useAuth } from '../../hooks/useAuth';
import { validateField } from '../../utils/validation';
import config from '../../config';

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { resetPassword } = useAuth();
  
  const token = searchParams.get('token');
  
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [invalidToken, setInvalidToken] = useState(false);

  useEffect(() => {
    if (!token) {
      setInvalidToken(true);
    }
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    const passwordError = validateField('Mật khẩu', formData.password, {
      required: true,
      password: true,
    });
    if (passwordError) newErrors.password = passwordError;

    const confirmPasswordError = validateField(
      'Xác nhận mật khẩu',
      formData.confirmPassword,
      { required: true, match: formData.password }
    );
    if (confirmPasswordError) newErrors.confirmPassword = confirmPasswordError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    const result = await resetPassword(token, formData.password);
    setLoading(false);

    if (result.success) {
      setSuccess(true);
      // Redirect to login after 3 seconds
      setTimeout(() => navigate('/login'), 3000);
    } else {
      if (result.error.includes('token')) {
        setInvalidToken(true);
      } else {
        setErrors({ submit: result.error });
      }
    }
  };

  // Invalid Token State
  if (invalidToken) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark via-dark-lighter to-dark px-4 py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="flex items-center justify-center gap-2 mb-8">
            <div className="bg-primary p-3 rounded-lg">
              <Film className="w-8 h-8 text-white" />
            </div>
            <span className="text-3xl font-bold text-white">
              {config.app.name}
            </span>
          </Link>

          <div className="bg-dark-lighter rounded-lg shadow-2xl p-8 text-center">
            <div className="bg-red-500/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-12 h-12 text-red-500" />
            </div>

            <h2 className="text-2xl font-bold text-white mb-3">
              Link không hợp lệ
            </h2>
            
            <p className="text-gray-netflix-light mb-6">
              Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.
              Vui lòng thử lại.
            </p>

            <Link to="/forgot-password">
              <Button variant="primary" fullWidth>
                Gửi lại link
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Success State
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark via-dark-lighter to-dark px-4 py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="flex items-center justify-center gap-2 mb-8">
            <div className="bg-primary p-3 rounded-lg">
              <Film className="w-8 h-8 text-white" />
            </div>
            <span className="text-3xl font-bold text-white">
              {config.app.name}
            </span>
          </Link>

          <div className="bg-dark-lighter rounded-lg shadow-2xl p-8 text-center">
            <div className="bg-green-500/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-12 h-12 text-green-500" />
            </div>

            <h2 className="text-2xl font-bold text-white mb-3">
              Đổi mật khẩu thành công!
            </h2>
            
            <p className="text-gray-netflix-light mb-6">
              Mật khẩu của bạn đã được đặt lại thành công.
              <br />
              Đang chuyển hướng đến trang đăng nhập...
            </p>

            <Link to="/login">
              <Button variant="primary" fullWidth>
                Đăng nhập ngay
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Reset Password Form
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark via-dark-lighter to-dark px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="bg-primary p-3 rounded-lg">
            <Film className="w-8 h-8 text-white" />
          </div>
          <span className="text-3xl font-bold text-white">
            {config.app.name}
          </span>
        </Link>

        <div className="bg-dark-lighter rounded-lg shadow-2xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">
              Đặt lại mật khẩu
            </h2>
            <p className="text-gray-netflix">
              Nhập mật khẩu mới cho tài khoản của bạn
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="Mật khẩu mới"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              leftIcon={<Lock className="w-5 h-5" />}
              placeholder="••••••••"
              helperText="Tối thiểu 8 ký tự"
              required
              fullWidth
            />

            <Input
              label="Xác nhận mật khẩu"
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
              leftIcon={<Lock className="w-5 h-5" />}
              placeholder="••••••••"
              required
              fullWidth
            />

            {/* Submit Error */}
            {errors.submit && (
              <div className="p-3 bg-red-500/10 border border-red-500 rounded-md">
                <p className="text-sm text-red-500">{errors.submit}</p>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={loading}
            >
              Đặt lại mật khẩu
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;