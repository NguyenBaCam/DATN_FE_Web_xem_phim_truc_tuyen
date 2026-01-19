import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Film, Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import Input from '../../components/common/Input/Input';
import Button from '../../components/common/Button/Button';
import { useAuth } from '../../hooks/useAuth';
import { validateField } from '../../utils/validation';
import config from '../../config';

const ForgotPasswordPage = () => {
  const { requestOtp } = useAuth();
  
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate email
    const emailError = validateField('Email', email, {
      required: true,
      email: true,
    });

    if (emailError) {
      setError(emailError);
      return;
    }

    setLoading(true);
    setError('');

    const result = await requestOtp(email);
    setLoading(false);

    if (result.success) {
      setSuccess(true);
    } else {
      setError(result.error);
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
          {!success ? (
            <>
              {/* Header */}
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">
                  Đăng nhập bằng OTP
                </h2>
                <p className="text-gray-netflix">
                  Nhập email để nhận mã OTP
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                <Input
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  error={error}
                  leftIcon={<Mail className="w-5 h-5" />}
                  placeholder="vidu@email.com"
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
                  Gửi mã OTP qua email
                </Button>
              </form>

              {/* Back to Login */}
              <div className="mt-6">
                <Link
                  to="/login"
                  className="flex items-center justify-center gap-2 text-gray-netflix hover:text-primary transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Quay lại đăng nhập</span>
                </Link>
              </div>
            </>
          ) : (
            // Success State
            <div className="text-center py-8">
              <div className="bg-green-500/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-green-500" />
              </div>

              <h2 className="text-2xl font-bold text-white mb-3">
                Kiểm tra email của bạn
              </h2>
              
              <p className="text-gray-netflix-light mb-6">
                Mã OTP (demo là 123456) đã được gửi đến email:
                <br />
                <span className="text-white font-medium">{email}</span>
                <br />
                Sau khi xác thực OTP, bạn sẽ được chuyển đến trang đổi mật khẩu.
              </p>

              <div className="bg-dark rounded-lg p-4 mb-6 text-left">
                <p className="text-sm text-gray-netflix-light">
                  <strong className="text-white">Lưu ý:</strong>
                  <br />• Mã OTP demo: 123456
                  <br />• Kiểm tra thư mục spam nếu không thấy email
                  <br />• Sau khi nhận mã, nhập ở bước tiếp theo
                </p>
              </div>

              <Link to={`/verify-otp?email=${encodeURIComponent(email)}`}>
                <Button variant="primary" fullWidth>
                  Nhập mã OTP
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;