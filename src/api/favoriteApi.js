import axiosClient from './axiosClient';
import { mapPaginationFromAPI } from '../utils/dataMapper';

const favoriteApi = {
  // Get user's favorites list (Backend already returns English)
  getFavorites: async (params = {}) => {
    const response = await axiosClient.get('/favorites', { params });
    return {
      data: response.data || [],
      pagination: response.pagination ? mapPaginationFromAPI(response.pagination) : null,
    };
  },

  // Add movie to favorites
  addToFavorites: (movieId) => {
    return axiosClient.post(`/favorites/${movieId}`);
  },

  // Toggle favorite (add if not exists, remove if exists)
  toggleFavorite: (movieId) => {
    return axiosClient.post(`/favorites/${movieId}/toggle`);
  },

  // Remove movie from favorites
  removeFromFavorites: (movieId) => {
    return axiosClient.delete(`/favorites/${movieId}`);
  },

  // Check if movie is in favorites
  checkFavorite: (movieId) => {
    return axiosClient.get(`/favorites/check/${movieId}`);
  },

  // Get watch later list (Backend already returns English)
  getWatchLater: async (params = {}) => {
    const response = await axiosClient.get('/watch-later', { params });
    return {
      data: response.data || [],
      pagination: response.pagination ? mapPaginationFromAPI(response.pagination) : null,
    };
  },

  // Add to watch later
  addToWatchLater: (movieId) => {
    return axiosClient.post(`/watch-later/${movieId}`);
  },

  // Toggle watch later (add if not exists, remove if exists)
  toggleWatchLater: (movieId) => {
    return axiosClient.post(`/watch-later/${movieId}/toggle`);
  },

  // Remove from watch later
  removeFromWatchLater: (movieId) => {
    return axiosClient.delete(`/watch-later/${movieId}`);
  },

  // Check if movie is in watch later
  checkWatchLater: (movieId) => {
    return axiosClient.get(`/watch-later/check/${movieId}`);
  },
};

export default favoriteApi;
