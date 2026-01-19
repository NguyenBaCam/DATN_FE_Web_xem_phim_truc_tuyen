import { useState, useEffect } from 'react';

/**
 * Hook debounce value
 * @param {any} value - Giá trị cần debounce
 * @param {number} delay - Độ trễ (ms)
 * @returns {any} Giá trị đã được debounce
 */
export const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Đặt timeout để cập nhật debouncedValue sau thời gian trễ
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Hàm dọn dẹp: xoá timeout nếu value thay đổi trước khi hết thời gian trễ
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

export default useDebounce;