import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import categoryApi from '../../api/categoryApi';

/**
 * Component lọc thể loại (CategoryFilter)
 * Hiển thị danh sách thể loại để lọc phim
 */
const CategoryFilter = ({ onCategoryChange, selectedCategory = null }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await categoryApi.getActive();
      
      // Sắp xếp theo display_order
      const sortedCategories = response.data.sort(
        (a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)
      );
      
      setCategories(sortedCategories);
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError('Không thể tải danh sách thể loại');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (category) => {
    if (onCategoryChange) {
      // Callback mode (controlled component)
      onCategoryChange(category);
    } else {
      // Navigation mode
      navigate(`/categories/${category.slug}`);
    }
  };

  const isSelected = (category) => {
    if (selectedCategory) {
      return selectedCategory.id === category.id;
    }
    // Check from URL params
    const categorySlug = searchParams.get('category');
    return categorySlug === category.slug;
  };

  if (loading) {
    return (
      <div className="category-filter loading">
        <div className="category-skeleton">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton-item"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="category-filter error">
        <p className="error-message">{error}</p>
      </div>
    );
  }

  if (!categories || categories.length === 0) {
    return null;
  }

  return (
    <div className="category-filter">
      <h3 className="filter-title">Thể loại tùy chỉnh</h3>
      
      <div className="category-list">
        {/* Tuỳ chọn Tất cả thể loại */}
        <button
          className={`category-item ${!selectedCategory && !searchParams.get('category') ? 'active' : ''}`}
          onClick={() => onCategoryChange ? onCategoryChange(null) : navigate('/movies')}
        >
          <span className="category-icon">🎬</span>
          <span className="category-name">Tất cả</span>
        </button>

        {/* Các mục thể loại */}
        {categories.map((category) => (
          <button
            key={category.id}
            className={`category-item ${isSelected(category) ? 'active' : ''}`}
            onClick={() => handleCategoryClick(category)}
            title={category.description}
          >
            {category.icon && (
              <span className="category-icon">{category.icon}</span>
            )}
            <span className="category-name">{category.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default CategoryFilter;
