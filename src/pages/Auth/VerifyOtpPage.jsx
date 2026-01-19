import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Film, KeyRound, Mail, ArrowLeft } from 'lucide-react';
import Input from '../../components/common/Input/Input';
import Button from '../../components/common/Button/Button';
import { useAuth } from '../../hooks/useAuth';
import { validateField } from '../../utils/validation';
import config from '../../config';

const VerifyOtpPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loginWithOtp } = useAuth();

  const email = searchParams.get('email') || '';

  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const emailError = validateField('Email', email, { required: true, email: true });
    const otpError = validateField('OTP', otp, { required: true });

    if (emailError) {
      setError(emailError);
      return;
    }
    if (otpError) {
      setError(otpError);
      return;
    }

    setLoading(true);
    const result = await loginWithOtp(email, otp);
    setLoading(false);

    if (result.success) {
      navigate('/change-password');
    } else {
      setError(result.error || 'Xác thực OTP thất bại');
    }
  };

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
              Nhập mã OTP
            </h2>
            <p className="text-gray-netflix">
              Mã OTP đã gửi tới: <span className="text-white font-medium">{email}</span>
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="Email"
              type="email"
              value={email}
              disabled
              leftIcon={<Mail className="w-5 h-5" />}
              fullWidth
            />

            <Input
              label="Mã OTP"
              type="text"
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value);
                setError('');
              }}
              error={error}
              leftIcon={<KeyRound className="w-5 h-5" />}
              placeholder="Nhập mã 6 số (demo 123456)"
              required
              fullWidth
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={loading}
            >
              Xác nhận và đăng nhập
            </Button>
          </form>

          {/* Back */}
          <div className="mt-6">
            <Link
              to="/forgot-password"
              className="flex items-center justify-center gap-2 text-gray-netflix hover:text-primary transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtpPage;
