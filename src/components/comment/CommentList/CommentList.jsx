import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import CommentItem from '../CommentItem/CommentItem';
import CommentForm from '../CommentForm/CommentForm';
import Loading from '../../common/Loading/Loading';
import Pagination from '../../common/Pagination/Pagination';
import commentApi from '../../../api/commentApi';
import { showToast } from '../../../store/slices/uiSlice';

const CommentList = ({ movieId }) => {
  const dispatch = useDispatch();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editingComment, setEditingComment] = useState(null);

  // Fetch comments
  const fetchComments = async (page = 1) => {
    setLoading(true);
    try {
      const response = await commentApi.getComments(movieId, page);
      
      // Handle nested response từ backend
      const responseData = response.data || response;
      const commentData = responseData.data || responseData.comments || [];
      const pagination = responseData.pagination || { totalPages: 1, total: 0 };
      
      setComments(Array.isArray(commentData) ? commentData : []);
      setTotalPages(pagination.totalPages || 1);
      setCurrentPage(page);
    } catch (error) {
      // Suppress 404 for TMDB-only content (no backend movie)
      if (error.response?.status === 404) {
        setComments([]);
      } else {
        console.error('Fetch comments failed:', error);
        dispatch(showToast({
          message: 'Không thể tải bình luận',
          type: 'error',
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  // Handle submit comment
  const handleSubmitComment = async (data) => {
    setSubmitting(true);
    try {
      if (editingComment) {
        // Update comment
        await commentApi.updateComment(editingComment.id, data);
        dispatch(showToast({
          message: 'Cập nhật bình luận thành công',
          type: 'success',
        }));
        setEditingComment(null);
      } else {
        // Create new comment
        const response = await commentApi.createComment(movieId, data);
        dispatch(showToast({
          message: 'Gửi bình luận thành công',
          type: 'success',
        }));
        // Add new comment to list immediately (realtime update)
        if (response.data) {
          setComments([response.data, ...comments]);
        }
      }
      // Reload comments to sync with server
      fetchComments(currentPage);
    } catch (error) {
      console.error('Submit comment failed:', error);
      dispatch(showToast({
        message: error.message || 'Không thể gửi bình luận',
        type: 'error',
      }));
    } finally {
      setSubmitting(false);
    }
  };

  // Handle edit comment
  const handleEditComment = async (commentId, data) => {
    try {
      await commentApi.updateComment(commentId, data);
      dispatch(showToast({
        message: 'Cập nhật bình luận thành công',
        type: 'success',
      }));
      fetchComments(currentPage);
    } catch (error) {
      console.error('Edit comment failed:', error);
      dispatch(showToast({
        message: 'Không thể cập nhật bình luận',
        type: 'error',
      }));
    }
  };

  // Handle delete comment
  const handleDeleteComment = async (commentId) => {
    try {
      await commentApi.deleteComment(commentId);
      dispatch(showToast({
        message: 'Xóa bình luận thành công',
        type: 'success',
      }));
      fetchComments(currentPage);
    } catch (error) {
      console.error('Delete comment failed:', error);
      dispatch(showToast({
        message: 'Không thể xóa bình luận',
        type: 'error',
      }));
    }
  };

  // Handle like comment
  const handleLikeComment = async (commentId) => {
    if (!isAuthenticated) {
      dispatch(showToast({
        message: 'Vui lòng đăng nhập để like bình luận',
        type: 'warning',
      }));
      return;
    }

    try {
      const result = await commentApi.likeComment(commentId);
      // Update local state to reflect new like count
      setComments(prevComments =>
        prevComments.map(comment =>
          comment.id === commentId
            ? { ...comment, likesCount: result.likesCount }
            : {
                ...comment,
                replies: comment.replies?.map(reply =>
                  reply.id === commentId ? { ...reply, likesCount: result.likesCount } : reply
                )
              }
        )
      );
      dispatch(showToast({
        message: 'Đã like bình luận',
        type: 'success',
      }));
    } catch (error) {
      console.error('Like comment failed:', error);
      dispatch(showToast({
        message: 'Không thể like bình luận',
        type: 'error',
      }));
    }
  };

  // Handle reply comment
  const handleReplyComment = async (parentCommentId, replyData) => {
    try {
      const replyPayload = {
        ...replyData,
        parentId: parentCommentId
      };
      await commentApi.createComment(movieId, replyPayload);
      dispatch(showToast({
        message: 'Trả lời bình luận thành công',
        type: 'success',
      }));
      // Refresh comments to load replies
      fetchComments(currentPage);
    } catch (error) {
      console.error('Reply comment failed:', error);
      dispatch(showToast({
        message: 'Không thể trả lời bình luận',
        type: 'error',
      }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Comment Form */}
      <CommentForm
        onSubmit={handleSubmitComment}
        loading={submitting}
        initialData={editingComment}
      />

      {/* Comments List */}
      <div>
        <h3 className="text-xl font-semibold text-white mb-4">
          Bình luận ({comments.length})
        </h3>

        {loading ? (
          <Loading />
        ) : comments.length > 0 ? (
          <div className="space-y-4">
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                onEdit={handleEditComment}
                onDelete={handleDeleteComment}
                onLike={handleLikeComment}
                onReply={handleReplyComment}
              />
            ))}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={fetchComments}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-netflix">
              Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommentList;