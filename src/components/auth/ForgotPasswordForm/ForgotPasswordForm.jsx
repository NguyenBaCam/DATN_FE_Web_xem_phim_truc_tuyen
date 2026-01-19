import { useState } from 'react';
import Input from '../../common/Input/Input';
import Button from '../../common/Button/Button';
import { validateEmail } from '../../../utils/validation';

const ForgotPasswordForm = ({ onSubmit, loading }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      setError('Email là bắt buộc');
      return;
    }
    
    if (!validateEmail(email)) {
      setError('Định dạng email không hợp lệ');
      return;
    }

    await onSubmit(email);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="text-center mb-6">
        <p className="text-gray-600">
          Nhập địa chỉ email của bạn và chúng tôi sẽ gửi cho bạn link để đặt lại mật khẩu.
        </p>
      </div>

      <Input
        type="email"
        name="email"
        label="Email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setError('');
        }}
        error={error}
        placeholder="Nhập email của bạn"
        required
      />

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Đang gửi...' : 'Gửi link đặt lại mật khẩu'}
      </Button>
    </form>
  );
};

export default ForgotPasswordForm;
