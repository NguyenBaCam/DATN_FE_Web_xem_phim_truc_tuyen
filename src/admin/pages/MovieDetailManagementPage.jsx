/* eslint-disable no-unused-vars */
import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ArrowLeft, Save, Trash2, Eye, RefreshCw, Search, List } from 'lucide-react';
import AdminLayout from '../components/AdminLayout/AdminLayout';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Button from '../../components/common/Button/Button';
import Input from '../../components/common/Input/Input';
import Loading from '../../components/common/Loading/Loading';
import Modal, { ConfirmModal } from '../../components/common/Modal/Modal';
import { getTMDBImageURL } from '../../config';
import { showToast } from '../../store/slices/uiSlice';
import { fetchMovieDetails } from '../../store/thunks/movieThunks';
import adminApi from '../api/adminApi';
import movieApi from '../../api/movieApi';
import { getMovieStreamingData } from '../../utils/movieIntegration';

const MovieDetailManagementPage = () => {
  useDocumentTitle('Admin - Chi tiết phim');
  const { id } = useParams(); // TMDB ID
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [movieData, setMovieData] = useState(null);
  const [streamingData, setStreamingData] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showKkphimModal, setShowKkphimModal] = useState(false);
  const [kkphimSearchQuery, setKkphimSearchQuery] = useState('');
  const [kkphimResults, setKkphimResults] = useState([]);
  const [searchingKkphim, setSearchingKkphim] = useState(false);
  const [dbMovieData, setDbMovieData] = useState(null);
  const [currentTmdbId, setCurrentTmdbId] = useState(null);
  
  // Get media type hint from URL
  const typeHint = new URLSearchParams(location.search).get('type');
  
  const [formData, setFormData] = useState({
    status: 'active',
    hasStream: false,
    ophimSlug: '',
    kkphimSlug: '',
  });

  const normalizeMovieData = (dbMovie, tmdbData) => {
    const genresSource = tmdbData?.genres || dbMovie?.genres || [];
    const normalizedGenres = Array.isArray(genresSource)
      ? genresSource.map((genre, index) => ({
          id: genre.id ?? genre.genreId ?? index,
          name: genre.name ?? genre,
        }))
      : [];

    return {
      dbId: dbMovie?.id ?? null,
      tmdbId: tmdbData?.id ?? dbMovie?.tmdbId ?? null,
      title: tmdbData?.title ?? dbMovie?.title ?? '',
      originalTitle: tmdbData?.original_title ?? tmdbData?.originalTitle ?? dbMovie?.originalTitle ?? dbMovie?.title ?? '',
      overview: tmdbData?.overview ?? dbMovie?.overview ?? '',
      releaseDate: tmdbData?.release_date ?? dbMovie?.releaseDate ?? '',
      runtime: tmdbData?.runtime ?? dbMovie?.runtime ?? null,
      posterPath: tmdbData?.poster_path ?? dbMovie?.posterPath ?? '',
      backdropPath: tmdbData?.backdrop_path ?? dbMovie?.backdropPath ?? '',
      voteAverage: Number(tmdbData?.vote_average ?? dbMovie?.voteAverage ?? 0),
      voteCount: Number(tmdbData?.vote_count ?? dbMovie?.voteCount ?? 0),
      popularity: Number(tmdbData?.popularity ?? dbMovie?.popularity ?? 0),
      genres: normalizedGenres,
      type: dbMovie?.type ?? (typeHint === 'tv' ? 'series' : 'single'),
      status: dbMovie?.status ?? 'active',
      viewCount: dbMovie?.viewCount ?? 0,
      // Episode and season counts from DB
      numberOfEpisodes: dbMovie?.numberOfEpisodes ?? 0,
      numberOfSeasons: dbMovie?.numberOfSeasons ?? 0,
    };
  };

  const hasDbStream = (movie) => {
    if (!movie) return false;
    return !!movie.linkEmbed || (Array.isArray(movie.episodes) && movie.episodes.length > 0);
  };

  useEffect(() => {
    loadMovieData();
    // eslint-disable-next-line
  }, [id]);

  const loadMovieData = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams(location.search);
      const tmdbIdParam = query.get('tmdbId');

      // Bước 1: luôn lấy phim từ DB theo id trên route
      const response = await adminApi.getMovieDetail(id);
      const dbMovie = response.data?.data || response.data || null;

      setDbMovieData(dbMovie);

      if (!dbMovie) {
        throw new Error('Không tìm thấy phim trong cơ sở dữ liệu');
      }

      // Bước 2: xác định tmdbId ưu tiên từ query param, nếu không có thì lấy từ DB
      const tmdbId = tmdbIdParam || dbMovie.tmdbId || null;
      setCurrentTmdbId(tmdbId);

      // Nếu không có tmdbId, chỉ hiển thị dữ liệu DB và cảnh báo, không fallback sang TMDB
      if (!tmdbId) {
        dispatch(showToast({
          message: 'Phim này chưa có TMDB ID, chỉ hiển thị dữ liệu từ DB',
          type: 'info',
        }));
        setMovieData(normalizeMovieData(dbMovie, null));
        setStreamingData(null);
        setFormData({
          status: dbMovie.status || 'active',
          hasStream: hasDbStream(dbMovie),
          ophimSlug: '',
          kkphimSlug: dbMovie?.kkphimSlug || '',
        });
        return;
      }

      // Bước 3: gọi TMDB theo tmdbId xác định rõ
      try {
        await dispatch(fetchMovieDetails(tmdbId, typeHint));
        const streamData = await getMovieStreamingData(tmdbId, typeHint);
        setMovieData(normalizeMovieData(dbMovie, streamData?.tmdbData));
        setStreamingData(streamData?.streamData || null);
        setFormData({
          status: dbMovie.status || 'active',
          hasStream: streamData?.hasStream || hasDbStream(dbMovie),
          ophimSlug: streamData?.ophimSlug || '',
          kkphimSlug: streamData?.kkphimSlug || dbMovie?.kkphimSlug || '',
        });
      } catch (tmdbError) {
        console.error('Failed to fetch TMDB data:', tmdbError);
        dispatch(showToast({
          message: 'Không thể tải thông tin từ TMDB cho tmdbId hiện tại',
          type: 'warning',
        }));
        // Vẫn hiển thị dữ liệu DB nếu TMDB lỗi
        setMovieData(normalizeMovieData(dbMovie, null));
        setStreamingData(null);
        setFormData({
          status: dbMovie.status || 'active',
          hasStream: hasDbStream(dbMovie),
          ophimSlug: '',
          kkphimSlug: dbMovie?.kkphimSlug || '',
        });
      }
    } catch (error) {
      console.error('Error in loadMovieData:', error);
      dispatch(showToast({
        message: 'Không thể tải thông tin phim',
        type: 'error',
      }));
      navigate('/admin/movies');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchKkphim = async () => {
    if (!kkphimSearchQuery.trim()) return;
    
    setSearchingKkphim(true);
    try {
      // Search on kkphim1 API
      const response = await fetch(`https://api.kkphim.pro/api/films/search?keyword=${encodeURIComponent(kkphimSearchQuery)}`);
      const data = await response.json();
      
      if (data.status && data.data && data.data.items) {
        setKkphimResults(data.data.items);
        dispatch(showToast({
          message: `Tìm thấy ${data.data.items.length} kết quả`,
          type: 'success',
        }));
      } else {
        setKkphimResults([]);
        dispatch(showToast({
          message: 'Không tìm thấy kết quả',
          type: 'warning',
        }));
      }
    } catch (error) {
      console.error('Error searching kkphim1:', error);
      dispatch(showToast({
        message: 'Lỗi khi tìm kiếm trên kkphim1',
        type: 'error',
      }));
      setKkphimResults([]);
    } finally {
      setSearchingKkphim(false);
    }
  };

  const handleSelectKkphimSlug = (slug) => {
    setFormData({ ...formData, kkphimSlug: slug });
    setShowKkphimModal(false);
    dispatch(showToast({
      message: `Đã chọn slug: ${slug}`,
      type: 'success',
    }));
  };

  const handleSyncEpisodes = async () => {
    if (!formData.kkphimSlug) {
      dispatch(showToast({
        message: 'Vui lòng nhập kkphim slug trước',
        type: 'warning',
      }));
      return;
    }

    try {
      dispatch(showToast({
        message: 'Đang đồng bộ episodes từ kkphim1...',
        type: 'info',
      }));

      await adminApi.syncEpisodesFromKkphim1(id, formData.kkphimSlug);
      
      dispatch(showToast({
        message: 'Đồng bộ episodes thành công!',
        type: 'success',
      }));
    } catch (error) {
      dispatch(showToast({
        message: 'Lỗi khi đồng bộ episodes',
        type: 'error',
      }));
    }
  };

  const handleRefreshStreaming = async () => {
    const tmdbIdToUse = currentTmdbId || movieData?.tmdbId || null;

    if (!tmdbIdToUse) {
      dispatch(showToast({
        message: 'Phim chưa có TMDB ID để tìm link xem',
        type: 'warning',
      }));
      return;
    }

    try {
      dispatch(showToast({
        message: 'Đang tìm kiếm link xem mới...',
        type: 'info',
      }));
      const streamData = await getMovieStreamingData(tmdbIdToUse, typeHint);
      setStreamingData(streamData?.streamData || null);
      setFormData({
        ...formData,
        hasStream: streamData?.hasStream || hasDbStream(dbMovieData),
        ophimSlug: streamData?.ophimSlug || '',
      });
      dispatch(showToast({
        message: streamData?.hasStream 
          ? 'Đã tìm thấy link xem!' 
          : 'Không tìm thấy link xem',
        type: streamData?.hasStream ? 'success' : 'warning',
      }));
    } catch (error) {
      dispatch(showToast({
        message: 'Lỗi khi tìm kiếm link xem',
        type: 'error',
      }));
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await adminApi.updateMovie(id, formData);
      dispatch(showToast({
        message: 'Cập nhật thành công',
        type: 'success',
      }));
    } catch (error) {
      dispatch(showToast({
        message: 'Cập nhật thất bại',
        type: 'error',
      }));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await adminApi.deleteMovie(id);
      dispatch(showToast({
        message: 'Đã xóa phim',
        type: 'success',
      }));
      navigate('/admin/movies');
    } catch (error) {
      dispatch(showToast({
        message: 'Không thể xóa phim',
        type: 'error',
      }));
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <Loading fullScreen />
      </AdminLayout>
    );
  }

  if (!movieData) {
    return (
      <AdminLayout>
        <div className="text-center py-16">
          <h2 className="text-2xl text-white mb-4">Không tìm thấy phim</h2>
          <Button onClick={() => navigate('/admin/movies')}>
            Quay lại
          </Button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate('/admin/movies')}
            className="flex items-center gap-2 text-gray-netflix-light hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Quay lại</span>
          </button>

          <div className="flex gap-3">
            <Button
              variant="outline"
              leftIcon={<Eye className="w-5 h-5" />}
              onClick={() => window.open(`/movie/${id}${typeHint === 'tv' ? '?type=tv' : ''}`, '_blank')}
            >
              Xem trên trang web
            </Button>
            <Button
              variant="danger"
              leftIcon={<Trash2 className="w-5 h-5" />}
              onClick={() => setShowDeleteModal(true)}
            >
              Xóa phim
            </Button>
            <Button
              variant="primary"
              leftIcon={<Save className="w-5 h-5" />}
              onClick={handleSave}
              isLoading={saving}
            >
              Lưu thay đổi
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Movie Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info */}
            <div className="bg-dark-lighter rounded-lg p-6 border border-dark">
              <h2 className="text-2xl font-bold text-white mb-6">
                Thông tin cơ bản
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-netflix-light mb-2">
                    Tiêu đề
                  </label>
                  <p className="text-xl text-white font-semibold">
                    {movieData.title}
                  </p>
                </div>

                <div>
                  <label className="block text-sm text-gray-netflix-light mb-2">
                    Tiêu đề gốc
                  </label>
                  <p className="text-white">{movieData.originalTitle}</p>
                </div>

                <div>
                  <label className="block text-sm text-gray-netflix-light mb-2">
                    ID
                  </label>
                  <div className="flex flex-col gap-1">
                    <p className="text-white font-mono">DB: {movieData.dbId || id}</p>
                    <p className="text-white font-mono">TMDB: {movieData.tmdbId || 'Chưa có'}</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-netflix-light mb-2">
                    Mô tả
                  </label>
                  <p className="text-gray-netflix-light leading-relaxed">
                    {movieData.overview || 'Chưa có mô tả'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-netflix-light mb-2">
                      Ngày phát hành
                    </label>
                    <p className="text-white">{movieData.releaseDate || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-netflix-light mb-2">
                      Thời lượng
                    </label>
                    <p className="text-white">{movieData.runtime || 'N/A'} phút</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-netflix-light mb-2">
                    Thể loại
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {movieData.genres?.map((genre) => (
                      <span
                        key={genre.id || genre.name}
                        className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm"
                      >
                        {genre.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Streaming Info */}
            <div className="bg-dark-lighter rounded-lg p-6 border border-dark">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">
                  Thông tin Streaming
                </h2>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<RefreshCw className="w-4 h-4" />}
                  onClick={handleRefreshStreaming}
                >
                  Làm mới
                </Button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-netflix-light mb-2">
                    PhimAPI Slug (trước đây OPhim)
                  </label>
                  <Input
                    value={formData.ophimSlug}
                    onChange={(e) => setFormData({ ...formData, ophimSlug: e.target.value })}
                    placeholder="vd: avengers-endgame-2019"
                    fullWidth
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-netflix-light mb-2">
                    kkphim1 Slug
                  </label>
                  <div className="flex gap-2">
                    <Input
                      value={formData.kkphimSlug}
                      onChange={(e) => setFormData({ ...formData, kkphimSlug: e.target.value })}
                      placeholder="vd: avengers-endgame-2019"
                      fullWidth
                    />
                    <Button
                      variant="outline"
                      leftIcon={<Search className="w-4 h-4" />}
                      onClick={() => {
                        setKkphimSearchQuery(movieData.originalTitle || movieData.title);
                        setShowKkphimModal(true);
                      }}
                    >
                      Tìm
                    </Button>
                  </div>
                  <p className="text-xs text-gray-netflix-light mt-1">
                    Slug này dùng để lấy link embed và đồng bộ episodes từ kkphim1
                  </p>
                </div>

                <div>
                  <label className="block text-sm text-gray-netflix-light mb-2">
                    Trạng thái link xem
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.hasStream}
                      onChange={(e) => setFormData({ ...formData, hasStream: e.target.checked })}
                      className="w-4 h-4 rounded border-gray-netflix bg-dark text-primary"
                    />
                    <span className="text-white">Có link xem</span>
                  </div>
                </div>

                {/* Display episode and season count from DB */}
                {(dbMovieData?.type === 'series' || dbMovieData?.episodes?.length > 0 || streamingData) && (
                  <div className="bg-dark rounded-lg p-4 space-y-2">
                    {streamingData && (
                      <p className="text-sm text-green-500 mb-2">
                        ✓ Đã tìm thấy link streaming từ PhimAPI
                      </p>
                    )}
                    <div className="grid grid-cols-2 gap-3 text-xs text-gray-netflix">
                      <div>
                        <span className="font-semibold">Số tập đã lưu:</span>
                        <span className="ml-2 text-white">{dbMovieData?.numberOfEpisodes || dbMovieData?.episodes?.length || 0}</span>
                      </div>
                      {dbMovieData?.numberOfSeasons > 0 && (
                        <div>
                          <span className="font-semibold">Số mùa:</span>
                          <span className="ml-2 text-white">{dbMovieData?.numberOfSeasons}</span>
                        </div>
                      )}
                    </div>
                    {streamingData?.episode_total && (
                      <p className="text-xs text-gray-netflix border-t border-dark pt-2">
                        Tổng số tập từ PhimAPI: <span className="text-white">{streamingData.episode_total}</span>
                      </p>
                    )}
                  </div>
                )}

                {formData.kkphimSlug && (
                  <div className="border-t border-dark pt-4">
                    <Button
                      variant="primary"
                      fullWidth
                      leftIcon={<List className="w-4 h-4" />}
                      onClick={handleSyncEpisodes}
                    >
                      Đồng bộ Episodes từ kkphim1
                    </Button>
                    <p className="text-xs text-gray-netflix-light mt-2 text-center">
                      Tự động tạo/cập nhật episodes từ kkphim1 API
                    </p>
                  </div>
                )}

                <p className="text-xs text-gray-netflix-light border-t border-dark pt-4">
                  Để chỉnh sửa từng tập, hãy sử dụng phần <strong>Tập phim</strong> ngay trong trang chỉnh sửa phim.
                </p>
              </div>
            </div>

            {/* Status */}
            <div className="bg-dark-lighter rounded-lg p-6 border border-dark">
              <h2 className="text-2xl font-bold text-white mb-6">
                Trạng thái
              </h2>

              <div>
                <label className="block text-sm text-gray-netflix-light mb-2">
                  Trạng thái phim
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-4 py-2 bg-dark text-white rounded-md border-2 border-transparent focus:border-primary focus:outline-none"
                >
                  <option value="active">Hoạt động</option>
                  <option value="inactive">Tạm ẩn</option>
                  <option value="coming_soon">Sắp ra mắt</option>
                </select>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Poster */}
            <div className="bg-dark-lighter rounded-lg p-6 border border-dark">
              <h3 className="text-lg font-semibold text-white mb-4">Poster</h3>
              <img
                src={getTMDBImageURL(movieData.posterPath, 'large', 'poster') || '/no-poster.png'}
                alt={movieData.title}
                className="w-full rounded-lg"
                onError={e => { e.target.onerror = null; e.target.src = '/no-poster.png'; }}
              />
            </div>

            {/* Stats */}
            <div className="bg-dark-lighter rounded-lg p-6 border border-dark">
              <h3 className="text-lg font-semibold text-white mb-4">
                Thống kê TMDB
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-netflix-light">Đánh giá:</span>
                  <span className="text-white font-semibold">
                    {Number(movieData.voteAverage || 0).toFixed(1)}/10
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-netflix-light">Số lượt đánh giá:</span>
                  <span className="text-white">
                    {(movieData.voteCount ?? 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-netflix-light">Độ phổ biến:</span>
                  <span className="text-white">
                    {Number(movieData.popularity || 0).toFixed(0)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Delete Confirmation */}
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={handleDelete}
          title="Xóa phim"
          message={`Bạn có chắc chắn muốn xóa phim "${movieData.title}"?`}
          confirmText="Xóa"
          variant="danger"
        />

        {/* kkphim1 Search Modal */}
        <Modal
          isOpen={showKkphimModal}
          onClose={() => setShowKkphimModal(false)}
          title="Tìm phim trên kkphim1"
        >
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Nhập tên phim..."
                value={kkphimSearchQuery}
                onChange={(e) => setKkphimSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearchKkphim()}
                fullWidth
              />
              <Button
                leftIcon={<Search className="w-4 h-4" />}
                onClick={handleSearchKkphim}
                disabled={searchingKkphim}
              >
                {searchingKkphim ? 'Đang tìm...' : 'Tìm'}
              </Button>
            </div>

            {kkphimResults.length > 0 && (
              <div className="max-h-96 overflow-y-auto space-y-2">
                {kkphimResults.map((item, index) => (
                  <div
                    key={index}
                    className="bg-dark-lighter p-4 rounded-lg border border-dark hover:border-primary cursor-pointer transition-colors"
                    onClick={() => handleSelectKkphimSlug(item.slug)}
                  >
                    <div className="flex gap-3">
                      <img
                        src={item.poster_url || item.thumb_url}
                        alt={item.name}
                        className="w-16 h-24 object-cover rounded"
                        onError={(e) => { e.target.src = '/no-poster.png'; }}
                      />
                      <div className="flex-1">
                        <h3 className="text-white font-semibold mb-1">{item.name}</h3>
                        <p className="text-sm text-gray-netflix-light mb-1">{item.origin_name}</p>
                        <p className="text-xs text-gray-netflix">
                          {item.year} • {item.type}
                        </p>
                        <p className="text-xs text-primary mt-2 font-mono">
                          slug: {item.slug}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!searchingKkphim && kkphimResults.length === 0 && kkphimSearchQuery && (
              <p className="text-center text-gray-netflix-light py-8">
                Không tìm thấy kết quả
              </p>
            )}
          </div>
        </Modal>
      </div>
    </AdminLayout>
  );
};

export default MovieDetailManagementPage;
