import { useEffect, useRef } from 'react';

// Hook cơ bản để phát hiện click bên ngoài phần tử ref được cung cấp
const useClickOutsideBase = (ref, handler) => {
  useEffect(() => {
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        handler(event);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [ref, handler]);

  return ref;
};

// Hook trả về ref và gọi handler khi click bên ngoài
const useClickOutside = (handler) => {
  const ref = useRef(null);
  return useClickOutsideBase(ref, handler);
};

export { useClickOutside };
export default useClickOutside;
