import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import AdminLayout from '../components/AdminLayout/AdminLayout';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import DataTable from '../components/DataTable/DataTable';
import Button from '../../components/common/Button/Button';
import Modal, { ConfirmModal } from '../../components/common/Modal/Modal';
import Input from '../../components/common/Input/Input';
import adminApi from '../api/adminApi';

const CategoryManagementPage = () => {
  useDocumentTitle('Admin - Quản lý danh mục');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: '',
    displayOrder: 0
  });

  // Fetch categories
  const fetchCategories = async (page = 1, search = '') => {
    setLoading(true);
    try {
      const response = await adminApi.getCategories({
        page,
        limit: pagination.limit,
        search
      });

      const payload = response.data?.data || response.data || {};
      const list = payload.categories || payload.data || payload;
      const normalized = Array.isArray(list) ? list : [];

      setCategories(normalized);
      setPagination({
        page,
        limit: pagination.limit,
        total: payload.pagination?.total || normalized.length,
        totalPages: payload.pagination?.totalPages || 1
      });
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      alert('Lỗi khi tải danh sách thể loại');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories(1, searchTerm);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle search
  const handleSearch = (value) => {
    setSearchTerm(value);
    fetchCategories(1, value);
  };

  // Open modal for create
  const handleCreate = () => {
    setSelectedCategory(null);
    setFormData({
      name: '',
      description: '',
      icon: '',
      displayOrder: 0
    });
    setShowModal(true);
  };

  // Open modal for edit
  const handleEdit = (category) => {
    setSelectedCategory(category);
    setFormData({
      name: category.name,
      description: category.description,
      icon: category.icon,
      displayOrder: category.displayOrder
    });
    setShowModal(true);
  };

  // Handle form input change
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'displayOrder' ? parseInt(value) : value
    }));
  };

  // Handle form submission
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      alert('Vui lòng nhập tên thể loại');
      return;
    }

    setLoading(true);
    try {
      if (selectedCategory) {
        // Update
        const response = await adminApi.updateCategory(selectedCategory.id, formData);
        if (response.data.success) {
          alert('Cập nhật thể loại thành công');
          setShowModal(false);
          fetchCategories(pagination.page, searchTerm);
        }
      } else {
        // Create
        const response = await adminApi.createCategory(formData);
        if (response.data.success) {
          alert('Tạo thể loại thành công');
          setShowModal(false);
          fetchCategories(1, searchTerm);
        }
      }
    } catch (error) {
      console.error('Failed to save category:', error);
      alert(error.response?.data?.message || 'Lỗi khi lưu thể loại');
    } finally {
      setLoading(false);
    }
  };

  // Handle delete confirmation
  const handleDeleteClick = (category) => {
    setSelectedCategory(category);
    setShowDeleteModal(true);
  };

  // Handle delete confirmation
  const handleConfirmDelete = async () => {
    setLoading(true);
    try {
      const response = await adminApi.deleteCategory(selectedCategory.id);
      if (response.data.success) {
        alert('Xóa thể loại thành công');
        setShowDeleteModal(false);
        fetchCategories(pagination.page, searchTerm);
      }
    } catch (error) {
      console.error('Failed to delete category:', error);
      alert('Lỗi khi xóa thể loại');
    } finally {
      setLoading(false);
    }
  };

  // Handle toggle status
  const handleToggleStatus = async (categoryId) => {
    setLoading(true);
    try {
      const response = await adminApi.toggleCategoryStatus(categoryId);
      if (response.data.success) {
        fetchCategories(pagination.page, searchTerm);
      }
    } catch (error) {
      console.error('Failed to toggle category status:', error);
      alert('Lỗi khi cập nhật trạng thái');
    } finally {
      setLoading(false);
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
      key: 'name',
      label: 'Tên thể loại',
      render: (value) => (
        <span className="text-white font-medium">{value}</span>
      ),
    },
    {
      key: 'description',
      label: 'Mô tả',
      render: (value) => (
        <span className="text-gray-netflix-light text-sm">
          {value ? value.substring(0, 50) + '...' : '-'}
        </span>
      ),
    },
    {
      key: 'displayOrder',
      label: 'Thứ tự',
      render: (value) => <span>{value}</span>,
      width: '80px'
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

  const actions = (category) => (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleEdit(category)}
        leftIcon={<Edit className="w-4 h-4" />}
      >
        Sửa
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleToggleStatus(category.id)}
      >
        <span className="text-blue-400">{category.isActive ? 'Tắt' : 'Bật'}</span>
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleDeleteClick(category)}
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
              Quản lý thể loại
            </h1>
            <p className="text-gray-netflix-light">
              Quản lý danh mục phim
            </p>
          </div>

          <Button
            variant="primary"
            leftIcon={<Plus className="w-5 h-5" />}
            onClick={handleCreate}
          >
            Thêm thể loại
          </Button>
        </div>

        {/* Search */}
        <div className="bg-gray-netflix-dark rounded-lg p-4">
          <Input
            placeholder='Tìm kiếm thể loại...'
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            fullWidth
          />
        </div>

        {/* Data Table */}
        <DataTable
          columns={columns}
          data={categories}
          loading={loading}
          actions={actions}
        />

        {/* Add/Edit Modal */}
        <Modal
          isOpen={showModal}
          onClose={() => {
            setShowModal(false);
            setSelectedCategory(null);
            setFormData({
              name: '',
              description: '',
              icon: '',
              displayOrder: 0
            });
          }}
          title={selectedCategory ? 'Chỉnh sửa thể loại' : 'Thêm thể loại mới'}
        >
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <Input
              label="Tên thể loại *"
              name="name"
              value={formData.name}
              onChange={handleFormChange}
              placeholder="Nhập tên thể loại"
              fullWidth
              required
            />
            <div>
              <label className="text-white text-sm mb-2 block">Mô tả</label>
              <textarea
                name='description'
                value={formData.description}
                onChange={handleFormChange}
                placeholder='Nhập mô tả thể loại'
                rows={3}
                className="w-full bg-gray-netflix-light border border-gray-netflix text-white rounded px-3 py-2 text-sm"
              />
            </div>
            <Input
              label="Icon/Ký hiệu"
              name="icon"
              value={formData.icon}
              onChange={handleFormChange}
              placeholder='Emoji hoặc tên icon'
              fullWidth
            />
            <Input
              label="Thứ tự hiển thị"
              name="displayOrder"
              type="number"
              value={formData.displayOrder}
              onChange={handleFormChange}
              min={0}
              fullWidth
            />
            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowModal(false)}
              >
                Hủy
              </Button>
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? 'Đang lưu...' : selectedCategory ? 'Cập nhật' : 'Thêm mới'}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirmation */}
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => {
            setShowDeleteModal(false);
            setSelectedCategory(null);
          }}
          onConfirm={handleConfirmDelete}
          title="Xóa thể loại"
          message={`Bạn có chắc chắn muốn xóa thể loại "${selectedCategory?.name}"?`}
          confirmText="Xóa"
          variant="danger"
        />
      </div>
    </AdminLayout>
  );
};

export default CategoryManagementPage;