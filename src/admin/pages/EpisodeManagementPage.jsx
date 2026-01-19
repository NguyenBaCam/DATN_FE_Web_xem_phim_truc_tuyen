import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Plus, Edit, Trash2, RefreshCw } from 'lucide-react';
import AdminLayout from '../components/AdminLayout/AdminLayout';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import DataTable from '../components/DataTable/DataTable';
import Button from '../../components/common/Button/Button';
import Modal, { ConfirmModal } from '../../components/common/Modal/Modal';
import Input from '../../components/common/Input/Input';
import adminApi from '../api/adminApi';

const EpisodeManagementPage = () => {
  useDocumentTitle('Admin - Quản lý tập phim');
  const location = useLocation();
  const [episodes, setEpisodes] = useState([]);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  });
  const [filters, setFilters] = useState({
    movieId: '',
    seasonNumber: ''
  });
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [selectedEpisode, setSelectedEpisode] = useState(null);
  const [syncMovieId, setSyncMovieId] = useState('');
  const [syncKkphimSlug, setSyncKkphimSlug] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [selectedMovieType, setSelectedMovieType] = useState('');
  const [manualMovieIdMode, setManualMovieIdMode] = useState(false);
  const [manualType, setManualType] = useState('movie');
  const [formData, setFormData] = useState({
    movieId: '',
    episodeNumber: '',
    seasonNumber: '1',
    title: '',
    linkEmbed: '',
    duration: 0,
    source: 'kkphim1'
  });

  // Fetch episodes
  const fetchEpisodes = async (page = 1) => {
    setLoading(true);
    try {
      const response = await adminApi.getEpisodes({
        page,
        limit: pagination.limit,
        movieId: filters.movieId ? parseInt(filters.movieId) : undefined,
        seasonNumber: filters.seasonNumber ? parseInt(filters.seasonNumber) : undefined
      });
      // axiosClient returns response.data object from server
      const dataWrapper = response.data ? response.data : response;
      const payload = dataWrapper.data || dataWrapper;
      const list = payload.episodes || payload.data || payload;
      const normalized = Array.isArray(list) ? list : [];

      setEpisodes(normalized);
      setPagination({
        page,
        limit: pagination.limit,
        total: payload.pagination?.total || normalized.length,
        totalPages: payload.pagination?.totalPages || 1
      });
    } catch (error) {
      console.error('Failed to fetch episodes:', error);
      alert('Lỗi khi tải danh sách tập phim');
    } finally {
      setLoading(false);
    }
  };

  // Fetch movies for dropdown
  const fetchMovies = async () => {
    try {
      const response = await adminApi.getMovies({ limit: 1000 });
      const dataWrapper = response.data ? response.data : response;
      const payload = dataWrapper.data || dataWrapper;
      const list = payload.data || payload.movies || payload.results || [];
      setMovies(Array.isArray(list) ? list : []);
    } catch (error) {
      console.error('Failed to fetch movies:', error);
    }
  };

  useEffect(() => {
    fetchMovies();
    fetchEpisodes(1);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Prefill filter movieId from query param
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const mid = params.get('movieId') || params.get('movieid');
    if (mid) {
      setFilters(prev => ({ ...prev, movieId: mid }));
      setSyncMovieId(String(mid));
    }
  }, [location.search]);

  // Track selected movie type to adjust season UI
  useEffect(() => {
    if (!filters.movieId) {
      setSelectedMovieType('');
      return;
    }
    const mv = movies.find(m => String(m.id) === String(filters.movieId));
    setSelectedMovieType(mv?.type || mv?.movieType || '');
  }, [filters.movieId, movies]);

  // Handle filter change
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Apply filters
  const applyFilters = () => {
    fetchEpisodes(1);
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      movieId: '',
      seasonNumber: ''
    });
    fetchEpisodes(1);
  };

  // Open modal for create
  const handleCreate = () => {
    setSelectedEpisode(null);
    setFormData({
      movieId: '',
      episodeNumber: '',
      seasonNumber: '1',
      title: '',
      linkEmbed: '',
      duration: 0,
      source: 'kkphim1'
    });
    setShowModal(true);
  };

  // Open modal for edit
  const handleEdit = (episode) => {
    setSelectedEpisode(episode);
    setFormData({
      movieId: episode.movieId,
      episodeNumber: episode.episodeNumber,
      seasonNumber: episode.seasonNumber,
      title: episode.title,
      linkEmbed: episode.linkEmbed || '',
      duration: episode.duration,
      source: episode.source
    });
    setShowModal(true);
  };

  // Handle form input change
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: ['duration', 'episodeNumber', 'seasonNumber', 'movieId'].includes(name) ? parseInt(value) : value
    }));
  };

  // Handle form submission
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.movieId || !formData.episodeNumber) {
      alert('Vui lòng nhập thông tin bắt buộc');
      return;
    }

    setLoading(true);
    try {
      if (selectedEpisode) {
        // Update
        const response = await adminApi.updateEpisode(selectedEpisode.id, formData);
        if (response.data.success) {
          alert('Cập nhật tập phim thành công');
          setShowModal(false);
          fetchEpisodes(pagination.page);
        }
      } else {
        // Create
        const response = await adminApi.createEpisode(formData);
        if (response.data.success) {
          alert('Tạo tập phim thành công');
          setShowModal(false);
          fetchEpisodes(1);
        }
      }
    } catch (error) {
      console.error('Failed to save episode:', error);
      alert(error.response?.data?.message || 'Lỗi khi lưu tập phim');
    } finally {
      setLoading(false);
    }
  };

  // Handle delete confirmation
  const handleDeleteClick = (episode) => {
    setSelectedEpisode(episode);
    setShowDeleteModal(true);
  };

  // Handle delete confirmation
  const handleConfirmDelete = async () => {
    setLoading(true);
    try {
      const response = await adminApi.deleteEpisode(selectedEpisode.id);
      if (response.data.success) {
        alert('Xóa tập phim thành công');
        setShowDeleteModal(false);
        fetchEpisodes(pagination.page);
      }
    } catch (error) {
      console.error('Failed to delete episode:', error);
      alert('Lỗi khi xóa tập phim');
    } finally {
      setLoading(false);
    }
  };

  // Handle toggle status
  const handleToggleStatus = async (episodeId) => {
    setLoading(true);
    try {
      const response = await adminApi.toggleEpisodeStatus(episodeId);
      if (response.data.success) {
        fetchEpisodes(pagination.page);
      }
    } catch (error) {
      console.error('Failed to toggle episode status:', error);
      alert('Lỗi khi cập nhật trạng thái');
    } finally {
      setLoading(false);
    }
  };

  // Handle sync from kkphim1
  const handleSyncKkphim1 = async () => {
    if (!syncMovieId || !syncKkphimSlug) {
      alert('Vui lòng nhập Movie ID và kkphim slug');
      return;
    }

    setSyncing(true);
    try {
      const mv = movies.find(m => String(m.id) === String(syncMovieId));
      const type = mv ? (mv?.type === 'series' ? 'tv' : (mv?.movieType === 'series' ? 'tv' : 'movie')) : manualType;
      const tmdbId = mv?.tmdbId || undefined;
      const response = await adminApi.syncEpisodesFromKkphim1(syncMovieId, syncKkphimSlug, type, tmdbId);
      if (response.data.success) {
        alert(response.data.data.message);
        setShowSyncModal(false);
        setSyncMovieId('');
        setSyncKkphimSlug('');
        fetchEpisodes(1);
      }
    } catch (error) {
      console.error('Failed to sync episodes:', error);
      alert(error.response?.data?.message || error.message || 'Lỗi khi đồng bộ tập phim');
    } finally {
      setSyncing(false);
    }
  };

  const columns = [
    {
      key: 'id',
      label: 'ID',
      render: (value) => <span className="font-mono">#{value}</span>,
      width: '80px'
    },
    {
      key: 'movie.title',
      label: 'Tên phim',
      render: (value, row) => (
        <span className="text-white font-medium">{row.movie?.title || '-'}</span>
      ),
    },
    {
      key: 'seasonNumber',
      label: 'Mùa',
      render: (value) => <span>Mùa {value}</span>,
      width: '80px'
    },
    {
      key: 'episodeNumber',
      label: 'Tập',
      render: (value) => <span>Tập {value}</span>,
      width: '80px'
    },
    {
      key: 'title',
      label: 'Tên tập',
      render: (value) => (
        <span className="text-gray-netflix-light text-sm">
          {value || '-'}
        </span>
      ),
    },
    {
      key: 'source',
      label: 'Nguồn',
      render: (value) => (
        <span className="text-blue-400 text-sm">{value}</span>
      ),
      width: '100px'
    },
    {
      key: 'isActive',
      label: 'Trạng thái',
      render: (value) => (
        <span className={value ? 'text-green-500' : 'text-red-500'}>
          {value ? '✓ Hoạt động' : '✗ Không hoạt động'}
        </span>
      ),
      width: '120px'
    },
  ];

  const actions = (episode) => (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleEdit(episode)}
        leftIcon={<Edit className="w-4 h-4" />}
      >
        Sửa
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleToggleStatus(episode.id)}
      >
        <span className="text-blue-400">{episode.isActive ? 'Tắt' : 'Bật'}</span>
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleDeleteClick(episode)}
        leftIcon={<Trash2 className="w-4 h-4 text-red-500" />}
      >
        <span className="text-red-500">Xóa</span>
      </Button>
    </>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Quản lý tập phim
            </h1>
            <p className="text-gray-netflix-light">
              Quản lý các tập phim bộ và phiên bản phim lẻ
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              variant="secondary"
              leftIcon={<RefreshCw className="w-5 h-5" />}
              onClick={() => {
                // Prefill movie from current filter if available
                if (filters.movieId) {
                  setSyncMovieId(String(filters.movieId));
                  const mv = movies.find(m => String(m.id) === String(filters.movieId));
                  if (mv?.kkphimSlug) setSyncKkphimSlug(mv.kkphimSlug);
                }
                setShowSyncModal(true);
              }}
            >
              Đồng bộ kkphim1
            </Button>
            <Button
              variant="primary"
              leftIcon={<Plus className="w-5 h-5" />}
              onClick={handleCreate}
            >
              Thêm tập phim
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-gray-netflix-dark rounded-lg p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-white text-sm mb-2 block">Lọc theo phim</label>
              <select
                name="movieId"
                value={filters.movieId}
                onChange={handleFilterChange}
                className="w-full bg-gray-netflix-light border border-gray-netflix text-white rounded px-3 py-2 text-sm"
              >
                <option value="">Tất cả phim</option>
                {movies.map(movie => (
                  <option key={movie.id} value={movie.id}>{movie.title}</option>
                ))}
              </select>
            </div>
            {selectedMovieType === 'series' && (
              <div>
                <label className="text-white text-sm mb-2 block">Lọc theo mùa</label>
                <Input
                  type="number"
                  name="seasonNumber"
                  value={filters.seasonNumber}
                  onChange={handleFilterChange}
                  placeholder="Nhập số mùa"
                />
              </div>
            )}
            <div className="flex items-end gap-2">
              <Button
                variant="secondary"
                onClick={applyFilters}
                className="flex-1"
              >
                Lọc
              </Button>
              <Button
                variant="ghost"
                onClick={resetFilters}
                className="flex-1"
              >
                Reset
              </Button>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <DataTable
          columns={columns}
          data={episodes}
          loading={loading}
          actions={actions}
        />

        {/* Add/Edit Modal */}
        <Modal
          isOpen={showModal}
          onClose={() => {
            setShowModal(false);
            setSelectedEpisode(null);
          }}
          title={selectedEpisode ? 'Chỉnh sửa tập phim' : 'Thêm tập phim mới'}
        >
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label className="text-white text-sm mb-2 block">Phim *</label>
              <select
                name="movieId"
                value={formData.movieId}
                onChange={handleFormChange}
                className="w-full bg-gray-netflix-light border border-gray-netflix text-white rounded px-3 py-2 text-sm"
                required
              >
                <option value="">Chọn phim</option>
                {movies.map(movie => (
                  <option key={movie.id} value={movie.id}>{movie.title}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {(() => {
                const mv = movies.find(m => String(m.id) === String(formData.movieId));
                const formMovieType = mv?.type || mv?.movieType || '';
                if (formMovieType === 'series') {
                  return (
                    <div>
                      <Input
                        label="Mùa *"
                        type="number"
                        name="seasonNumber"
                        value={formData.seasonNumber}
                        onChange={handleFormChange}
                        min={1}
                        required
                      />
                    </div>
                  );
                }
                // For single movies, hide and default to season 1
                if (formData.seasonNumber !== 1) {
                  setFormData(prev => ({ ...prev, seasonNumber: 1 }));
                }
                return <div />;
              })()}
              <div>
                {(() => {
                  const mv = movies.find(m => String(m.id) === String(formData.movieId));
                  const formMovieType = mv?.type || mv?.movieType || '';
                  const isSingle = formMovieType === 'single';
                  if (isSingle && formData.episodeNumber !== 1) {
                    // Force episode 1 for single movies
                    setFormData(prev => ({ ...prev, episodeNumber: 1 }));
                  }
                  return (
                    <Input
                      label={isSingle ? "Tập (mặc định 1)" : "Tập *"}
                      type="number"
                      name="episodeNumber"
                      value={formData.episodeNumber}
                      onChange={handleFormChange}
                      min={1}
                      required
                      disabled={isSingle}
                    />
                  );
                })()}
              </div>
            </div>

            <Input
              label="Tên tập"
              name="title"
              value={formData.title}
              onChange={handleFormChange}
              placeholder="Ví dụ: Tập 1 - Bắt đầu hành trình"
              fullWidth
            />

            <Input
              label="Link Embed"
              name="linkEmbed"
              value={formData.linkEmbed}
              onChange={handleFormChange}
              placeholder="Link phát video (YouTube embed, MP4, HLS m3u8, ...)"
              fullWidth
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Thời lượng (giây)"
                type="number"
                name="duration"
                value={formData.duration}
                onChange={handleFormChange}
                min={0}
              />
              <div>
                <label className="text-white text-sm mb-2 block">Nguồn</label>
                <select
                  name="source"
                  value={formData.source}
                  onChange={handleFormChange}
                  className="w-full bg-gray-netflix-light border border-gray-netflix text-white rounded px-3 py-2 text-sm"
                >
                  <option value="kkphim1">kkphim1</option>
                  <option value="ophim">ophim</option>
                  <option value="custom">custom</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowModal(false)}
              >
                Hủy
              </Button>
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? 'Đang lưu...' : selectedEpisode ? 'Cập nhật' : 'Thêm mới'}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Sync Modal */}
        <Modal
          isOpen={showSyncModal}
          onClose={() => {
            setShowSyncModal(false);
            setSyncMovieId('');
            setSyncKkphimSlug('');
          }}
          title="Đồng bộ tập phim từ kkphim1"
        >
          <div className="space-y-4">
            <p className="text-gray-netflix-light text-sm">
              Đồng bộ tất cả tập phim từ kkphim1 API dựa trên slug
            </p>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-white text-sm">Chọn phim *</label>
                <button type="button" className="text-xs text-blue-400" onClick={() => setManualMovieIdMode(v => !v)}>
                  {manualMovieIdMode ? 'Chọn từ danh sách' : 'Nhập ID thủ công'}
                </button>
              </div>
              {manualMovieIdMode ? (
                <Input
                  type="number"
                  value={syncMovieId}
                  onChange={(e) => setSyncMovieId(e.target.value)}
                  placeholder="Nhập ID nội bộ hoặc TMDB ID"
                  fullWidth
                  required
                />
              ) : (
                <select
                  value={syncMovieId}
                  onChange={(e) => setSyncMovieId(e.target.value)}
                  className="w-full bg-gray-netflix-light border border-gray-netflix text-white rounded px-3 py-2 text-sm"
                  required
                >
                  <option value="">-- Chọn phim --</option>
                  {movies.map(movie => (
                    <option key={movie.id} value={movie.id}>{movie.title}</option>
                  ))}
                </select>
              )}
              {manualMovieIdMode && (
                <div className="mt-2">
                  <label className="text-white text-sm mb-2 block">Loại dữ liệu</label>
                  <select
                    value={manualType}
                    onChange={(e) => setManualType(e.target.value)}
                    className="w-full bg-gray-netflix-light border border-gray-netflix text-white rounded px-3 py-2 text-sm"
                  >
                    <option value="movie">Phim lẻ (movie)</option>
                    <option value="tv">Phim bộ (tv)</option>
                  </select>
                </div>
              )}
            </div>
            <Input
              label="kkphim Slug *"
              value={syncKkphimSlug}
              onChange={(e) => setSyncKkphimSlug(e.target.value)}
              placeholder="Ví dụ: tua-tha-va-trai-tim"
              fullWidth
              required
            />
            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowSyncModal(false)}
              >
                Hủy
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={handleSyncKkphim1}
                disabled={syncing}
              >
                {syncing ? 'Đang đồng bộ...' : 'Đồng bộ'}
              </Button>
            </div>
          </div>
        </Modal>

        {/* Delete Confirmation */}
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => {
            setShowDeleteModal(false);
            setSelectedEpisode(null);
          }}
          onConfirm={handleConfirmDelete}
          title="Xóa tập phim"
          message={`Bạn có chắc chắn muốn xóa tập ${selectedEpisode?.episodeNumber} mùa ${selectedEpisode?.seasonNumber}?`}
          confirmText="Xóa"
          variant="danger"
        />
      </div>
    </AdminLayout>
  );
};

export default EpisodeManagementPage;
