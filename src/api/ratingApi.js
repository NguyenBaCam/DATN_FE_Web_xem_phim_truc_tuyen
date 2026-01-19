import axiosClient from './axiosClient';
import config from '../config';

const ratingApi = {
  /**
   * Get user's rating for a specific movie
   * @param {number|string} movieId - TMDB movie ID
   * @returns {Promise} Rating object with rating value and user info
   */
  getMovieRating: async (MaPhim) => {
    const response = await axiosClient.get(`${config.api.endpoints.ratings}/${MaPhim}/user`);
    // Backend returns DiemDanhGia, map to rating
    return {
      rating: response.DiemDanhGia || response.rating,
      movieId: response.MaPhim || response.MaPhim,
      userId: response.MaNguoiDung || response.userId,
      createdAt: response.NgayTao || response.createdAt,
      updatedAt: response.NgayCapNhat || response.updatedAt,
    };
  },

  /**
   * Create a new rating for a movie
   * @param {Object} ratingData - Rating data
   * @param {number} ratingData.tmdbId - TMDB movie ID
   * @param {number} ratingData.rating - Rating value (1-10)
   * @param {string} ratingData.title - Movie title
   * @param {string} ratingData.posterPath - Movie poster path
   * @param {string} ratingData.mediaType - 'movie' or 'tv'
   * @returns {Promise} Created rating object
   */
  createRating: async (ratingData) => {
    const { tmdbId, rating } = ratingData;
    const response = await axiosClient.post(`${config.api.endpoints.ratings}/${tmdbId}`, { DiemDanhGia: rating });
    return {
      rating: response.DiemDanhGia || response.rating,
      movieId: response.MaPhim || response.MaPhim,
      userId: response.MaNguoiDung || response.userId,
    };
  },

  /**
   * Update user's rating for a movie
   * @param {number|string} movieId - TMDB movie ID
   * @param {Object} ratingData - Updated rating data
   * @param {number} ratingData.rating - New rating value (1-10)
   * @returns {Promise} Updated rating object
   */
  updateRating: (MaPhim, ratingData) => {
    return axiosClient.post(`${config.api.endpoints.ratings}/${MaPhim}`, ratingData);
  },

  /**
   * Delete user's rating for a movie
   * @param {number|string} movieId - TMDB movie ID
   * @returns {Promise} Success response
   */
  deleteRating: (MaPhim) => {
    return axiosClient.delete(`${config.api.endpoints.ratings}/${MaPhim}`);
  },

  /**
   * Get average rating and rating statistics for a movie
   * @param {number|string} movieId - TMDB movie ID
   * @returns {Promise} Average rating and stats
   */
  getMovieAverageRating: (MaPhim) => {
    return axiosClient.get(`${config.api.endpoints.ratings}/movie/${MaPhim}/average`);
  },

  /**
   * Get all ratings by current user
   * @param {Object} options - Query options
   * @param {number} options.page - Page number (default: 1)
   * @param {number} options.limit - Items per page (default: 20)
   * @returns {Promise} Paginated ratings list
   */
  getUserRatings: (options = {}) => {
    const { page = 1, limit = 20 } = options;
    return axiosClient.get(`${config.api.endpoints.ratings}/my-ratings`, {
      params: { page, limit }
    });
  },

  /**
   * Check if user has rated a movie
   * @param {number|string} movieId - TMDB movie ID
   * @returns {Promise} Boolean or rating object
   */
  hasUserRated: (MaPhim) => {
    return axiosClient.get(`${config.api.endpoints.ratings}/movie/${MaPhim}/check`);
  }
};

export default ratingApi;
