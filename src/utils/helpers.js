// Định dạng thời lượng từ phút sang giờ và phút
export const formatDuration = (minutes) => {
  if (!minutes) return 'N/A';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
};

// Định dạng số có dấu phân tách hàng nghìn (vd: 1000000 -> 1,000,000)
export const formatNumber = (num) => {
  if (!num) return '0';
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

// Cắt ngắn văn bản kèm dấu ...
export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
};

// Lấy năm từ chuỗi ngày
export const getYear = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).getFullYear();
};

// Tính phần trăm điểm đánh giá
export const getRatingPercentage = (rating) => {
  if (!rating) return 0;
  return Math.round((rating / 10) * 100);
};

// Lấy màu đánh giá theo điểm
export const getRatingColor = (rating) => {
  if (rating >= 7) return 'text-green-500';
  if (rating >= 5) return 'text-yellow-500';
  return 'text-red-500';
};

// Hàm debounce (trì hoãn thực thi)
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Hàm throttle (giới hạn tần suất)
export const throttle = (func, limit) => {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

// Tạo ID ngẫu nhiên
export const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Kiểm tra element có trong viewport
export const isInViewport = (element) => {
  const rect = element.getBoundingClientRect();
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
};

// Cuộn lên đầu trang mượt mà
export const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  });
};

// Lấy nhãn chất lượng video
export const getQualityLabel = (quality) => {
  const labels = {
    '360p': 'SD',
    '480p': 'SD',
    '720p': 'HD',
    '1080p': 'Full HD',
    '4k': '4K Ultra HD',
    'auto': 'Tự động',
  };
  return labels[quality] || quality;
};

// Định dạng kích thước tệp
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

// Tạo slug từ chuỗi
export const generateSlug = (str) => {
  if (!str) return '';
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};

// Kiểm tra user có thể xem chất lượng này không
export const canWatchQuality = (quality, userRole, hasSubscription) => {
  const guestQualities = ['360p', '480p'];
  const userQualities = ['360p', '480p', '720p'];
  const subscriberQualities = ['360p', '480p', '720p', '1080p', '4k'];

  if (hasSubscription) {
    return subscriberQualities.includes(quality);
  }
  
  if (userRole === 'user') {
    return userQualities.includes(quality);
  }
  
  return guestQualities.includes(quality);
};

// Phân tích query string thành object
export const parseQueryString = (queryString) => {
  const params = new URLSearchParams(queryString);
  const obj = {};
  for (const [key, value] of params) {
    obj[key] = value;
  }
  return obj;
};

// Tạo query string từ object
export const buildQueryString = (obj) => {
  const params = new URLSearchParams();
  Object.entries(obj).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      params.append(key, value);
    }
  });
  return params.toString();
};