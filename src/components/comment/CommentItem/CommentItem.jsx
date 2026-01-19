import { useState } from 'react';
import { useSelector } from 'react-redux';
import { formatDate } from '../../../utils/formatDate';

const CommentItem = ({ comment, onDelete, onEdit, onLike, onReply }) => {
  const { user } = useSelector((state) => state.auth);
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(comment.content || comment.text || '');
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState('');

  const isOwner = user?.id === comment.userId;
  const userName = comment.user?.fullName || comment.userName || 'Anonymous';
  const commentContent = comment.content || comment.text || '';
  const likesCount = comment.likesCount || comment.likes || 0;
  
  // Default avatar SVG (simple user icon)
  const defaultAvatar = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23666'%3E%3Cpath d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/%3E%3C/svg%3E";
  const userAvatar = comment.user?.avatar || comment.userAvatar || defaultAvatar;

  const handleEdit = async () => {
    if (editedText.trim() && editedText !== commentContent) {
      await onEdit(comment.id, { content: editedText });
      setIsEditing(false);
    }
  };

  const handleReply = async () => {
    if (replyText.trim()) {
      await onReply(comment.id, { content: replyText });
      setReplyText('');
      setShowReplyForm(false);
    }
  };
  
  const handleAvatarError = (e) => {
    // Chỉ thay đổi một lần để tránh loop
    if (e.target.src !== defaultAvatar) {
      e.target.src = defaultAvatar;
    }
  };

  return (
    <div className="border-b border-gray-700 pb-4 mb-4">
      <div className="flex items-start space-x-4">
        <img
          src={userAvatar}
          alt={userName}
          className="w-12 h-12 rounded-full object-cover flex-shrink-0 bg-gray-700"
          onError={handleAvatarError}
        />
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="font-semibold text-white">{userName}</span>
              <span className="text-sm text-gray-400 ml-2">
                {comment.createdAt ? formatDate(comment.createdAt) : 'vừa xong'}
              </span>
              {comment.isEdited && (
                <span className="text-xs text-gray-500 ml-2">(đã chỉnh sửa)</span>
              )}
            </div>
            
            {isOwner && !isEditing && (
              <div className="flex space-x-2 flex-shrink-0">
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-sm text-blue-400 hover:text-blue-300 transition"
                >
                  Chỉnh sửa
                </button>
                <button
                  onClick={() => onDelete(comment.id)}
                  className="text-sm text-red-400 hover:text-red-300 transition"
                >
                  Xóa
                </button>
              </div>
            )}
          </div>

          {isEditing ? (
            <div className="mt-3 space-y-2">
              <textarea
                value={editedText}
                onChange={(e) => setEditedText(e.target.value)}
                className="w-full px-3 py-2 bg-dark-lighter border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows="3"
              />
              <div className="flex space-x-2">
                <button
                  onClick={handleEdit}
                  className="px-4 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded transition text-sm font-medium"
                >
                  Lưu
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditedText(commentContent);
                  }}
                  className="px-4 py-1 bg-gray-600 hover:bg-gray-700 text-white rounded transition text-sm font-medium"
                >
                  Hủy
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-gray-200 break-words">{commentContent}</p>
          )}

          <div className="flex items-center space-x-4 mt-3">
            <button
              onClick={() => onLike(comment.id)}
              className={`flex items-center space-x-1 text-sm transition ${
                comment.isLiked ? 'text-blue-400' : 'text-gray-400 hover:text-blue-400'
              }`}
            >
              <svg className="w-4 h-4" fill={comment.isLiked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
              </svg>
              <span>{likesCount}</span>
            </button>

            <button
              onClick={() => setShowReplyForm(!showReplyForm)}
              className="text-sm text-gray-400 hover:text-gray-200 transition"
            >
              Trả lời
            </button>
          </div>

          {showReplyForm && (
            <div className="mt-4 ml-8 space-y-2 p-3 bg-dark-lighter rounded-lg border border-gray-700">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Viết câu trả lời..."
                className="w-full px-3 py-2 bg-dark border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows="2"
              />
              <div className="flex space-x-2">
                <button
                  onClick={handleReply}
                  className="px-4 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded transition text-sm font-medium"
                >
                  Trả lời
                </button>
                <button
                  onClick={() => {
                    setShowReplyForm(false);
                    setReplyText('');
                  }}
                  className="px-4 py-1 bg-gray-600 hover:bg-gray-700 text-white rounded transition text-sm font-medium"
                >
                  Hủy
                </button>
              </div>
            </div>
          )}

          {/* Render replies */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-4 ml-8 space-y-4">
              {comment.replies.map((reply) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  onDelete={onDelete}
                  onEdit={onEdit}
                  onLike={onLike}
                  onReply={onReply}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommentItem;
