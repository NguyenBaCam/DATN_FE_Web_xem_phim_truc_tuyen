import axiosClient from './axiosClient';

/**
 * Category API
 * API client for category operations
 */
const categoryApi = {
  /**
   * Get all categories
   * @returns {Promise} List of categories
   */
  getAll: () => {
    return axiosClient.get('/categories');
  },

  /**
   * Get active categories only
   * @returns {Promise} List of active categories
   */
  getActive: () => {
    return axiosClient.get('/categories', {
      params: { isActive: true }
    });
  },

  /**
   * Get category by ID
   * @param {number} id - Category ID
   * @returns {Promise} Category details
   */
  getById: (id) => {
    return axiosClient.get(`/categories/${id}`);
  },

  /**
   * Get category by slug
   * @param {string} slug - Category slug
   * @returns {Promise} Category details
   */
  getBySlug: (slug) => {
    return axiosClient.get(`/categories/slug/${slug}`);
  },

  /**
   * Get movies by category
   * @param {number} categoryId - Category ID
   * @param {object} params - Query params (page, limit, etc.)
   * @returns {Promise} Movies in category
   */
  getMovies: (categoryId, params = {}) => {
    return axiosClient.get(`/categories/${categoryId}/movies`, { params });
  },

  /**
   * Create new category (Admin only)
   * @param {object} data - Category data
   * @returns {Promise} Created category
   */
  create: (data) => {
    return axiosClient.post('/admin/categories', data);
  },

  /**
   * Update category (Admin only)
   * @param {number} id - Category ID
   * @param {object} data - Updated data
   * @returns {Promise} Updated category
   */
  update: (id, data) => {
    return axiosClient.put(`/admin/categories/${id}`, data);
  },

  /**
   * Delete category (Admin only)
   * @param {number} id - Category ID
   * @returns {Promise} Delete result
   */
  delete: (id) => {
    return axiosClient.delete(`/admin/categories/${id}`);
  },

  /**
   * Toggle category active status (Admin only)
   * @param {number} id - Category ID
   * @returns {Promise} Updated category
   */
  toggleActive: (id) => {
    return axiosClient.patch(`/admin/categories/${id}/toggle-active`);
  },

  /**
   * Update category display order (Admin only)
   * @param {array} orders - Array of {id, displayOrder}
   * @returns {Promise} Update result
   */
  updateOrder: (orders) => {
    return axiosClient.post('/admin/categories/update-order', { orders });
  }
};

export default categoryApi;
