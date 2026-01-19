/* eslint-disable no-unused-vars */
import { useState, useEffect } from 'react';
import { Edit, Trash2, Ban, CheckCircle, Eye, Filter, X } from 'lucide-react';
import { useDispatch } from 'react-redux';
import AdminLayout from '../components/AdminLayout/AdminLayout';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import DataTable from '../components/DataTable/DataTable';
import Button from '../../components/common/Button/Button';
import Modal, { ConfirmModal } from '../../components/common/Modal/Modal';
import { formatDate } from '../../utils/formatDate';
import { showToast } from '../../store/slices/uiSlice';
import adminApi from '../api/adminApi';

const UserManagementPage = () => {
  useDocumentTitle('Admin - Quản lý người dùng');
  const dispatch = useDispatch();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [showBulkActionModal, setShowBulkActionModal] = useState(false);
  const [bulkAction, setBulkAction] = useState(null);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [filters, setFilters] = useState({
    role: '',
    status: '',
    subscription: '',
    dateFrom: '',
    dateTo: '',
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await adminApi.getUsers();
      const data = Array.isArray(response.data) ? response.data : (response.data?.users || response.data?.data || []);
      const formattedUsers = data.map(user => ({
        id: user.id,
        name: user.fullName || user.name || user.email?.split('@')[0] || '-',
        email: user.email || '-',
        role: user.role || 'user',
        status: user.isActive ? 'active' : 'banned',
        subscription: user.subscriptionStatus || 'free',
        createdAt: user.createdAt || new Date().toISOString(),
        lastLogin: user.lastLogin || user.createdAt || new Date().toISOString()
      }));
      setUsers(formattedUsers);
    } catch (error) {
      console.error('Error fetching users:', error);
      // Mock data for demo
      setUsers([
        {
          id: 1,
          name: 'Nguyễn Văn A',
          email: 'user1@example.com',
          role: 'user',
          status: 'active',
          subscription: 'premium',
          createdAt: '2024-01-15',
          lastLogin: '2024-12-12',
        },
        {
          id: 2,
          name: 'Trần Thị B',
          email: 'user2@example.com',
          role: 'user',
          status: 'active',
          subscription: 'free',
          createdAt: '2024-02-20',
          lastLogin: '2024-12-11',
        },
        {
          id: 3,
          name: 'Lê Văn C',
          email: 'user3@example.com',
          role: 'user',
          status: 'banned',
          subscription: 'free',
          createdAt: '2024-03-10',
          lastLogin: '2024-12-01',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = (user) => {
    setSelectedUser(user);
    setShowDetailModal(true);
  };

  const handleBanUser = async (userId) => {
    try {
      await adminApi.banUser(userId);
      dispatch(showToast({
        message: 'Đã khóa người dùng',
        type: 'success',
      }));
      fetchUsers();
    } catch (error) {
      dispatch(showToast({
        message: 'Không thể khóa người dùng',
        type: 'error',
      }));
    }
  };

  const handleUnbanUser = async (userId) => {
    try {
      await adminApi.unbanUser(userId);
      dispatch(showToast({
        message: 'Đã mở khóa người dùng',
        type: 'success',
      }));
      fetchUsers();
    } catch (error) {
      dispatch(showToast({
        message: 'Không thể mở khóa người dùng',
        type: 'error',
      }));
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;

    try {
      await adminApi.deleteUser(userToDelete.id);
      dispatch(showToast({
        message: 'Đã xóa người dùng',
        type: 'success',
      }));
      setShowDeleteModal(false);
      setUserToDelete(null);
      fetchUsers();
    } catch (error) {
      dispatch(showToast({
        message: 'Không thể xóa người dùng',
        type: 'error',
      }));
    }
  };

  const handleSelectUser = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(users.map(u => u.id));
    }
  };

  const handleBulkAction = async () => {
    if (!bulkAction || selectedUsers.length === 0) return;

    try {
      const promises = selectedUsers.map(userId => {
        switch (bulkAction) {
          case 'ban':
            return adminApi.banUser(userId);
          case 'unban':
            return adminApi.unbanUser(userId);
          case 'delete':
            return adminApi.deleteUser(userId);
          default:
            return Promise.resolve();
        }
      });

      await Promise.all(promises);

      const actionMessages = {
        ban: 'Đã khóa',
        unban: 'Đã mở khóa',
        delete: 'Đã xóa',
      };

      dispatch(showToast({
        message: `${actionMessages[bulkAction]} ${selectedUsers.length} người dùng`,
        type: 'success',
      }));

      setShowBulkActionModal(false);
      setBulkAction(null);
      setSelectedUsers([]);
      fetchUsers();
    } catch (error) {
      dispatch(showToast({
        message: 'Có lỗi khi thực hiện hành động hàng loạt',
        type: 'error',
      }));
    }
  };

  const applyFilters = () => {
    let filtered = users;

    if (filters.role) {
      filtered = filtered.filter(u => u.role === filters.role);
    }
    if (filters.status) {
      filtered = filtered.filter(u => u.status === filters.status);
    }
    if (filters.subscription) {
      filtered = filtered.filter(u => u.subscription === filters.subscription);
    }

    return filtered;
  };

  const columns = [
    {
      key: 'checkbox',
      label: (
        <input
          type="checkbox"
          checked={selectedUsers.length === users.length && users.length > 0}
          onChange={handleSelectAll}
          className="w-4 h-4"
        />
      ),
      render: (value, row) => (
        <input
          type="checkbox"
          checked={selectedUsers.includes(row.id)}
          onChange={() => handleSelectUser(row.id)}
          className="w-4 h-4"
        />
      ),
    },
    {
      key: 'id',
      label: 'ID',
      render: (value) => <span className="font-mono">#{value}</span>,
    },
    {
      key: 'name',
      label: 'Tên',
      render: (value, row) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-sm font-semibold">
            {value?.charAt(0).toUpperCase()}
          </div>
          <span className="text-white">{value}</span>
        </div>
      ),
    },
    {
      key: 'email',
      label: 'Email',
    },
    {
      key: 'subscription',
      label: 'Gói',
      render: (value) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-semibold ${
            value === 'premium'
              ? 'bg-primary/20 text-primary'
              : 'bg-gray-netflix/20 text-gray-netflix'
          }`}
        >
          {value === 'premium' ? 'Premium' : 'Free'}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Trạng thái',
      render: (value) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-semibold ${
            value === 'active'
              ? 'bg-green-500/20 text-green-500'
              : 'bg-red-500/20 text-red-500'
          }`}
        >
          {value === 'active' ? 'Hoạt động' : 'Bị khóa'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Ngày tham gia',
      render: (value) => formatDate(value, 'dd/MM/yyyy'),
    },
  ];

  const actions = (user) => (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleViewDetail(user)}
        leftIcon={<Eye className="w-4 h-4" />}
      >
        Xem
      </Button>
      
      {user.status === 'active' ? (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleBanUser(user.id)}
          leftIcon={<Ban className="w-4 h-4" />}
        >
          Khóa
        </Button>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleUnbanUser(user.id)}
          leftIcon={<CheckCircle className="w-4 h-4" />}
        >
          Mở khóa
        </Button>
      )}

      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          setUserToDelete(user);
          setShowDeleteModal(true);
        }}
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
              Quản lý người dùng
            </h1>
            <p className="text-gray-netflix-light">
              Tổng số: {applyFilters().length} người dùng
            </p>
          </div>
        </div>

        {/* Filter & Bulk Actions Bar */}
        <div className="flex items-center gap-3 flex-wrap">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Filter className="w-4 h-4" />}
            onClick={() => setShowFilterPanel(!showFilterPanel)}
          >
            Bộ lọc
          </Button>

          {selectedUsers.length > 0 && (
            <>
              <span className="text-sm text-gray-netflix">
                Đã chọn {selectedUsers.length} người dùng
              </span>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  setBulkAction('ban');
                  setShowBulkActionModal(true);
                }}
              >
                Khóa ({selectedUsers.length})
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setBulkAction('unban');
                  setShowBulkActionModal(true);
                }}
              >
                Mở khóa ({selectedUsers.length})
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  setBulkAction('delete');
                  setShowBulkActionModal(true);
                }}
              >
                Xóa ({selectedUsers.length})
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedUsers([])}
              >
                Bỏ chọn
              </Button>
            </>
          )}
        </div>

        {/* Filter Panel */}
        {showFilterPanel && (
          <div className="bg-dark rounded-lg p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm text-gray-netflix mb-2">
                  Vai trò
                </label>
                <select
                  value={filters.role}
                  onChange={(e) => setFilters({ ...filters, role: e.target.value })}
                  className="w-full bg-dark-light border border-gray-netflix rounded px-3 py-2 text-white"
                >
                  <option value="">Tất cả</option>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-netflix mb-2">
                  Trạng thái
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  className="w-full bg-dark-light border border-gray-netflix rounded px-3 py-2 text-white"
                >
                  <option value="">Tất cả</option>
                  <option value="active">Hoạt động</option>
                  <option value="banned">Bị khóa</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-netflix mb-2">
                  Gói đăng ký
                </label>
                <select
                  value={filters.subscription}
                  onChange={(e) => setFilters({ ...filters, subscription: e.target.value })}
                  className="w-full bg-dark-light border border-gray-netflix rounded px-3 py-2 text-white"
                >
                  <option value="">Tất cả</option>
                  <option value="free">Free</option>
                  <option value="premium">Premium</option>
                </select>
              </div>

              <div className="flex items-end">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setFilters({ role: '', status: '', subscription: '', dateFrom: '', dateTo: '' })}
                  className="w-full"
                >
                  <X className="w-4 h-4 mr-2" /> Xóa bộ lọc
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Data Table */}
        <DataTable
          columns={columns}
          data={applyFilters()}
          loading={loading}
          actions={actions}
        />

        {/* User Detail Modal */}
        <Modal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title="Chi tiết người dùng"
          size="medium"
          isDark={true}
        >
          {selectedUser && (
            <div className="space-y-6">
              {/* User Header */}
              <div className="flex items-center gap-4 pb-6 border-b border-gray-netflix">
                <div className="w-20 h-20 bg-gradient-to-br from-primary to-primary-light rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                  {selectedUser.name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-white mb-1">
                    {selectedUser.name}
                  </h3>
                  <p className="text-gray-netflix text-sm break-all">{selectedUser.email}</p>
                  {selectedUser.role && (
                    <p className="text-primary text-xs font-semibold mt-2 uppercase">
                      {selectedUser.role === 'admin' ? 'Admin' : 'Người dùng'}
                    </p>
                  )}
                </div>
              </div>

              {/* User Status */}
              <div className="bg-dark rounded-lg p-4 border border-gray-netflix">
                <p className="text-xs text-gray-netflix uppercase tracking-wider mb-3 font-semibold">
                  Trạng thái tài khoản
                </p>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${
                    selectedUser.status === 'active' ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                  <span className={`font-medium ${
                    selectedUser.status === 'active' ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {selectedUser.status === 'active' ? 'Đang hoạt động' : 'Bị khóa'}
                  </span>
                </div>
              </div>

              {/* Subscription & Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-dark rounded-lg p-4 border border-gray-netflix">
                  <p className="text-xs text-gray-netflix uppercase tracking-wider mb-2 font-semibold">
                    Gói đăng ký
                  </p>
                  <p className={`text-lg font-bold ${
                    selectedUser.subscription === 'premium' ? 'text-primary' : 'text-gray-netflix'
                  }`}>
                    {selectedUser.subscription === 'premium' ? 'Premium' : 'Free'}
                  </p>
                </div>
                
                <div className="bg-dark rounded-lg p-4 border border-gray-netflix">
                  <p className="text-xs text-gray-netflix uppercase tracking-wider mb-2 font-semibold">
                    Ngày tham gia
                  </p>
                  <p className="text-white font-medium">
                    {formatDate(selectedUser.createdAt, 'dd/MM/yyyy')}
                  </p>
                </div>

                <div className="bg-dark rounded-lg p-4 border border-gray-netflix">
                  <p className="text-xs text-gray-netflix uppercase tracking-wider mb-2 font-semibold">
                    Đăng nhập cuối
                  </p>
                  <p className="text-white font-medium">
                    {formatDate(selectedUser.lastLogin, 'dd/MM/yyyy')}
                  </p>
                </div>

                {selectedUser.subscriptionEndDate && (
                  <div className="bg-dark rounded-lg p-4 border border-gray-netflix">
                    <p className="text-xs text-gray-netflix uppercase tracking-wider mb-2 font-semibold">
                      Hạn gói
                    </p>
                    <p className="text-white font-medium">
                      {formatDate(selectedUser.subscriptionEndDate, 'dd/MM/yyyy')}
                    </p>
                  </div>
                )}
              </div>

              {/* Quick Actions */}
              <div className="flex gap-3 pt-4 border-t border-gray-netflix">
                <button
                  onClick={() => {
                    setShowDetailModal(false);
                  }}
                  className="flex-1 px-4 py-2 bg-gray-netflix hover:bg-gray-netflix/80 text-white rounded-lg font-medium transition-colors"
                >
                  Đóng
                </button>
                <button
                  onClick={() => {
                    if (selectedUser.status === 'active') {
                      setBulkAction('ban');
                    } else {
                      setBulkAction('unban');
                    }
                    setSelectedUsers([selectedUser.id]);
                    setShowBulkActionModal(true);
                  }}
                  className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                    selectedUser.status === 'active'
                      ? 'bg-red-600/20 text-red-400 hover:bg-red-600/30'
                      : 'bg-green-600/20 text-green-400 hover:bg-green-600/30'
                  }`}
                >
                  {selectedUser.status === 'active' ? 'Khóa' : 'Mở khóa'}
                </button>
              </div>
            </div>
          )}
        </Modal>

        {/* Delete Confirmation Modal */}
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={handleDeleteUser}
          title="Xóa người dùng"
          message={`Bạn có chắc chắn muốn xóa người dùng "${userToDelete?.name}"? Hành động này không thể hoàn tác.`}
          confirmText="Xóa"
          variant="danger"
          isDark={true}
        />

        {/* Bulk Action Confirmation Modal */}
        <ConfirmModal
          isOpen={showBulkActionModal}
          onClose={() => setShowBulkActionModal(false)}
          onConfirm={handleBulkAction}
          title={`${
            bulkAction === 'ban' ? 'Khóa' : bulkAction === 'unban' ? 'Mở khóa' : 'Xóa'
          } người dùng`}
          message={`Bạn có chắc chắn muốn ${
            bulkAction === 'ban' ? 'khóa' : bulkAction === 'unban' ? 'mở khóa' : 'xóa'
          } ${selectedUsers.length} người dùng được chọn?`}
          confirmText={
            bulkAction === 'ban' ? 'Khóa' : bulkAction === 'unban' ? 'Mở khóa' : 'Xóa'
          }
          variant={bulkAction === 'delete' ? 'danger' : 'default'}
          isDark={true}
        />
      </div>
    </AdminLayout>
  );
};

export default UserManagementPage;