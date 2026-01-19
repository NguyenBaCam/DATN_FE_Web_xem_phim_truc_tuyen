import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { History, Trash2, Play } from 'lucide-react';
import userApi from '../../api/userApi';
import Loading from '../../components/common/Loading/Loading';
import Button from '../../components/common/Button/Button';

const WatchHistoryPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);
  
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);

  const normalizeHistory = (response) => {
    return response?.data?.data || response?.data || response || [];
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchHistory();
  }, [isAuthenticated, navigate]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await userApi.getWatchHistory();
      setHistory(normalizeHistory(response));
    } catch (error) {
      console.error('Error fetching watch history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (movieId) => {
    if (!window.confirm('Bạn có chắc muốn xóa phim này khỏi lịch sử?')) {
      return;
    }

    try {
      setRemovingId(movieId);
      await userApi.removeWatchHistory(movieId);
      setHistory(history.filter((movie) => movie.id !== movieId));
    } catch (error) {
      console.error('Error removing history:', error);
      alert('Có lỗi xảy ra. Vui lòng thử lại!');
    } finally {
      setRemovingId(null);
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Bạn có chắc muốn xóa toàn bộ lịch sử xem?')) {
      return;
    }

    try {
      setLoading(true);
      await userApi.clearWatchHistory();
      setHistory([]);
    } catch (error) {
      console.error('Error clearing history:', error);
      alert('Có lỗi xảy ra. Vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  const handleContinueWatch = (movie) => {
    const targetId = movie.tmdbId || movie.id;
    const mediaType = movie.media_type || (movie.name && !movie.title ? 'tv' : 'movie');
    navigate(`/watch/${targetId}${mediaType === 'tv' ? '?type=tv' : ''}`);
  };

  const getProgress = (movie) => {
    if (typeof movie.watchProgress === 'number') return movie.watchProgress;
    if (movie.totalDuration) {
      return Math.min(100, Math.round((movie.watchedDuration / movie.totalDuration) * 100));
    }
    return 0;
  };

  const formatWatchDate = (date) => {
    if (!date) return 'Chưa có thời gian xem';
    const now = new Date();
    const watchDate = new Date(date);
    if (Number.isNaN(watchDate.getTime())) return 'Chưa có thời gian xem';
    const diffTime = Math.abs(now - watchDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0 || diffDays === 1) {
      return 'Hôm nay';
    } else if (diffDays === 2) {
      return 'Hôm qua';
    } else if (diffDays <= 7) {
      return `${diffDays} ngày trước`;
    } else {
      return watchDate.toLocaleDateString('vi-VN');
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <History className="w-8 h-8 text-green-500" />
            <div>
              <h1 className="text-4xl font-bold">Lịch sử xem</h1>
              <p className="text-gray-400 mt-1">
                {history.length} phim đã xem
              </p>
            </div>
          </div>

          {history.length > 0 && (
            <Button
              variant="outline"
              icon={Trash2}
              onClick={handleClearAll}
              className="text-red-500 border-red-500 hover:bg-red-500/10"
            >
              Xóa tất cả
            </Button>
          )}
        </div>

        {/* Content */}
        {history.length > 0 ? (
          <div className="space-y-4">
            {history.map((movie, index) => (
              <div
                key={`${movie.id}-${movie.lastWatchedAt || movie.watchedAt || index}`}
                className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 transition group"
              >
                <div className="flex gap-4 p-4">
                  {/* Poster */}
                  <div className="flex-shrink-0 relative">
                    <img
                      src={`https://image.tmdb.org/t/p/w200${movie.poster_path || movie.posterPath}`}
                      alt={movie.title}
                      className="w-32 aspect-[2/3] object-cover rounded-lg"
                    />
                    
                    {/* Progress Bar */}
                    {getProgress(movie) > 0 && (
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-900">
                        <div
                          className="h-full bg-primary"
                          style={{ width: `${getProgress(movie)}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3
                        onClick={() => {
                          const mediaType = movie.media_type || (movie.name && !movie.title ? 'tv' : 'movie');
                          navigate(`/movie/${movie.tmdbId || movie.id}${mediaType === 'tv' ? '?type=tv' : ''}`);
                        }}
                        className="text-xl font-bold mb-2 cursor-pointer hover:text-primary transition"
                      >
                        {movie.title || movie.name}
                      </h3>
                      <p className="text-sm text-gray-400 line-clamp-2 mb-2">
                        {movie.overview || 'Chưa có mô tả'}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-gray-400">
                        {movie.release_date || movie.releaseDate ? (
                          <span>{new Date(movie.release_date || movie.releaseDate).getFullYear()}</span>
                        ) : (
                          <span>---</span>
                        )}
                        <span>•</span>
                        <span>{formatWatchDate(movie.lastWatchedAt || movie.watchedAt || movie.updatedAt || new Date())}</span>
                        {getProgress(movie) > 0 && (
                          <>
                            <span>•</span>
                            <span>
                              {getProgress(movie)}% · ~{Math.floor((movie.watchedDuration || 0) / 60)} phút
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 mt-4">
                      <Button
                        variant="primary"
                        icon={Play}
                        onClick={() => handleContinueWatch(movie)}
                      >
                        {movie.watchProgress === 100 ? 'Xem lại' : 'Tiếp tục xem'}
                      </Button>
                      <Button
                        variant="outline"
                        icon={Trash2}
                        onClick={() => handleRemove(movie.id)}
                        disabled={removingId === movie.id}
                        className="text-red-500 border-red-500 hover:bg-red-500/10"
                      >
                        Xóa
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <History className="w-24 h-24 mx-auto mb-4 text-gray-600" />
            <h2 className="text-2xl font-bold mb-2">Chưa có lịch sử</h2>
            <p className="text-gray-400 mb-6">
              Các phim bạn đã xem sẽ hiển thị ở đây
            </p>
            <Button onClick={() => navigate('/movies')}>
              Khám phá phim
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default WatchHistoryPage;