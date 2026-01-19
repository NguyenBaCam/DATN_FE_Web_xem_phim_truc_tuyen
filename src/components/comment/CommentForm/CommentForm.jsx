import { useState } from 'react';
import Button from '../../common/Button/Button';

const CommentForm = ({ onSubmit, initialValue = '', placeholder = 'Viết bình luận...' }) => {
  const [comment, setComment] = useState(initialValue);
  const [rating, setRating] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        content: comment,
        ...(rating === '' ? {} : { rating: Number(rating) })
      };

      await onSubmit(payload);
      setComment('');
      setRating('');
    } catch (error) {
      console.error('Error submitting comment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder={placeholder}
        rows="4"
        className="w-full px-4 py-2 bg-dark-lighter border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary resize-none"
        disabled={isSubmitting}
      />

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label className="text-sm text-gray-400">Đánh giá</label>
          <input
            type="number"
            min={0}
            max={10}
            step={1}
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            placeholder="0-10"
            className="w-24 px-3 py-2 bg-dark-lighter border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
            disabled={isSubmitting}
          />
        </div>

        <Button type="submit" disabled={isSubmitting || !comment.trim()}>
          {isSubmitting ? 'Đang gửi...' : 'Gửi'}
        </Button>
      </div>
    </form>
  );
};

export default CommentForm;
