import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Star } from 'lucide-react';
import ratingApi from '../../../api/ratingApi';
import './Rating.css';

/**
 * Rating Component
 * Displays user's rating and allows rating creation/update
 * Backend integration ready: awaits /api/ratings/* endpoints
 */
const Rating = ({ movieId }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [userRating, setUserRating] = useState(null);
  const [averageRating, setAverageRating] = useState(null);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Fetch user's rating and average rating
  useEffect(() => {
    // Reset state khi movieId thay đổi
    setUserRating(null);
    setAverageRating(null);
    setError(null);
    setSuccess(false);
    setHoveredRating(0);

    if (movieId && isAuthenticated) {
      fetchRating();
    }
    if (movieId) {
      fetchAverageRating();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId, isAuthenticated]);

  const fetchRating = async () => {
    try {
      setLoading(true);
      const response = await ratingApi.getMovieRating(movieId);
      setUserRating(response.data?.rating || null);
      setError(null);
    } catch (err) {
      // Suppress errors for TMDB-only content (404 expected)
      if (err.response?.status !== 404) {
        console.warn('Rating fetch failed:', err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchAverageRating = async () => {
    try {
      const response = await ratingApi.getMovieAverageRating(movieId);
      setAverageRating(response.data?.average || null);
    } catch {
      // Suppress - TMDB content may not have backend ratings
    }
  };

  const handleRating = async (rating) => {
    if (!isAuthenticated) {
      setError('Vui lòng đăng nhập để đánh giá');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Use same endpoint for create/update (backend uses upsert)
      await ratingApi.updateRating(movieId, { rating });

      setUserRating(rating);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);

      // Refresh average rating
      await fetchAverageRating();
    } catch (err) {
      console.error('Failed to save rating:', err);
      setError(err.response?.data?.message || 'Lỗi khi lưu rating');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRating = async () => {
    if (!isAuthenticated || !userRating) return;

    try {
      setLoading(true);
      await ratingApi.deleteRating(movieId);
      setUserRating(null);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
      await fetchAverageRating();
    } catch (err) {
      console.error('Failed to delete rating:', err);
      setError('Lỗi khi xóa rating');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rating-container">
      <div className="rating-section">
        {/* Average Rating Display */}
        {averageRating !== null && (
          <div className="average-rating">
            <div className="average-rating-value">
              <Star className="star-icon filled" size={20} />
              <span className="rating-number">{averageRating.toFixed(1)}</span>
            </div>
            <p className="rating-label">Đánh giá trung bình</p>
          </div>
        )}

        {/* User Rating Section */}
        {isAuthenticated ? (
          <div className="user-rating">
            <p className="rating-label">Đánh giá của bạn</p>
            <div className="star-rating">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                <button
                  key={star}
                  className={`star-button ${
                    star <= (hoveredRating || userRating || 0) ? 'active' : ''
                  }`}
                  onClick={() => handleRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  disabled={loading}
                  title={`Đánh giá ${star} sao`}
                >
                  <Star
                    size={24}
                    className={star <= (hoveredRating || userRating || 0) ? 'filled' : ''}
                  />
                </button>
              ))}
            </div>

            {/* Current Rating Display */}
            {userRating && (
              <div className="current-rating">
                <span>Bạn đã đánh giá: {userRating}/10</span>
                <button
                  className="delete-rating-btn"
                  onClick={handleDeleteRating}
                  disabled={loading}
                  title="Xóa đánh giá"
                >
                  ✕ Xóa
                </button>
              </div>
            )}

            {/* Status Messages */}
            {success && (
              <div className="rating-success">
                ✓ Cập nhật đánh giá thành công
              </div>
            )}
            {error && (
              <div className="rating-error">
                {error}
              </div>
            )}
          </div>
        ) : (
          <div className="login-prompt">
            <p>Đăng nhập để đánh giá phim</p>
          </div>
        )}
      </div>

      {loading && <div className="rating-loading">Đang xử lý...</div>}
    </div>
  );
};

export default Rating;
