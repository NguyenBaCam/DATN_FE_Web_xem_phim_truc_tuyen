import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { removeToast } from '../../../store/slices/uiSlice';

const Toast = () => {
  const dispatch = useDispatch();
  const { toasts } = useSelector((state) => state.ui);

  const handleClose = (id) => {
    dispatch(removeToast(id));
  };

  useEffect(() => {
    // Tôn trọng thời lượng từng toast; mặc định 5s để dễ đọc hơn
    const timers = toasts.map((toast) =>
      setTimeout(() => {
        dispatch(removeToast(toast.id));
      }, toast.duration || 5000)
    );

    return () => timers.forEach((timer) => clearTimeout(timer));
  }, [toasts, dispatch]);

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-center rounded-md px-4 py-3 shadow-lg text-white ${
            toast.type === 'success'
              ? 'bg-green-500'
              : toast.type === 'error'
              ? 'bg-red-500'
              : 'bg-blue-500'
          }`}
        >
          <div className="flex-1">
            <p className="font-semibold">{toast.title}</p>
            {toast.message && <p className="text-sm">{toast.message}</p>}
          </div>
          <button
            className="ml-4 text-white hover:text-gray-200"
            onClick={() => handleClose(toast.id)}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
};


// Component bao bọc đơn giản để render danh sách toast; giữ import thống nhất
export const ToastContainer = () => <Toast />;

export default Toast;
