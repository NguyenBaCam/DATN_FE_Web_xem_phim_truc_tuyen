import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import categoryApi from '../../api/categoryApi';
import MovieCard from '../../components/movie/MovieCard';
import Loading from '../../components/common/Loading';
import './CategoryPage.css';

/**
 * CategoryPage
 * Hiển thị danh sách phim theo category
 */
const CategoryPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  
  const [category, setCategory] = useState(null);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    if (slug) {
      fetchCategoryAndMovies();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, page]);

  const fetchCategoryAndMovies = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get category info
      const categoryResponse = await categoryApi.getBySlug(slug);
      setCategory(categoryResponse.data);

      // Get movies in this category
      const moviesResponse = await categoryApi.getMovies(
        categoryResponse.data.id,
        { page, limit: 20 }
      );

      if (page === 1) {
        setMovies(moviesResponse.data.movies || moviesResponse.data);
      } else {
        setMovies(prev => [...prev, ...(moviesResponse.data.movies || moviesResponse.data)]);
      }

      setTotalPages(moviesResponse.data.totalPages || 1);
      setHasMore(page < (moviesResponse.data.totalPages || 1));
    } catch (err) {
      console.error('Error fetching category movies:', err);
      setError(err.response?.data?.message || 'Không thể tải danh sách phim');
    } finally {
      setLoading(false);
    }
  };

  const loadMore = () => {
    if (hasMore && !loading) {
      setPage(prev => prev + 1);
    }
  };

  if (loading && page === 1) {
    return <Loading />;
  }

  if (error && !category) {
    return (
      <div className="category-page error">
        <div className="error-container">
          <h2>Lỗi</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/movies')} className="btn-back">
            Quay lại danh sách phim
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="category-page">
      {/* Category Header */}
      {category && (
        <div className="category-header">
          <div className="category-info">
            {category.icon && (
              <span className="category-icon-large">{category.icon}</span>
            )}
            <div>
              <h1 className="category-title">{category.name}</h1>
              {category.description && (
                <p className="category-description">{category.description}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Movies Grid */}
      <div className="movies-section">
        {movies.length > 0 ? (
          <>
            <div className="movies-grid">
              {movies.map((movie) => (
                <MovieCard key={movie.id || movie.tmdb_id} movie={movie} />
              ))}
            </div>

            {/* Load More Button */}
            {hasMore && (
              <div className="load-more-container">
                <button 
                  onClick={loadMore} 
                  className="btn-load-more"
                  disabled={loading}
                >
                  {loading ? 'Đang tải...' : 'Xem thêm'}
                </button>
              </div>
            )}

            {/* Page Info */}
            <div className="page-info">
              Trang {page} / {totalPages}
            </div>
          </>
        ) : (
          <div className="no-movies">
            <p>Chưa có phim nào trong thể loại này</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;
