import { Film } from 'lucide-react';
import { Link } from 'react-router-dom';
import RegisterForm from '../../components/auth/RegisterForm/RegisterForm';
import config from '../../config';
import { useAuth } from '../../hooks/useAuth';

const RegisterPage = () => {
  const { register, loading } = useAuth();

  const handleRegister = (data) => register(data);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-black px-4 py-12 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-3 mb-8 group">
          <div className="bg-gradient-to-br from-primary to-red-600 p-3 rounded-xl shadow-lg group-hover:shadow-primary/50 transition-all duration-300 group-hover:scale-110">
            <Film className="w-8 h-8 text-white" />
          </div>
          <span className="text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            {config.app.name}
          </span>
        </Link>

        {/* Register Form Card */}
        <div className="bg-dark-lighter/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-700/50 p-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">Tạo tài khoản</h2>
            <p className="text-gray-400">Gia nhập cộng đồng yêu phim của chúng tôi</p>
          </div>
          
          <RegisterForm onSubmit={handleRegister} loading={loading} />
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;