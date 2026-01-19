import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Input from '../../common/Input/Input';
import Button from '../../common/Button/Button';
import { validateEmail, validatePassword } from '../../../utils/validation';

const RegisterForm = ({ onSubmit, loading }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [acceptTerms, setAcceptTerms] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Họ và tên là bắt buộc';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Họ và tên phải có ít nhất 2 ký tự';
    }

    if (!formData.email) {
      newErrors.email = 'Email là bắt buộc';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Định dạng email không hợp lệ';
    }

    const passwordValidation = validatePassword(formData.password);
    if (!passwordValidation.isValid) {
      newErrors.password = passwordValidation.error;
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Mật khẩu xác nhận không khớp';
    }

    if (!acceptTerms) {
      newErrors.terms = 'Bạn phải đồng ý với điều khoản và điều kiện';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validate()) {
      const { confirmPassword: _omit, ...submitData } = formData;
      // Map to backend expectations
      await onSubmit({ ...submitData, fullName: formData.name });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        type="text"
        name="name"
        label="Họ và tên"
        value={formData.name}
        onChange={handleChange}
        error={errors.name}
        placeholder="Nhập họ và tên của bạn"
        required
      />

      <Input
        type="email"
        name="email"
        label="Email"
        value={formData.email}
        onChange={handleChange}
        error={errors.email}
        placeholder="Nhập email của bạn"
        required
      />

      <Input
        type="password"
        name="password"
        label="Mật khẩu"
        value={formData.password}
        onChange={handleChange}
        error={errors.password}
        placeholder="Nhập mật khẩu của bạn"
        required
        showPasswordToggle
      />

      <Input
        type="password"
        name="confirmPassword"
        label="Xác nhận mật khẩu"
        value={formData.confirmPassword}
        onChange={handleChange}
        error={errors.confirmPassword}
        placeholder="Nhập lại mật khẩu của bạn"
        required
        showPasswordToggle
      />

      <div className="pt-2">
        <label className="flex items-start cursor-pointer group">
          <input
            type="checkbox"
            checked={acceptTerms}
            onChange={(e) => {
              setAcceptTerms(e.target.checked);
              if (errors.terms) {
                setErrors((prev) => ({ ...prev, terms: '' }));
              }
            }}
            className="mt-0.5 mr-3 w-4 h-4 rounded border-gray-600 bg-dark-lighter text-primary focus:ring-primary focus:ring-offset-dark cursor-pointer"
          />
          <span className="text-sm text-gray-300 leading-relaxed">
            Tôi đồng ý với{' '}
            <a href="/terms" className="text-primary hover:text-primary-light underline decoration-primary/30 hover:decoration-primary transition-colors">
              Điều khoản dịch vụ
            </a>{' '}
            và{' '}
            <a href="/privacy" className="text-primary hover:text-primary-light underline decoration-primary/30 hover:decoration-primary transition-colors">
              Chính sách bảo mật
            </a>
          </span>
        </label>
        {errors.terms && (
          <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {errors.terms}
          </p>
        )}
      </div>

      <Button 
        type="submit" 
        disabled={loading} 
        variant="primary"
        size="lg"
        fullWidth
        className="mt-6"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Đang tạo tài khoản...
          </span>
        ) : (
          'Đăng ký'
        )}
      </Button>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-700"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-dark-lighter text-gray-400">hoặc</span>
        </div>
      </div>

      <p className="text-center text-sm text-gray-400">
        Đã có tài khoản?{' '}
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="text-primary hover:text-primary-light font-semibold transition-colors inline-flex items-center gap-1 group"
        >
          Đăng nhập ngay
          <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </button>
      </p>
    </form>
  );
};

export default RegisterForm;
