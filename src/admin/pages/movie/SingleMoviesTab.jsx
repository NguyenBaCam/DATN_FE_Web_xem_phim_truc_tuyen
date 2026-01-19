import { useState, useEffect } from 'react';
import { Star, Plus, Search, Filter, Trash2, Edit } from 'lucide-react';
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

const SingleMoviesTab = () => {
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [deleteMovie, setDeleteMovie] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [filters, setFilters] = useState({
    year: '',
    minRating: ''
  });

  useEffect(() => {
    fetchMovies(currentPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, filters.year, filters.minRating]);

  const fetchMovies = async (pageOverride) => {
    setLoading(true);
    try {
      const response = await adminApi.getMovies({
        page: pageOverride || currentPage,
        limit: 20,
        search: searchQuery,
        type: 'single',
        year: filters.year || undefined
      });

      const payload = response.data?.data || response.data || {};
      const list = payload.movies || payload.data || payload;
      const normalized = Array.isArray(list) ? list : [];

      const minRating = filters.minRating ? parseFloat(filters.minRating) : null;
      const filtered = minRating
        ? normalized.filter(m => (m.voteAverage || 0) >= minRating)
        : normalized;

      setMovies(filtered);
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
    setFilters({ year: '', minRating: '' });
    setCurrentPage(1);
    fetchMovies(1);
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
      label: 'Tên phim',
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
            <p className="text-xs text-gray-netflix">
              {formatDate(row.releaseDate, 'yyyy')}
            </p>
          </div>
        </div>
      )
    },
    {
      key: 'runtime',
      label: 'Thời lượng',
      render: (value) => (
        <span className="text-gray-netflix-light">{value ? `${value} phút` : 'N/A'}</span>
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
      key: 'viewCount',
      label: 'Lượt xem',
      render: (value) => <span className="text-gray-netflix-light">{formatNumber(value)}</span>
    },
    {
      key: 'linkEmbed',
      label: 'Video',
      render: (value) => (
        <span className={`text-xs px-2 py-1 rounded ${
          value 
            ? 'bg-green-500/20 text-green-400' 
            : 'bg-red-500/20 text-red-400'
        }`}>
          {value ? '✓ Có' : '✗ Chưa'}
        </span>
      )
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
            onClick={() => {
              setDeleteMovie(row);
              setShowDeleteModal(true);
            }}
            className="p-2 text-red-400 hover:bg-red-500/10 rounded transition"
            title="Xóa"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  const confirmDelete = async () => {
    try {
      await adminApi.deleteMovie(deleteMovie.id);
      setShowDeleteModal(false);
      setDeleteMovie(null);
      await fetchMovies();
    } catch (error) {
      alert('Lỗi xóa phim: ' + error.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Phim lẻ</h3>
        <Button
          variant="primary"
          size="sm"
          onClick={() => navigate('/admin/movies/create')}
        >
          <Plus className="w-4 h-4 mr-2" />
          Thêm phim lẻ
        </Button>
      </div>

      {/* Search & Filter */}
      <div className="space-y-4">
        <div className="flex gap-3">
          <div className="flex-1">
            <Input
              placeholder="Tìm kiếm phim lẻ..."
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
            <div className="grid grid-cols-2 gap-4">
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
                <label className="block text-sm text-gray-netflix-light mb-2">Đánh giá tối thiểu</label>
                <Input
                  type="number"
                  placeholder="7.0"
                  step="0.1"
                  min="0"
                  max="10"
                  value={filters.minRating}
                  onChange={(e) => setFilters({ ...filters, minRating: e.target.value })}
                />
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

      {/* Table */}
      <DataTable
        columns={columns}
        data={movies}
        loading={loading}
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
        title="Xóa phim lẻ"
        message={`Bạn có chắc muốn xóa "${deleteMovie?.title}"?`}
        confirmText="Xóa"
        cancelText="Hủy"
      />
    </div>
  );
};

export default SingleMoviesTab;
