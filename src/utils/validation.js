// Kiểm tra email hợp lệ
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Kiểm tra mật khẩu
export const validatePassword = (password) => {
  if (!password) {
    return { isValid: false, error: 'Mật khẩu là bắt buộc' };
  }
  
  if (password.length < 8) {
    return { isValid: false, error: 'Mật khẩu phải có ít nhất 8 ký tự' };
  }
  
  if (!/(?=.*[a-z])/.test(password)) {
    return { isValid: false, error: 'Mật khẩu phải chứa ít nhất một chữ cái thường' };
  }
  
  if (!/(?=.*[A-Z])/.test(password)) {
    return { isValid: false, error: 'Mật khẩu phải chứa ít nhất một chữ cái hoa' };
  }
  
  if (!/(?=.*\d)/.test(password)) {
    return { isValid: false, error: 'Mật khẩu phải chứa ít nhất một chữ số' };
  }
  
  return { isValid: true };
};

// Kiểm tra số điện thoại
export const validatePhone = (phone) => {
  const phoneRegex = /^[0-9]{10,11}$/;
  return phoneRegex.test(phone.replace(/[\s-]/g, ''));
};

// Kiểm tra URL
export const validateURL = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export default {
  validateEmail,
  validatePassword,
  validatePhone,
  validateURL,
};

// Trình kiểm tra trường nhập chung dùng cho các form
export const validateField = (name, value, options = {}) => {
  // Kiểm tra bắt buộc
  if (options.required && !value) {
    return `${name} là bắt buộc`;
  }

  // Nếu không bắt buộc và giá trị trống thì hợp lệ
  if (!value && !options.required) {
    return '';
  }

  // Kiểm tra email
  if (options.email) {
    if (!validateEmail(value)) {
      return `${name} không hợp lệ`;
    }
  }

  // Kiểm tra mật khẩu
  if (options.password) {
    const result = validatePassword(value);
    if (!result.isValid) {
      return result.error;
    }
  }

  // Kiểm tra độ dài tối thiểu
  if (options.minLength && value.length < options.minLength) {
    return `${name} phải có ít nhất ${options.minLength} ký tự`;
  }

  // Kiểm tra độ dài tối đa
  if (options.maxLength && value.length > options.maxLength) {
    return `${name} không được vượt quá ${options.maxLength} ký tự`;
  }

  // Kiểm tra khớp (dùng cho xác nhận mật khẩu)
  if (options.match !== undefined && value !== options.match) {
    return `${name} không khớp`;
  }

  // Kiểm tra số điện thoại
  if (options.phone && !validatePhone(value)) {
    return `${name} không hợp lệ`;
  }

  // Kiểm tra URL
  if (options.url && !validateURL(value)) {
    return `${name} không hợp lệ`;
  }

  return '';
};
