const Loading = ({ size = 'medium', fullScreen = false }) => {
  const sizes = {
    small: 'w-6 h-6',
    medium: 'w-12 h-12',
    large: 'w-16 h-16',
  };

  const spinner = (
    <div className={`${sizes[size]} border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin`} />
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white bg-opacity-90 flex items-center justify-center z-50">
        <div className="text-center">
          {spinner}
          <p className="mt-4 text-gray-600">Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center p-8">
      {spinner}
    </div>
  );
};

export default Loading;

// Khối shimmer xám cơ bản cho placeholders
export const Skeleton = ({ className = '' }) => (
  <div className={`animate-pulse rounded bg-gray-200 ${className}`} />
);

// Khung xương cho thẻ phim
export const MovieCardSkeleton = () => (
  <div className="w-full">
    <div className="relative overflow-hidden rounded-xl">
      <Skeleton className="h-48 w-full" />
    </div>
    <Skeleton className="mt-3 h-4 w-3/4" />
    <Skeleton className="mt-2 h-3 w-1/2" />
  </div>
);

// Khung xương cho danh sách/lưới phim ngang
export const MovieListSkeleton = ({ count = 6 }) => (
  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
    {Array.from({ length: count }).map((_, idx) => (
      <MovieCardSkeleton key={idx} />
    ))}
  </div>
);
