import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Power, Search, RefreshCw } from 'lucide-react';
import DataTable from '../../components/DataTable/DataTable';
import Button from '../../../components/common/Button/Button';
import Input from '../../../components/common/Input/Input';
import Modal, { ConfirmModal } from '../../../components/common/Modal/Modal';
import axiosClient from '../../../api/axiosClient';

const GenresTab = () => {
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [syncing, setSyncing] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    isActive: true
  });

  useEffect(() => {
    fetchGenres();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchGenres = async () => {
    setLoading(true);
    try {
      const response = await axiosClient.get('/genres', {
        params: { limit: 100, search: searchQuery }
      });
      
      // Normalize dữ liệu từ API
      const payload = response.data?.data || response.data || response;
      const list = payload.genres || payload.data || (Array.isArray(payload) ? payload : []);
      
      setGenres(Array.isArray(list) ? list : []);
    } catch (error) {
      console.error('Error fetching genres:', error);
      setGenres([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchGenres();
  };

  const handleOpenModal = (genre = null) => {
    if (genre) {
      setSelectedGenre(genre);
      setFormData({
        name: genre.name || '',
        slug: genre.slug || '',
        description: genre.description || '',
        isActive: genre.isActive !== undefined ? genre.isActive : true
      });
    } else {
      setSelectedGenre(null);
      setFormData({
        name: '',
        slug: '',
        description: '',
        isActive: true
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedGenre(null);
  };

  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const handleNameChange = (e) => {
    const name = e.target.value;
    setFormData(prev => ({
      ...prev,
      name,
      slug: generateSlug(name)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (selectedGenre) {
        // Update
        await axiosClient.put(`/genres/${selectedGenre.id}`, formData);
        alert('Cập nhật thể loại thành công!');
      } else {
        // Create
        await axiosClient.post('/genres', formData);
        alert('Thêm thể loại thành công!');
      }
      
      handleCloseModal();
      fetchGenres();
    } catch (error) {
      alert(error.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const handleDelete = async () => {
    if (!selectedGenre) return;
    
    try {
      await axiosClient.delete(`/genres/${selectedGenre.id}`);
      alert('Xóa thể loại thành công!');
      setShowDeleteModal(false);
      setSelectedGenre(null);
      fetchGenres();
    } catch (error) {
      alert(error.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const handleToggleActive = async (genre) => {
    try {
      await axiosClient.patch(`/genres/${genre.id}/toggle-active`);
      fetchGenres();
    } catch (error) {
      alert(error.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const handleSyncTMDB = async () => {
    if (!confirm('Đồng bộ thể loại từ TMDB? Thao tác này có thể mất vài giây.')) {
      return;
    }
    
    setSyncing(true);
    try {
      // TMDB genres list
      const tmdbGenres = [
        { id: 28, name: 'Hành động' },
        { id: 12, name: 'Phiêu lưu' },
        { id: 16, name: 'Hoạt hình' },
        { id: 35, name: 'Hài' },
        { id: 80, name: 'Tội phạm' },
        { id: 99, name: 'Tài liệu' },
        { id: 18, name: 'Chính kịch' },
        { id: 10751, name: 'Gia đình' },
        { id: 14, name: 'Giả tưởng' },
        { id: 36, name: 'Lịch sử' },
        { id: 27, name: 'Kinh dị' },
        { id: 10402, name: 'Nhạc' },
        { id: 9648, name: 'Bí ẩn' },
        { id: 10749, name: 'Lãng mạn' },
        { id: 878, name: 'Khoa học viễn tưởng' },
        { id: 53, name: 'Gây cấn' },
        { id: 10752, name: 'Chiến tranh' },
        { id: 37, name: 'Miền Tây' }
      ];
      
      const response = await axiosClient.post('/genres/sync/tmdb', { genres: tmdbGenres });
      
      alert(`✅ Đồng bộ thành công!\nTạo mới: ${response.data.created}\nCập nhật: ${response.data.updated}`);
      fetchGenres();
    } catch (error) {
      alert(error.response?.data?.message || 'Đồng bộ thất bại');
    } finally {
      setSyncing(false);
    }
  };

  const columns = [
    {
      key: 'id',
      label: 'ID',
      render: (value) => <span className="font-mono">#{value}</span>
    },
    {
      key: 'name',
      label: 'Tên thể loại',
      render: (value) => <span className="text-white font-medium">{value}</span>
    },
    {
      key: 'slug',
      label: 'Slug',
      render: (value) => <span className="text-gray-netflix font-mono text-sm">{value}</span>
    },
    {
      key: 'isActive',
      label: 'Trạng thái',
      render: (value, row) => (
        <button
          onClick={() => handleToggleActive(row)}
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            value 
              ? 'bg-green-500/20 text-green-400' 
              : 'bg-gray-500/20 text-gray-400'
          }`}
        >
          {value ? 'Hoạt động' : 'Tắt'}
        </button>
      )
    },
    {
      key: 'actions',
      label: 'Thao tác',
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenModal(row)}
            className="p-2 text-blue-400 hover:bg-blue-500/10 rounded transition"
            title="Chỉnh sửa"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setSelectedGenre(row);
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Quản lý thể loại</h2>
          <p className="text-sm text-gray-netflix-light mt-1">
            Quản lý các thể loại phim (Action, Romance, Horror, etc.)
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSyncTMDB}
            disabled={syncing}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Đang đồng bộ...' : 'Sync TMDB'}
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => handleOpenModal()}
          >
            <Plus className="w-4 h-4 mr-2" />
            Thêm thể loại
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="flex gap-4">
        <div className="flex-1">
          <Input
            placeholder="Tìm kiếm thể loại..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
        </div>
        <Button variant="secondary" onClick={handleSearch}>
          <Search className="w-4 h-4 mr-2" />
          Tìm kiếm
        </Button>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={genres}
        loading={loading}
        emptyMessage="Chưa có thể loại nào"
      />

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={handleCloseModal}
        title={selectedGenre ? 'Chỉnh sửa thể loại' : 'Thêm thể loại mới'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-netflix-light mb-2">
              Tên thể loại *
            </label>
            <Input
              value={formData.name}
              onChange={handleNameChange}
              placeholder="VD: Hành động, Tình cảm..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-netflix-light mb-2">
              Slug (tự động tạo)
            </label>
            <Input
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              placeholder="hanh-dong, tinh-cam..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-netflix-light mb-2">
              Mô tả
            </label>
            <textarea
              className="w-full px-4 py-2 bg-dark-lighter border border-dark rounded-lg text-white focus:outline-none focus:border-primary resize-none"
              rows="3"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Mô tả ngắn về thể loại..."
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4"
            />
            <label htmlFor="isActive" className="text-sm text-gray-netflix-light">
              Kích hoạt thể loại
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={handleCloseModal}
            >
              Hủy
            </Button>
            <Button type="submit" variant="primary">
              {selectedGenre ? 'Cập nhật' : 'Thêm mới'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Xóa thể loại"
        message={`Bạn có chắc muốn xóa thể loại "${selectedGenre?.name}"? Thao tác này không thể hoàn tác.`}
        confirmText="Xóa"
        cancelText="Hủy"
      />
    </div>
  );
};

export default GenresTab;
