import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import Input from '../../common/Input/Input';
import Button from '../../common/Button/Button';
import { useAuth } from '../../../hooks/useAuth';
import { validateField } from '../../../utils/validation';

const LoginForm = () => {
  const location = useLocation();
  const { login, loading } = useAuth();
  const initialEmail = location.state?.email || '';

  const [formData, setFormData] = useState({
    email: initialEmail,
    password: '',
  });

  const [errors, setErrors] = useState({});
  const [rememberMe, setRememberMe] = useState(false);

  // Get redirect path from location state or default to home
  const from = location.state?.from?.pathname || '/';

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    const emailError = validateField('Email', formData.email, {
      required: true,
      email: true,
    });
    if (emailError) newErrors.email = emailError;

    const passwordError = validateField('Mật khẩu', formData.password, {
      required: true,
      minLength: 6,
    });
    if (passwordError) newErrors.password = passwordError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const result = await login(formData, from);
    
    if (!result.success) {
      setErrors({ submit: result.error });
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="bg-dark-lighter rounded-lg shadow-2xl p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">Đăng nhập</h2>
          <p className="text-gray-netflix">
            Chào mừng bạn quay trở lại với VaPhim
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email Input */}
          <Input
            label="Email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            leftIcon={<Mail className="w-5 h-5" />}
            placeholder="vidu@email.com"
            required
            fullWidth
          />

          {/* Password Input */}
          <Input
            label="Mật khẩu"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            leftIcon={<Lock className="w-5 h-5" />}
            placeholder="••••••••"
            required
            fullWidth
            showPasswordToggle
          />

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-gray-netflix bg-dark-lighter text-primary focus:ring-primary focus:ring-offset-dark"
              />
              <span className="text-sm text-gray-netflix-light">
                Ghi nhớ đăng nhập
              </span>
            </label>

            <Link
              to="/forgot-password"
              className="text-sm text-primary hover:text-primary-light transition-colors"
            >
              Quên mật khẩu?
            </Link>
          </div>

          {/* Submit Error */}
          {errors.submit && (
            <div className="p-3 bg-red-500/10 border border-red-500 rounded-md">
              <p className="text-sm text-red-500">{errors.submit}</p>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={loading}
          >
            Đăng nhập
          </Button>
        </form>

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-dark"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-dark-lighter text-gray-netflix">
              hoặc
            </span>
          </div>
        </div>

        {/* Register Link */}
        <p className="text-center text-gray-netflix">
          Chưa có tài khoản?{' '}
          <Link
            to="/register"
            className="text-primary hover:text-primary-light font-semibold transition-colors"
          >
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginForm;