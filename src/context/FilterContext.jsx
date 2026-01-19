import { useState, useEffect, useCallback } from 'react';
import { FilterContext } from './FilterContextCreate';
import tmdbApi from '../api/tmdbApi';

const DEFAULT_FILTERS = {
  genreId: '',
  country: '',
  year: '',
  sortBy: 'popularity.desc',
  minRating: 0,
  ageRating: '',
};

const POPULAR_COUNTRIES = [
  { code: 'US', name: 'Mỹ' },
  { code: 'KR', name: 'Hàn Quốc' },
  { code: 'JP', name: 'Nhật Bản' },
  { code: 'CN', name: 'Trung Quốc' },
  { code: 'GB', name: 'Anh' },
  { code: 'FR', name: 'Pháp' },
  { code: 'DE', name: 'Đức' },
  { code: 'VN', name: 'Việt Nam' },
  { code: 'TH', name: 'Thái Lan' },
  { code: 'IN', name: 'Ấn Độ' },
  { code: 'ES', name: 'Tây Ban Nha' },
  { code: 'IT', name: 'Ý' },
];

export const FilterProvider = ({ children }) => {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [genres, setGenres] = useState([]);
  const [countries] = useState(POPULAR_COUNTRIES);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Tải danh sách thể loại ngay khi khởi tạo Provider
  useEffect(() => {
    const fetchGenres = async () => {
      try {
        setIsLoading(true);
        const [movieGenres, tvGenres] = await Promise.all([
          tmdbApi.getMovieGenres(),
          tmdbApi.getTVGenres(),
        ]);

        // Gộp thể loại phim & TV, loại trùng, sắp xếp theo tên (A-Z)
        const allGenresMap = new Map();
        [...(movieGenres.genres || []), ...(tvGenres.genres || [])].forEach(genre => {
          if (!allGenresMap.has(genre.id)) {
            allGenresMap.set(genre.id, genre);
          }
        });

        const mergedGenres = Array.from(allGenresMap.values())
          .sort((a, b) => a.name.localeCompare(b.name));
        
        setGenres(mergedGenres);
        setError(null);
      } catch (err) {
        console.error('Lỗi tải thể loại:', err);
        setError('Không thể tải danh sách thể loại');
      } finally {
        setIsLoading(false);
      }
    };

    fetchGenres();
  }, []);

  // Cập nhật một trường lọc theo khoá
  const updateFilter = useCallback((key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  // Cập nhật nhiều trường lọc cùng lúc
  const updateMultipleFilters = useCallback((newFilters) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters,
    }));
  }, []);

  // Đặt lại bộ lọc về giá trị mặc định
  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  // Kiểm tra xem hiện có bộ lọc nào đang áp dụng hay không
  const hasActiveFilters = useCallback(() => {
    return Object.entries(filters).some(([key, value]) => {
      if (key === 'sortBy') return value !== 'popularity.desc';
      if (key === 'minRating') return value !== 0;
      return value !== '';
    });
  }, [filters]);

  const value = {
    // Trạng thái
    filters,
    genres,
    countries,
    isLoading,
    error,

    // Phương thức
    updateFilter,
    updateMultipleFilters,
    resetFilters,
    hasActiveFilters,

    // Hằng số
    DEFAULT_FILTERS,
  };

  return (
    <FilterContext.Provider value={value}>
      {children}
    </FilterContext.Provider>
  );
};
