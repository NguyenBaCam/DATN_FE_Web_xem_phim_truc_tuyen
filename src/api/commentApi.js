import axiosClient from './axiosClient';
import { mapCommentsFromAPI, mapCommentFromAPI, mapCommentToAPI, mapPaginationFromAPI } from '../utils/dataMapper';

const commentApi = {
  // Get comments for a movie (backend route: /movies/:MaPhim/comments)
  getComments: async (MaPhim, page = 1, limit = 10) => {
    const response = await axiosClient.get(`/movies/${MaPhim}/comments`, {
      params: { page, limit },
    });
    // Backend response: { success, message, data: { data: [], pagination: {} } }
    const responseData = response.data || response;
    return {
      comments: mapCommentsFromAPI(responseData.data || responseData.comments || []),
      pagination: responseData.pagination ? mapPaginationFromAPI(responseData.pagination) : null,
    };
  },

  // Create a comment (backend route: /movies/:MaPhim/comments)
  createComment: async (MaPhim, data) => {
    // Backend expects: { content, rating?, MaBinhLuanCha? }
    const apiData = {
      content: data.content,
      ...(data.rating !== undefined && { rating: data.rating }),
      ...(data.parentId !== undefined && { MaBinhLuanCha: data.parentId })
    };
    const response = await axiosClient.post(`/movies/${MaPhim}/comments`, apiData);
    // Backend response: { success, message, data: {...comment...} }
    return mapCommentFromAPI(response.data || response);
  },

  // Update a comment
  updateComment: async (commentId, data) => {
    // Backend expects: { content }
    const apiData = { content: data.content };
    const response = await axiosClient.put(`/comments/${commentId}`, apiData);
    // Backend response: { success, message, data: {...comment...} }
    return mapCommentFromAPI(response.data || response);
  },

  // Delete a comment
  deleteComment: (commentId) => {
    return axiosClient.delete(`/comments/${commentId}`);
  },

  // Like a comment
  likeComment: async (commentId) => {
    const response = await axiosClient.post(`/comments/${commentId}/like`);
    return response.data || response;
  },
};

export default commentApi;