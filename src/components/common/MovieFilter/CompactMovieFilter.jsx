import { useState, useEffect } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { useFilter } from '../../../context/useFilter';

/**
 * Compact, reusable filter component
 * Lazy evaluation: filters are only applied when user clicks "Apply"
 * Multi-select support for genres
 */
const CompactMovieFilter = ({ 
  filters, 
  onFilterApply, // Called when user clicks apply button
  genres = [],
  showCountry = true,
  showGenre = true,
  showYear = true,
  showRating = true,
  showSort = true,
  showMovieType = false, // Thêm option để hiển thị loại phim
}) => {
  const { countries } = useFilter();
  
  // Temporary filter state (not applied until user clicks button)
  const [tempFilters, setTempFilters] = useState(filters);
  const [isOpen, setIsOpen] = useState(false);

  // Sync tempFilters when filters from parent changes
  useEffect(() => {
    setTempFilters(filters);
  }, [filters]);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 30 }, (_, i) => currentYear - i);

  const countryOptions = [
    { code: '', name: 'Tất cả' },
    ...countries,
  ];

  const ratings = [
    { value: '', label: 'Tất cả', min: null, max: null },
    { value: 'p', label: 'P', min: 0, max: 10 },
    { value: 'k', label: 'K', min: 0, max: 10 },
    { value: 't13', label: 'T13', min: 6, max: 10 },
    { value: 't16', label: 'T16', min: 7, max: 10 },
    { value: 't18', label: 'T18', min: 8, max: 10 },
  ];

  const sortOptions = [
    { value: 'popularity.desc', label: 'Mới nhất' },
    { value: 'vote_average.desc', label: 'Điểm cao' },
    { value: 'release_date.desc', label: 'Mới cập nhật' },
    { value: 'title.asc', label: 'Tên A-Z' },
  ];

  const movieTypes = [
    { value: '', label: 'Tất cả' },
    { value: 'movie', label: 'Phim lẻ' },
    { value: 'tv', label: 'Phim bộ' },
  ];

  const handleSortChange = (sort) => {
    setTempFilters({ ...tempFilters, sort });
  };

  const handleCountryChange = (code) => {
    setTempFilters({ ...tempFilters, country: code });
  };

  const handleGenreChange = (genreId) => {
    if (!genreId) {
      setTempFilters({ ...tempFilters, genre: '' });
      return;
    }

    const currentGenres = tempFilters.genre ? tempFilters.genre.split(',') : [];
    let newGenres;
    
    if (currentGenres.includes(genreId)) {
      newGenres = currentGenres.filter(id => id !== genreId);
    } else {
      newGenres = [...currentGenres, genreId];
    }
    
    setTempFilters({ 
      ...tempFilters, 
      genre: newGenres.join(','), 
    });
  };

  const handleYearChange = (year) => {
    setTempFilters({ ...tempFilters, year });
  };

  const handleRatingChange = (rating) => {
    setTempFilters({ 
      ...tempFilters, 
      ratingMin: rating.min || '', 
      ratingMax: rating.max || '',
    });
  };

  const handleMovieTypeChange = (type) => {
    setTempFilters({ ...tempFilters, movieType: type });
  };

  const handleApply = () => {
    onFilterApply({ ...tempFilters, page: 1 });
    setIsOpen(false);
  };

  const handleClear = () => {
    const clearedFilters = {
      country: '',
      genre: '',
      year: '',
      ratingMin: '',
      ratingMax: '',
      sort: 'popularity.desc',
      movieType: '',
      page: 1,
    };
    setTempFilters(clearedFilters);
    onFilterApply(clearedFilters);
    setIsOpen(false);
  };

  const hasActiveFilters = tempFilters.country || tempFilters.genre || tempFilters.year || 
                          tempFilters.ratingMin || tempFilters.ratingMax || tempFilters.movieType;

  const getFilterSummary = () => {
    const parts = [];
    if (tempFilters.movieType) {
      const type = movieTypes.find(t => t.value === tempFilters.movieType);
      if (type) parts.push(type.label);
    }
    if (tempFilters.country) {
      const country = countryOptions.find(c => c.code === tempFilters.country);
      if (country) parts.push(country.name);
    }
    if (tempFilters.genre) {
      parts.push('Nhiều thể loại');
    }
    if (tempFilters.year) parts.push(`${tempFilters.year}`);
    if (tempFilters.ratingMin) {
      const rating = ratings.find(r => r.min === parseInt(tempFilters.ratingMin));
      if (rating) parts.push(rating.label);
    }
    return parts.join(' • ');
  };

  return (
    <div className="mb-6">
      {/* Compact Filter Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 w-full bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border border-yellow-500/50 hover:border-yellow-500 rounded-lg px-4 py-3 transition-all"
      >
        <span className="text-yellow-500">{isOpen ? '▲' : '▼'}</span>
        <span className="text-white font-semibold flex-1 text-left">Bộ lọc</span>
        {hasActiveFilters && (
          <span className="text-xs bg-yellow-500 text-dark px-2 py-1 rounded-full font-bold">
            {[tempFilters.country, tempFilters.genre, tempFilters.year, tempFilters.ratingMin, tempFilters.ratingMax, tempFilters.movieType].filter(Boolean).length}
          </span>
        )}
      </button>

      {/* Filter summary when collapsed */}
      {!isOpen && hasActiveFilters && (
        <div className="mt-2 text-sm text-gray-netflix-light">
          {getFilterSummary()}
        </div>
      )}

      {/* Expanded Filter Content */}
      {isOpen && (
        <div className="mt-4 bg-dark-lighter rounded-lg p-6 border border-gray-700 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Loại phim */}
            {showMovieType && (
              <div>
                <h3 className="text-white font-semibold mb-3 text-sm">Loại phim</h3>
                <div className="flex flex-wrap gap-2">
                  {movieTypes.map((type) => (
                    <button
                      key={type.value}
                      onClick={() => handleMovieTypeChange(type.value)}
                      className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                        tempFilters.movieType === type.value
                          ? 'bg-yellow-500 text-dark'
                          : 'bg-dark border border-gray-600 text-gray-netflix-light hover:border-yellow-500/50'
                      }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quốc gia */}
            {showCountry && (
              <div>
                <h3 className="text-white font-semibold mb-3 text-sm">Quốc gia</h3>
                <div className="flex flex-wrap gap-2">
                  {countryOptions.map((country) => (
                    <button
                      key={country.code}
                      onClick={() => handleCountryChange(country.code)}
                      className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                        tempFilters.country === country.code
                          ? 'bg-yellow-500 text-dark'
                          : 'bg-dark border border-gray-600 text-gray-netflix-light hover:border-yellow-500/50'
                      }`}
                    >
                      {country.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Xếp hạng */}
            {showRating && (
              <div>
                <h3 className="text-white font-semibold mb-3 text-sm">Xếp hạng</h3>
                <div className="flex flex-wrap gap-2">
                  {ratings.map((rating) => (
                    <button
                      key={rating.value}
                      onClick={() => handleRatingChange(rating)}
                      className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                        tempFilters.ratingMin === rating.min
                          ? 'bg-yellow-500 text-dark'
                          : 'bg-dark border border-gray-600 text-gray-netflix-light hover:border-yellow-500/50'
                      }`}
                    >
                      {rating.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Năm */}
            {showYear && (
              <div>
                <h3 className="text-white font-semibold mb-3 text-sm">Năm sản xuất</h3>
                <div className="flex flex-wrap gap-2">
                  {years.slice(0, 10).map((year) => (
                    <button
                      key={year}
                      onClick={() => handleYearChange(year.toString())}
                      className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                        tempFilters.year === year.toString()
                          ? 'bg-yellow-500 text-dark'
                          : 'bg-dark border border-gray-600 text-gray-netflix-light hover:border-yellow-500/50'
                      }`}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sắp xếp */}
            {showSort && (
              <div>
                <h3 className="text-white font-semibold mb-3 text-sm">Sắp xếp</h3>
                <div className="flex flex-wrap gap-2">
                  {sortOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => handleSortChange(option.value)}
                      className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                        tempFilters.sort === option.value
                          ? 'bg-yellow-500 text-dark'
                          : 'bg-dark border border-gray-600 text-gray-netflix-light hover:border-yellow-500/50'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Thể loại - Full width */}
          {showGenre && genres.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-700">
              <h3 className="text-white font-semibold mb-3 text-sm">Thể loại</h3>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleGenreChange('')}
                  className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                    !tempFilters.genre
                      ? 'bg-yellow-500 text-dark'
                      : 'bg-dark border border-gray-600 text-gray-netflix-light hover:border-yellow-500/50'
                  }`}
                >
                  Tất cả
                </button>
                {genres.map((genre) => {
                  const genreId = genre.id.toString();
                  const selectedGenres = tempFilters.genre ? tempFilters.genre.split(',') : [];
                  const isSelected = selectedGenres.includes(genreId);
                  
                  return (
                    <button
                      key={genre.id}
                      onClick={() => handleGenreChange(genreId)}
                      className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                        isSelected
                          ? 'bg-yellow-500 text-dark'
                          : 'bg-dark border border-gray-600 text-gray-netflix-light hover:border-yellow-500/50'
                      }`}
                    >
                      {genre.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 mt-6 pt-6 border-t border-gray-700">
            <button
              onClick={handleApply}
              className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-dark font-bold py-2.5 rounded-lg transition-colors"
            >
              Áp dụng lọc
            </button>
            {hasActiveFilters && (
              <button
                onClick={handleClear}
                className="px-4 bg-dark border border-gray-600 text-white hover:bg-gray-800 font-semibold py-2.5 rounded-lg transition-colors flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                Xóa
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CompactMovieFilter;
