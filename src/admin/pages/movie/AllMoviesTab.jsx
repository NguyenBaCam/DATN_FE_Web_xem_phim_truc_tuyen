import { useState, useEffect } from 'react';
import { Star, Settings, Plus, Search, Filter, X, Trash2, Edit } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../components/DataTable/DataTable';
import Button from '../../../components/common/Button/Button';
import Input from '../../../components/common/Input/Input';
import { getTMDBImageURL } from '../../../config';
import { formatNumber } from '../../../utils/helpers';
import { formatDate } from '../../../utils/formatDate';
import adminApi from '../../api/adminApi';
import { ConfirmModal } from '../../../components/common/Modal/Modal';
import { FALLBACK_THUMB } from '../../constants/placeholders';

const AllMoviesTab = () => {
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [selectedMovies, setSelectedMovies] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [filters, setFilters] = useState({
    type: '',
    status: '',
    year: ''
  });

  useEffect(() => {
    fetchMovies(currentPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, filters.type, filters.status, filters.year]);

  const fetchMovies = async (pageOverride) => {
    setLoading(true);
    try {
      const response = await adminApi.getMovies({
        page: pageOverride || currentPage,
        limit: 20,
        search: searchQuery,
        type: filters.type || undefined,
        status: filters.status || undefined,
        year: filters.year || undefined
      });

      const payload = response.data?.data || response.data || {};
      const list = payload.movies || payload.data || payload;
      const normalized = Array.isArray(list) ? list : [];

      setMovies(normalized);
      setTotalPages(payload.pagination?.totalPages || 1);
    } catch (error) {
      console.error('Error fetching movies:', error);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    fetchMovies(1);
  };

  const handleApplyFilters = () => {
    setCurrentPage(1);
    fetchMovies(1);
  };

  const handleClearFilters = () => {
    setFilters({ type: '', status: '', year: '' });
    setSearchQuery('');
    setCurrentPage(1);
    fetchMovies(1);
  };

  const handleDeleteSelected = async () => {
    if (selectedMovies.length === 0) return;
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    setDeleteLoading(true);
    try {
      await Promise.all(selectedMovies.map(id => adminApi.deleteMovie(id)));
      setSelectedMovies([]);
      setShowDeleteModal(false);
      await fetchMovies();
    } catch (error) {
      alert('Lỗi xóa phim: ' + error.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  const columns = [
    {
      key: 'id',
      label: 'ID',
      render: (value) => <span className="font-mono">#{value}</span>,
      width: 60
    },
    {
      key: 'title',
      label: 'Phim',
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <img
            src={getTMDBImageURL(row.posterPath, 'small', 'poster')}
            alt={value}
            className="w-12 h-16 object-cover rounded"
            onError={(e) => { e.target.src = FALLBACK_THUMB; }}
          />
          <div>
            <p className="text-white font-medium line-clamp-1">{value}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-gray-netflix">
                {formatDate(row.releaseDate, 'yyyy')}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded ${
                row.type === 'series' 
                  ? 'bg-blue-500/20 text-blue-400' 
                  : 'bg-purple-500/20 text-purple-400'
              }`}>
                {row.type === 'series' ? 'Phim bộ' : 'Phim lẻ'}
              </span>
              {row.type === 'series' && row.episodes && (
                <span className="text-xs text-gray-netflix">
                  {row.episodes.length} tập
                </span>
              )}
            </div>
          </div>
        </div>
      )
    },
    {
      key: 'voteAverage',
      label: 'Đánh giá',
      render: (value) => (
        <div className="flex items-center gap-1">
          <Star className="w-4 h-4 text-yellow-500 fill-current" />
          <span className="text-white font-semibold">{Number(value ?? 0).toFixed(1)}</span>
        </div>
      )
    },
    {
      key: 'voteCount',
      label: 'Lượt đánh giá',
      render: (value) => <span className="text-gray-netflix-light">{formatNumber(value)}</span>
    },
    {
      key: 'viewCount',
      label: 'Lượt xem',
      render: (value) => <span className="text-gray-netflix-light">{formatNumber(value)}</span>
    },
    {
      key: 'isActive',
      label: 'Trạng thái',
      render: (value) => (
        <span className={`px-2 py-1 rounded text-xs font-medium ${
          value ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
        }`}>
          {value ? 'Hoạt động' : 'Ẩn'}
        </span>
      )
    },
    {
      key: 'actions',
      label: 'Thao tác',
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(`/admin/movies/edit/${row.id}`)}
            className="p-2 text-green-400 hover:bg-green-500/10 rounded transition"
            title="Chỉnh sửa"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDeleteMovie(row.id)}
            className="p-2 text-red-400 hover:bg-red-500/10 rounded transition"
            title="Xóa"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  const handleDeleteMovie = async (movieId) => {
    if (confirm('Bạn chắc chắn muốn xóa phim này?')) {
      try {
        await adminApi.deleteMovie(movieId);
        await fetchMovies();
      } catch (error) {
        alert('Lỗi xóa phim: ' + error.message);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Tất cả phim</h3>
        <Button
          variant="primary"
          size="sm"
          onClick={() => navigate('/admin/movies/create')}
        >
          <Plus className="w-4 h-4 mr-2" />
          Thêm phim
        </Button>
      </div>

      {/* Search & Filter */}
      <div className="space-y-4">
        <div className="flex gap-3">
          <div className="flex-1">
            <Input
              placeholder="Tìm kiếm phim..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <Button variant="secondary" onClick={handleSearch}>
            <Search className="w-4 h-4" />
          </Button>
          <Button 
            variant="secondary"
            onClick={() => setShowFilterPanel(!showFilterPanel)}
          >
            <Filter className="w-4 h-4" />
          </Button>
        </div>

        {/* Filter Panel */}
        {showFilterPanel && (
          <div className="bg-dark-lighter p-4 rounded-lg space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-gray-netflix-light mb-2">Loại phim</label>
                <select
                  value={filters.type}
                  onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                  className="w-full px-3 py-2 bg-dark border border-dark-lighter rounded text-white text-sm"
                >
                  <option value="">Tất cả</option>
                  <option value="single">Phim lẻ</option>
                  <option value="series">Phim bộ</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-netflix-light mb-2">Năm phát hành</label>
                <Input
                  type="number"
                  placeholder="2024"
                  value={filters.year}
                  onChange={(e) => setFilters({ ...filters, year: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-netflix-light mb-2">Trạng thái</label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  className="w-full px-3 py-2 bg-dark border border-dark-lighter rounded text-white text-sm"
                >
                  <option value="">Tất cả</option>
                  <option value="Released">Đã phát hành</option>
                  <option value="Post Production">Hậu kỳ</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="primary" size="sm" onClick={handleApplyFilters}>
                Áp dụng
              </Button>
              <Button variant="secondary" size="sm" onClick={handleClearFilters}>
                Xóa bộ lọc
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Bulk Actions */}
      {selectedMovies.length > 0 && (
        <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-lg flex items-center justify-between">
          <span className="text-blue-400">{selectedMovies.length} phim được chọn</span>
          <Button
            variant="danger"
            size="sm"
            onClick={handleDeleteSelected}
          >
            Xóa tất cả
          </Button>
        </div>
      )}

      {/* Table */}
      <DataTable
        columns={columns}
        data={movies}
        loading={loading}
        selectable={true}
        selectedIds={selectedMovies}
        onSelectChange={setSelectedMovies}
        searchable={false}
        pagination={false}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            Trước
          </Button>
          <span className="text-white px-4 text-sm">
            Trang {currentPage} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            Sau
          </Button>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={confirmDelete}
        title="Xóa phim"
        message={`Bạn có chắc muốn xóa ${selectedMovies.length} phim? Thao tác này không thể hoàn tác.`}
        confirmText="Xóa"
        cancelText="Hủy"
        loading={deleteLoading}
      />
    </div>
  );
};

export default AllMoviesTab;
