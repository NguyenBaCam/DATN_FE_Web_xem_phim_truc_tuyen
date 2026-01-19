// Hook tiện ích để truy cập PaymentContext trong toàn bộ ứng dụng.
// Sử dụng để lấy các state/hàm liên quan đến thanh toán từ Provider.
import { useContext } from 'react';
import PaymentContext from './PaymentContext';

// Trả về giá trị context từ `PaymentProvider`.
// Lưu ý: Hook này chỉ sử dụng được bên trong cây component có `PaymentProvider` bao bọc.
export const usePayment = () => {
  // Lấy giá trị context hiện tại từ React.
  const context = useContext(PaymentContext);
  // Nếu không có Provider bao quanh, bắn lỗi để dev biết cấu hình chưa đúng.
  if (!context) {
    // Thông điệp lỗi: yêu cầu đặt component bên trong `PaymentProvider`.
    throw new Error('usePayment must be used within PaymentProvider');
  }
  // Trả ra toàn bộ giá trị/thao tác liên quan đến thanh toán.
  return context;
};
