import { useEffect } from 'react';

const Modal = ({ isOpen, onClose, title, children, size = 'medium', isDark = false }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const sizes = {
    small: 'max-w-md',
    medium: 'max-w-2xl',
    large: 'max-w-4xl',
    full: 'max-w-7xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Lớp phủ */}
      <div 
        className="fixed inset-0 bg-black/85 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />
      
      {/* Hộp thoại */}
      <div className={`relative rounded-lg shadow-2xl w-full ${sizes[size]} max-h-[90vh] overflow-y-auto ${
        isDark 
          ? 'bg-dark-light border-2 border-gray-netflix' 
          : 'bg-white'
      }`}>
        {/* Tiêu đề */}
        <div className={`flex items-center justify-between p-6 border-b-2 ${
          isDark ? 'border-gray-netflix' : 'border-gray-200'
        }`}>
          <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {title}
          </h3>
          <button
            onClick={onClose}
            className={`transition-colors ${
              isDark 
                ? 'text-gray-netflix hover:text-white' 
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {/* Nội dung */}
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;

// Component xác nhận (confirm) dạng hộp thoại đơn giản
export const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Xác nhận',
  message = 'Bạn có chắc chắn?',
  confirmText = 'Xác nhận',
  cancelText = 'Hủy',
  variant = 'danger',
  isDark = false,
}) => {
  if (!isOpen) return null;

  const confirmStyles = {
    danger: 'bg-red-600 hover:bg-red-700 text-white',
    primary: 'bg-primary hover:bg-primary-light text-white',
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="small" isDark={isDark}>
      <div className="space-y-6">
        <p className={`leading-relaxed ${isDark ? 'text-gray-netflix' : 'text-gray-700'}`}>{message}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className={`px-4 py-2 rounded-md border ${
              isDark 
                ? 'border-gray-netflix text-gray-netflix hover:bg-dark-light' 
                : 'border-gray-300 text-gray-700 hover:bg-gray-100'
            }`}
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 rounded-md ${confirmStyles[variant] || confirmStyles.danger}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
};
