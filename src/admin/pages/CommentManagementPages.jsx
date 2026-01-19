/* eslint-disable no-unused-vars */
import { useState, useEffect } from 'react';
import { Trash2, Eye, Check, X } from 'lucide-react';
import { useDispatch } from 'react-redux';
import AdminLayout from '../components/AdminLayout/AdminLayout';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import DataTable from '../components/DataTable/DataTable';
import Button from '../../components/common/Button/Button';
import Modal, { ConfirmModal } from '../../components/common/Modal/Modal';
import { formatRelativeTime } from '../../utils/formatDate';
import { showToast } from '../../store/slices/uiSlice';
import adminApi from '../api/adminApi';

const CommentManagementPage = () => {
  useDocumentTitle('Admin - Quản lý bình luận');
  const dispatch = useDispatch();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState(null);
  const [selectedComment, setSelectedComment] = useState(null);

  useEffect(() => {
    fetchComments();
  }, []);

  const fetchComments = async () => {
    setLoading(true);
    try {
      const response = await adminApi.getComments();
      const payload = response.data?.data || response.data || {};
      const list = payload.comments || payload.data || payload; // Backend có thể trả về { data: { comments, pagination } }
      const normalized = Array.isArray(list) ? list : [];

      const formattedComments = normalized.map(comment => ({
        id: comment.id,
        userName: comment.user?.fullName || comment.userName || '-',
        movieTitle: comment.movie?.name || comment.movieTitle || '-',
        content: comment.content || '-',
        rating: comment.rating ?? null,
        createdAt: comment.createdAt || new Date().toISOString(),
        status: comment.status || 'approved'
      }));

      setComments(formattedComments);
    } catch (error) {
      console.error('Lỗi tải danh sách bình luận:', error);
      setComments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteComment = async () => {
    if (!commentToDelete) return;

    try {
      await adminApi.deleteComment(commentToDelete.id);
      dispatch(showToast({
        message: 'Đã xóa bình luận',
        type: 'success',
      }));
      setShowDeleteModal(false);
      setCommentToDelete(null);
      fetchComments();
    } catch (error) {
      dispatch(showToast({
        message: 'Không thể xóa bình luận',
        type: 'error',
      }));
    }
  };

  const columns = [
    {
      key: 'id',
      label: 'ID',
      render: (value) => <span className="font-mono">#{value}</span>,
    },
    {
      key: 'userName',
      label: 'Người dùng',
      render: (value) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-sm font-semibold">
            {value?.charAt(0).toUpperCase()}
          </div>
          <span className="text-white">{value}</span>
        </div>
      ),
    },
    {
      key: 'movieTitle',
      label: 'Phim',
      render: (value) => (
        <span className="text-white font-medium">{value}</span>
      ),
    },
    {
      key: 'content',
      label: 'Nội dung',
      render: (value) => (
        <p className="text-gray-netflix-light line-clamp-2 max-w-md">
          {value}
        </p>
      ),
    },
    {
      key: 'status',
      label: 'Trạng thái',
      render: (value) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-semibold ${
            value === 'approved'
              ? 'bg-green-500/20 text-green-500'
              : value === 'reported' || value === 'rejected'
              ? 'bg-red-500/20 text-red-500'
              : 'bg-yellow-500/20 text-yellow-500'
          }`}
        >
          {value === 'approved'
            ? 'Đã duyệt'
            : value === 'reported' || value === 'rejected'
            ? 'Báo cáo'
            : 'Chờ duyệt'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Thời gian',
      render: (value) => {
        const date = new Date(value);
        const formattedDate = date.toLocaleDateString('vi-VN', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        return (
          <span className="text-gray-netflix-light">{formattedDate}</span>
        );
      },
    },
  ];

  const actions = (comment) => (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setSelectedComment(comment)}
        leftIcon={<Eye className="w-4 h-4" />}
      >
        Xem
      </Button>
      {comment.status !== 'approved' && (
        <Button
          variant="ghost"
          size="sm"
          onClick={async () => {
            try {
              await adminApi.approveComment(comment.id);
              dispatch(showToast({ message: 'Đã duyệt bình luận', type: 'success' }));
              fetchComments();
            } catch (error) {
              dispatch(showToast({ message: 'Duyệt bình luận thất bại', type: 'error' }));
            }
          }}
          leftIcon={<Check className="w-4 h-4 text-green-500" />}
        >
          <span className="text-green-500">Duyệt</span>
        </Button>
      )}
      {(comment.status === 'pending' || comment.status === 'approved') && (
        <Button
          variant="ghost"
          size="sm"
          onClick={async () => {
            try {
              await adminApi.rejectComment(comment.id);
              dispatch(showToast({ message: 'Đã đánh dấu báo cáo', type: 'success' }));
              fetchComments();
            } catch (error) {
              dispatch(showToast({ message: 'Thao tác thất bại', type: 'error' }));
            }
          }}
          leftIcon={<X className="w-4 h-4 text-red-500" />}
        >
          <span className="text-red-500">Báo cáo</span>
        </Button>
      )}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          setCommentToDelete(comment);
          setShowDeleteModal(true);
        }}
        leftIcon={<Trash2 className="w-4 h-4 text-red-500" />}
      >
        <span className="text-red-500">Xóa</span>
      </Button>
    </>
  );

  const handleApprove = async () => {
    if (!selectedComment) return;
    try {
      await adminApi.approveComment(selectedComment.id);
      dispatch(showToast({ message: 'Đã duyệt bình luận', type: 'success' }));
      setSelectedComment(null);
      fetchComments();
    } catch (error) {
      dispatch(showToast({ message: 'Duyệt bình luận thất bại', type: 'error' }));
    }
  };

  const handleReject = async () => {
    if (!selectedComment) return;
    try {
      await adminApi.rejectComment(selectedComment.id);
      dispatch(showToast({ message: 'Đã đánh dấu báo cáo', type: 'success' }));
      setSelectedComment(null);
      fetchComments();
    } catch (error) {
      dispatch(showToast({ message: 'Thao tác thất bại', type: 'error' }));
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Tiêu đề */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Quản lý bình luận
          </h1>
          <p className="text-gray-netflix-light">
            Tổng số: {comments.length} bình luận
          </p>
        </div>

        {/* Thống kê */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-dark-lighter rounded-lg p-4 border border-dark">
            <p className="text-gray-netflix-light text-sm mb-1">Đã duyệt</p>
            <p className="text-2xl font-bold text-green-500">
              {comments.filter((c) => c.status === 'approved').length}
            </p>
          </div>
          <div className="bg-dark-lighter rounded-lg p-4 border border-dark">
            <p className="text-gray-netflix-light text-sm mb-1">Báo cáo</p>
            <p className="text-2xl font-bold text-red-500">
              {comments.filter((c) => c.status === 'reported' || c.status === 'rejected').length}
            </p>
          </div>
        </div>

        {/* Bảng dữ liệu */}
        <DataTable
          columns={columns}
          data={comments}
          loading={loading}
          actions={actions}
        />

        {/* Xác nhận xoá */}
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={handleDeleteComment}
          title="Xóa bình luận"
          message="Bạn có chắc chắn muốn xóa bình luận này?"
          confirmText="Xóa"
          variant="danger"
        />

        {/* Xem / Duyệt bình luận */}
        <Modal
          isOpen={!!selectedComment}
          onClose={() => setSelectedComment(null)}
          title="Chi tiết bình luận"
        >
          {selectedComment && (
            <div className="space-y-4 text-gray-900">
              <div className="flex justify-between text-sm text-gray-500">
                <span>ID #{selectedComment.id}</span>
                <span>{new Date(selectedComment.createdAt).toLocaleString('vi-VN')}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-gray-500 text-sm">Người dùng</p>
                  <p className="font-semibold text-gray-900">{selectedComment.userName}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Phim</p>
                  <p className="font-semibold text-gray-900">{selectedComment.movieTitle}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Trạng thái</p>
                  <p className="font-semibold text-gray-900">
                    {selectedComment.status === 'approved'
                      ? 'Đã duyệt'
                      : selectedComment.status === 'reported' || selectedComment.status === 'rejected'
                      ? 'Báo cáo'
                      : 'Chờ duyệt'}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-gray-500 text-sm">Nội dung</p>
                <p className="leading-relaxed text-gray-900 whitespace-pre-wrap">{selectedComment.content}</p>
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  variant="primary"
                  leftIcon={<Check className="w-4 h-4" />}
                  onClick={handleApprove}
                >
                  Duyệt
                </Button>
                <Button
                  variant="secondary"
                  leftIcon={<X className="w-4 h-4" />}
                  onClick={handleReject}
                >
                  Báo cáo
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </AdminLayout>
  );
};

export default CommentManagementPage;