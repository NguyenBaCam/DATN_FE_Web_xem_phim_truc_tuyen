import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Hook để implement infinite scroll
 * @param {function} fetchMore - Function để fetch thêm data
 * @param {boolean} hasMore - Có còn data để fetch không
 * @param {boolean} loading - Đang loading hay không
 * @returns {ref} Ref object để attach vào sentinel element
 */
export const useInfiniteScroll = (fetchMore, hasMore, loading) => {
  const [page, setPage] = useState(1);
  const observerRef = useRef(null);
  const sentinelRef = useRef(null);

  // Callback khi phần tử sentinel xuất hiện trong viewport
  const handleObserver = useCallback(
    (entries) => {
      const target = entries[0];
      if (target.isIntersecting && hasMore && !loading) {
        setPage((prev) => prev + 1);
      }
    },
    [hasMore, loading]
  );

  // Thiết lập IntersectionObserver để theo dõi sentinel
  useEffect(() => {
    const options = {
      root: null, // Khung nhìn hiện tại (viewport)
      rootMargin: '100px', // Tải trước khi chạm 100px
      threshold: 0.1,
    };

    observerRef.current = new IntersectionObserver(handleObserver, options);

    const currentSentinel = sentinelRef.current;
    if (currentSentinel) {
      observerRef.current.observe(currentSentinel);
    }

    return () => {
      if (observerRef.current && currentSentinel) {
        observerRef.current.unobserve(currentSentinel);
      }
    };
  }, [handleObserver]);

  // Tải thêm dữ liệu mỗi khi số trang thay đổi
  useEffect(() => {
    if (page > 1) {
      fetchMore(page);
    }
  }, [page, fetchMore]);

  // Đặt lại số trang về 1
  const reset = useCallback(() => {
    setPage(1);
  }, []);

  return { sentinelRef, page, reset };
};

export default useInfiniteScroll;