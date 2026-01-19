import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  maxVisible = 5,
  showFirstLast = true,
  className = '',
}) => {
  // Tính danh sách số trang cần hiển thị
  const getPageNumbers = () => {
    const pages = [];
    const halfVisible = Math.floor(maxVisible / 2);
    
    let startPage = Math.max(1, currentPage - halfVisible);
    let endPage = Math.min(totalPages, currentPage + halfVisible);
    
    // Điều chỉnh khi gần đầu hoặc cuối danh sách trang
    if (currentPage <= halfVisible) {
      endPage = Math.min(totalPages, maxVisible);
    }
    if (currentPage + halfVisible >= totalPages) {
      startPage = Math.max(1, totalPages - maxVisible + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  };

  const pages = getPageNumbers();
  const isFirstPage = currentPage === 1;
  const isLastPage = currentPage === totalPages;

  const buttonBaseStyles = `
    px-3 py-2 rounded-md text-sm font-medium
    transition-all duration-200
    disabled:opacity-50 disabled:cursor-not-allowed
  `;

  const pageButtonStyles = (isActive) => `
    ${buttonBaseStyles}
    ${
      isActive
        ? 'bg-primary text-white'
        : 'bg-dark-lighter text-gray-netflix-light hover:bg-dark hover:text-white'
    }
  `;

  const navButtonStyles = `
    ${buttonBaseStyles}
    bg-dark-lighter text-gray-netflix-light
    hover:bg-dark hover:text-white
    disabled:hover:bg-dark-lighter disabled:hover:text-gray-netflix
  `;

  return (
    <div className={`flex items-center justify-center gap-2 ${className}`}>
      {/* First Page */}
      {showFirstLast && (
        <button
          onClick={() => onPageChange(1)}
          disabled={isFirstPage}
          className={navButtonStyles}
          aria-label="Trang đầu tiên"
        >
          <ChevronsLeft className="w-4 h-4" />
        </button>
      )}

      {/* Previous Page */}
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={isFirstPage}
        className={navButtonStyles}
        aria-label="Trang trước"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      {/* Page Numbers */}
      <div className="flex items-center gap-1">
        {/* Show ellipsis if we're not showing page 1 */}
        {pages[0] > 1 && (
          <>
            <button
              onClick={() => onPageChange(1)}
              className={pageButtonStyles(false)}
            >
              1
            </button>
            {pages[0] > 2 && (
              <span className="px-2 text-gray-netflix">...</span>
            )}
          </>
        )}

        {/* Page Number Buttons */}
        {pages.map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={pageButtonStyles(page === currentPage)}
            aria-label={`Page ${page}`}
            aria-current={page === currentPage ? 'page' : undefined}
          >
            {page}
          </button>
        ))}

        {/* Show ellipsis if we're not showing the last page */}
        {pages[pages.length - 1] < totalPages && (
          <>
            {pages[pages.length - 1] < totalPages - 1 && (
              <span className="px-2 text-gray-netflix">...</span>
            )}
            <button
              onClick={() => onPageChange(totalPages)}
              className={pageButtonStyles(false)}
            >
              {totalPages}
            </button>
          </>
        )}
      </div>

      {/* Next Page */}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={isLastPage}
        className={navButtonStyles}
        aria-label="Trang tiếp theo"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Last Page */}
      {showFirstLast && (
        <button
          onClick={() => onPageChange(totalPages)}
          disabled={isLastPage}
          className={navButtonStyles}
          aria-label="Trang cuối cùng"
        >
          <ChevronsRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

// Component thông tin phân trang đơn giản
export const PaginationInfo = ({ currentPage, totalItems, itemsPerPage }) => {
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="text-sm text-gray-netflix-light text-center">
      Hiển thị <span className="font-semibold text-white">{startItem}</span> -{' '}
      <span className="font-semibold text-white">{endItem}</span> trong tổng số{' '}
      <span className="font-semibold text-white">{totalItems}</span> kết quả
    </div>
  );
};

export default Pagination;