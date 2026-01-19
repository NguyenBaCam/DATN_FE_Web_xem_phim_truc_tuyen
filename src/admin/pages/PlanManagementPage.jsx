/* eslint-disable no-unused-vars */
import { useState, useEffect, useMemo } from 'react';
import { 
  Package, 
  TrendingUp, 
  DollarSign, 
  Users, 
  Edit, 
  Trash2, 
  Plus,
  Eye,
  ToggleLeft,
  ToggleRight,
  Search,
  Filter,
  X,
  AlertCircle,
  Check,
  Calendar,
  Tag,
  Info,
  Percent,
  Clock,
  Star,
  List
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout/AdminLayout';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import StatsCard from '../components/StatsCard/StatsCard';
import DataTable from '../components/DataTable/DataTable';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import adminApi from '../api/adminApi';

const PlanManagementPage = () => {
  useDocumentTitle('Admin - Quản lý gói');
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showToggleConfirm, setShowToggleConfirm] = useState(false);
  const [targetPlan, setTargetPlan] = useState(null);
  const [editingPlan, setEditingPlan] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [activeUsersMap, setActiveUsersMap] = useState({});
  const [stats, setStats] = useState({
    totalPlans: 0,
    activePlans: 0,
    totalRevenue: 0,
    totalPurchases: 0,
    activeVipUsers: 0,
    expiringSoon: 0
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActive, setFilterActive] = useState('all');

  useEffect(() => {
    fetchPlans();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, filterActive]);

  useEffect(() => {
    // Statistics used for per-plan active users map (edit lock) and optional revenue analytics.
    fetchStatistics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchPlans = async () => {
    setLoading(true);
    try {
      const params = {
        search: searchTerm || undefined,
        isActive: filterActive === 'all' ? undefined : filterActive === 'active'
      };
      const response = await adminApi.getPlans(params);
      const payload = response.data?.data || response.data || {};
      const list = payload.plans || payload.data || payload;
      const normalized = Array.isArray(list) ? list : [];
      setPlans(normalized);

      // Keep plan counters consistent with the table (same filtered dataset).
      setStats((prev) => ({
        ...prev,
        totalPlans: normalized.length,
        activePlans: normalized.filter((p) => p.isActive).length,
      }));
    } catch (error) {
      console.error('Error fetching plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await adminApi.getPlanStatistics();
      const statistics = response.data?.data || response.data || [];
      const normalized = Array.isArray(statistics) ? statistics : [];
      
      // Build active users map from statistics
      const usersMap = {};
      normalized.forEach(stat => {
        if (stat.planId) {
          usersMap[stat.planId] = stat.activeUsers || 0;
        }
      });
      setActiveUsersMap(usersMap);

      // Compute aggregates
      const totalRevenue = normalized.reduce((sum, stat) => sum + parseFloat(stat.totalRevenue || 0), 0);
      const totalPurchases = normalized.reduce((sum, stat) => sum + (stat.totalPurchases || 0), 0);
      const activeVipUsers = normalized.reduce((sum, stat) => sum + (stat.activeUsers || 0), 0);
      const expiringSoon = normalized.reduce((sum, stat) => sum + (stat.expiringSoon || 0), 0);

      setStats((prev) => ({
        ...prev,
        totalRevenue,
        totalPurchases,
        activeVipUsers,
        expiringSoon,
      }));
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  const handleViewPayments = async (plan) => {
    setSelectedPlan(plan);
    setLoading(true);
    try {
      const response = await adminApi.getPlanPaymentHistory(plan.id);
      const payload = response.data?.data || response.data || {};
      const list = payload.payments || payload.data || payload;
      setPaymentHistory(Array.isArray(list) ? list : []);
      setShowPaymentModal(true);
    } catch (error) {
      console.error('Error fetching payment history:', error);
      alert('Không thể tải lịch sử thanh toán');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (plan) => {
    setEditingPlan(plan);
    setShowModal(true);
  };

  const handleDelete = async (planId) => {
    setTargetPlan(plans.find(p => p.id === planId));
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!targetPlan) return;
    
    try {
      await adminApi.deletePlan(targetPlan.id);
      setShowDeleteConfirm(false);
      setTargetPlan(null);
      fetchPlans();
      fetchStatistics();
    } catch (error) {
      console.error('Error deleting plan:', error);
      const message = error?.message || error?.response?.data?.message;
      alert(message || 'Không thể xóa gói');
    }
  };

  const handleToggleStatus = async (planId) => {
    setTargetPlan(plans.find(p => p.id === planId));
    setShowToggleConfirm(true);
  };

  const confirmToggle = async () => {
    if (!targetPlan) return;
    
    try {
      await adminApi.togglePlanStatus(targetPlan.id);
      setShowToggleConfirm(false);
      setTargetPlan(null);
      fetchPlans();
      fetchStatistics();
    } catch (error) {
      console.error('Error toggling plan status:', error);
      const message = error?.message || error?.response?.data?.message;
      alert(message || 'Không thể thay đổi trạng thái gói');
    }
  };

  const handleSavePlan = async (planData) => {
    setSaving(true);
    try {
      if (editingPlan) {
        await adminApi.updatePlan(editingPlan.id, planData);
      } else {
        await adminApi.createPlan(planData);
      }
      setShowModal(false);
      setEditingPlan(null);
      fetchPlans();
      fetchStatistics();
    } catch (error) {
      console.error('Error saving plan:', error);
      const message = error?.message || error?.response?.data?.message;
      alert(message || 'Không thể lưu gói');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'planType',
      label: 'Loại gói',
      sortable: true
    },
    {
      key: 'name',
      label: 'Tên gói',
      sortable: true
    },
    {
      key: 'duration',
      label: 'Thời hạn',
      render: (value) => `${value} tháng`
    },
    {
      key: 'price',
      label: 'Giá',
      render: (value) => formatCurrency(value)
    },
    {
      key: 'discount',
      label: 'Giảm giá',
      render: (value) => (value ? `${value}%` : '-')
    },
    {
      key: 'popularity',
      label: 'Độ phổ biến',
      sortable: true,
      render: (value, row) => {
        const count = value || row.activeUsers || 0;
        return (
          <div className="flex items-center gap-1">
            <Users size={14} className="text-purple-600" />
            <span className="font-medium">{count}</span>
            <span className="text-xs text-gray-500">người dùng</span>
          </div>
        );
      }
    },
    {
      key: 'isActive',
      label: 'Trạng thái',
      render: (value) => (
        <span className={`px-2 py-1 rounded-full text-xs ${
          value
            ? 'bg-green-100 text-green-800' 
            : 'bg-gray-100 text-gray-800'
        }`}>
          {value ? 'Hoạt động' : 'Tắt'}
        </span>
      )
    },
    {
      key: 'actions',
      label: 'Thao tác',
      render: (_value, row) => (
        <div className="flex gap-2">
          <button
            onClick={() => handleViewPayments(row)}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="Xem lịch sử thanh toán"
          >
            <Eye size={18} />
          </button>
          <button
            onClick={() => handleEdit(row)}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="Chỉnh sửa"
          >
            <Edit size={18} />
          </button>
          <button
            onClick={() => handleToggleStatus(row.id)}
            className="p-1 text-yellow-600 hover:bg-yellow-50 rounded"
            title={row.isActive ? 'Tắt' : 'Bật'}
          >
            {row.isActive ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
          </button>
          <button
            onClick={() => handleDelete(row.id)}
            className="p-1 text-red-600 hover:bg-red-50 rounded"
            title="Xóa"
          >
            <Trash2 size={18} />
          </button>
        </div>
      )
    }
  ];

  const paymentColumns = [
    {
      key: 'transactionId',
      label: 'Mã giao dịch',
      sortable: true
    },
    {
      key: 'userName',
      label: 'Khách hàng',
      render: (_value, row) => row.user?.fullName || row.user?.username || '-'
    },
    {
      key: 'email',
      label: 'Email',
      render: (_value, row) => row.user?.email || '-'
    },
    {
      key: 'amount',
      label: 'Số tiền',
      render: (value) => formatCurrency(value)
    },
    {
      key: 'paymentMethod',
      label: 'Phương thức',
      render: (value) => value?.toUpperCase() || '-'
    },
    {
      key: 'status',
      label: 'Trạng thái',
      render: (value) => (
        <span className={`px-2 py-1 rounded-full text-xs ${
          value === 'completed' ? 'bg-green-100 text-green-800' :
          value === 'pending' ? 'bg-yellow-100 text-yellow-800' :
          'bg-red-100 text-red-800'
        }`}>
          {value === 'completed' ? 'Hoàn thành' :
           value === 'pending' ? 'Đang xử lý' :
           value === 'failed' ? 'Thất bại' : value}
        </span>
      )
    },
    {
      key: 'paymentDate',
      label: 'Ngày thanh toán',
      render: (value) => formatDate(value)
    }
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Quản lý gói</h1>
            <p className="text-gray-600 mt-1">
              Quản lý các gói dịch vụ và lịch sử thanh toán
            </p>
          </div>
          <button
            onClick={() => {
              setEditingPlan(null);
              setShowModal(true);
            }}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            <Plus size={20} />
            Thêm gói mới
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Tổng số gói"
            value={stats.totalPlans}
            icon={Package}
            trend="+0%"
            iconColor="text-blue-600"
          />
          <StatsCard
            title="Gói hoạt động"
            value={stats.activePlans}
            icon={ToggleRight}
            trend="+0%"
            iconColor="text-green-600"
          />
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex gap-4 items-center flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Tìm kiếm gói..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setFilterActive('all')}
                className={`px-4 py-2 rounded-lg ${
                  filterActive === 'all'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Tất cả
              </button>
              <button
                onClick={() => setFilterActive('active')}
                className={`px-4 py-2 rounded-lg ${
                  filterActive === 'active'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Hoạt động
              </button>
              <button
                onClick={() => setFilterActive('inactive')}
                className={`px-4 py-2 rounded-lg ${
                  filterActive === 'inactive'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Đã tắt
              </button>
            </div>
          </div>
        </div>

        {/* Plans Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <DataTable
            columns={columns}
            data={plans}
            loading={loading}
            emptyMessage="Không có gói nào"
          />
        </div>

        {/* Edit/Create Modal */}
        {showModal && (
          <PlanModal
            plan={editingPlan}
            activeUsers={editingPlan ? activeUsersMap[editingPlan.id] || 0 : 0}
            saving={saving}
            onClose={() => {
              setShowModal(false);
              setEditingPlan(null);
            }}
            onSave={handleSavePlan}
          />
        )}

        {/* Payment History Modal */}
        {showPaymentModal && (
          <PaymentHistoryModal
            plan={selectedPlan}
            payments={paymentHistory}
            onClose={() => {
              setShowPaymentModal(false);
              setSelectedPlan(null);
              setPaymentHistory([]);
            }}
            columns={paymentColumns}
          />
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && targetPlan && (
          <ConfirmDialog
            title="Xác nhận xóa gói"
            message={
              <div className="space-y-3">
                <p>Bạn có chắc chắn muốn xóa gói <span className="font-semibold text-red-600">{targetPlan.name}</span>?</p>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <AlertCircle size={18} className="text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-yellow-800">
                      <p className="font-semibold">Lưu ý:</p>
                      <ul className="list-disc list-inside mt-1 space-y-1">
                        <li>Nếu có người dùng đang hoạt động, gói sẽ bị vô hiệu hóa thay vì xóa</li>
                        <li>Hành động này có thể không thể hoàn tác</li>
                      </ul>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 p-3 rounded-lg">
                  <div>
                    <span className="text-gray-600">Loại gói:</span>
                    <p className="font-medium">{targetPlan.planType}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Giá:</span>
                    <p className="font-medium">{formatCurrency(targetPlan.price)}</p>
                  </div>
                </div>
              </div>
            }
            confirmText="Xóa gói"
            confirmClass="bg-red-600 hover:bg-red-700"
            onConfirm={confirmDelete}
            onCancel={() => {
              setShowDeleteConfirm(false);
              setTargetPlan(null);
            }}
          />
        )}

        {/* Toggle Status Confirmation Modal */}
        {showToggleConfirm && targetPlan && (
          <ConfirmDialog
            title={targetPlan.isActive ? 'Tắt gói dịch vụ' : 'Kích hoạt gói dịch vụ'}
            message={
              <div className="space-y-3">
                <p>
                  Bạn muốn {targetPlan.isActive ? 'tắt' : 'kích hoạt'} gói{' '}
                  <span className="font-semibold text-blue-600">{targetPlan.name}</span>?
                </p>
                {targetPlan.isActive && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <div className="flex items-start gap-2">
                      <AlertCircle size={18} className="text-yellow-600 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-yellow-800">
                        Gói sẽ không hiển thị cho người dùng mới, nhưng người dùng hiện tại vẫn có thể sử dụng cho đến hết hạn.
                      </p>
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 p-3 rounded-lg">
                  <div>
                    <span className="text-gray-600">Trạng thái hiện tại:</span>
                    <p className="font-medium">
                      {targetPlan.isActive ? (
                        <span className="text-green-600">Đang hoạt động</span>
                      ) : (
                        <span className="text-gray-600">Đã tắt</span>
                      )}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-600">Trạng thái mới:</span>
                    <p className="font-medium">
                      {targetPlan.isActive ? (
                        <span className="text-gray-600">Đã tắt</span>
                      ) : (
                        <span className="text-green-600">Đang hoạt động</span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            }
            confirmText={targetPlan.isActive ? 'Tắt gói' : 'Kích hoạt'}
            confirmClass={targetPlan.isActive ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-green-600 hover:bg-green-700'}
            onConfirm={confirmToggle}
            onCancel={() => {
              setShowToggleConfirm(false);
              setTargetPlan(null);
            }}
          />
        )}
      </div>
    </AdminLayout>
  );
};

// Confirmation Dialog Component
const ConfirmDialog = ({ title, message, confirmText, confirmClass, onConfirm, onCancel }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl max-w-lg w-full shadow-2xl">
        <div className="p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">{title}</h3>
          <div className="text-gray-700 mb-6">{message}</div>
          <div className="flex gap-3">
            <button
              onClick={onConfirm}
              className={`flex-1 px-4 py-2.5 rounded-lg text-white font-semibold transition-colors ${confirmClass}`}
            >
              {confirmText}
            </button>
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-2.5 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              Hủy
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Plan Modal Component
const PlanModal = ({ plan, activeUsers = 0, saving = false, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    planType: plan?.planType || '',
    name: plan?.name || '',
    duration: plan?.duration || 1,
    originalPrice: plan?.originalPrice || plan?.price || 0,  // Giá gốc
    discount: plan?.discount || 0,
    description: plan?.description || '',
    features: plan?.features ? JSON.stringify(plan.features, null, 2) : '[]',
    isPopular: plan?.isPopular || false,
    isActive: plan?.isActive !== undefined ? plan.isActive : true,
    displayOrder: plan?.displayOrder || 0
  });

  const [errors, setErrors] = useState({});
  const [featuresArray, setFeaturesArray] = useState(
    plan?.features || ['Chất lượng HD', 'Xem không giới hạn', 'Không quảng cáo']
  );

  const isEditLocked = !!plan && !plan.isActive && activeUsers > 0;

  // Computed values
  const effectivePrice = useMemo(() => {
    // Giá bán = Giá gốc * (1 - giảm giá %)
    const original = parseFloat(formData.originalPrice) || 0;
    const discount = parseFloat(formData.discount) || 0;
    if (original > 0) {
      return original * (1 - discount / 100);
    }
    return 0;
  }, [formData.originalPrice, formData.discount]);

  const savings = useMemo(() => {
    // Tiết kiệm = Giá gốc - Giá bán
    const original = parseFloat(formData.originalPrice) || 0;
    const selling = effectivePrice;
    return original - selling;
  }, [formData.originalPrice, effectivePrice]);

  // Validation
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.planType?.trim()) {
      newErrors.planType = 'Loại gói là bắt buộc';
    } else if (!/^[a-z0-9_]+$/.test(formData.planType)) {
      newErrors.planType = 'Chỉ được dùng chữ thường, số và dấu gạch dưới';
    }

    if (!formData.name?.trim()) {
      newErrors.name = 'Tên gói là bắt buộc';
    }

    if (formData.duration <= 0) {
      newErrors.duration = 'Thời hạn phải lớn hơn 0';
    }

    if (formData.originalPrice <= 0) {
      newErrors.originalPrice = 'Giá gốc là bắt buộc';
    }

    if (formData.discount < 0 || formData.discount > 100) {
      newErrors.discount = 'Giảm giá phải từ 0-100%';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      // Tính giá bán = Giá gốc * (1 - giảm giá %)
      const originalPrice = parseFloat(formData.originalPrice);
      const discountPercent = parseInt(formData.discount);
      const sellingPrice = originalPrice * (1 - discountPercent / 100);

      const data = {
        planType: formData.planType,
        name: formData.name,
        duration: parseInt(formData.duration),
        price: sellingPrice,  // Giá bán sau giảm
        originalPrice: originalPrice,  // Giá gốc
        discount: discountPercent,  // Giảm giá %
        description: formData.description,
        isPopular: formData.isPopular,
        isActive: formData.isActive,
        displayOrder: parseInt(formData.displayOrder),
        features: featuresArray.filter(f => f.trim())
      };
      await onSave(data);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const addFeature = () => {
    setFeaturesArray([...featuresArray, '']);
  };

  const updateFeature = (index, value) => {
    const updated = [...featuresArray];
    updated[index] = value;
    setFeaturesArray(updated);
  };

  const removeFeature = (index) => {
    setFeaturesArray(featuresArray.filter((_, i) => i !== index));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-xl">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Package size={28} />
                {plan ? 'Chỉnh sửa gói dịch vụ' : 'Tạo gói dịch vụ mới'}
              </h2>
              <p className="text-blue-100 mt-1">
                {plan ? `Cập nhật thông tin gói "${plan.name}"` : 'Điền thông tin để tạo gói mới'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 rounded-lg p-2 transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Lock Warning */}
        {isEditLocked && (
          <div className="mx-6 mt-6 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-lg flex gap-3">
            <AlertCircle className="text-yellow-600 flex-shrink-0" size={24} />
            <div>
              <p className="font-semibold text-yellow-800">Gói đang bị khóa chỉnh sửa</p>
              <p className="text-yellow-700 text-sm mt-1">
                Gói đang tắt nhưng có {activeUsers} người dùng đang hoạt động. 
                Chỉ có thể bật lại hoặc chờ hết hạn.
              </p>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Info Section */}
          <div className="bg-gray-50 rounded-lg p-5 space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2 text-lg">
              <Info size={20} className="text-blue-600" />
              Thông tin cơ bản
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Plan Type */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Tag size={16} />
                  Loại gói <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.planType}
                  onChange={(e) => setFormData({ ...formData, planType: e.target.value })}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition-all text-gray-900 placeholder-gray-400 ${
                    errors.planType 
                      ? 'border-red-300 focus:ring-red-500' 
                      : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  disabled={!!plan || isEditLocked}
                  placeholder="vd: 1_month, premium_yearly"
                />
                {errors.planType && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <AlertCircle size={12} />
                    {errors.planType}
                  </p>
                )}
                <p className="text-gray-500 text-xs mt-1">
                  Định danh duy nhất, không thể thay đổi sau khi tạo
                </p>
              </div>
              
              {/* Name */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Package size={16} />
                  Tên gói <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition-all text-gray-900 placeholder-gray-400 ${
                    errors.name 
                      ? 'border-red-300 focus:ring-red-500' 
                      : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  disabled={isEditLocked}
                  placeholder="vd: Gói 1 Tháng, Premium Năm"
                />
                {errors.name && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <AlertCircle size={12} />
                    {errors.name}
                  </p>
                )}
              </div>
            </div>

            {/* Duration */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Clock size={16} />
                Thời hạn (tháng) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 0 })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition-all text-gray-900 ${
                  errors.duration 
                    ? 'border-red-300 focus:ring-red-500' 
                    : 'border-gray-300 focus:ring-blue-500'
                }`}
                min="1"
                disabled={isEditLocked}
              />
              {errors.duration && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.duration}
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Info size={16} />
                Mô tả
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-900 placeholder-gray-400"
                rows="3"
                disabled={isEditLocked}
                placeholder="Mô tả chi tiết về gói dịch vụ..."
              />
            </div>
          </div>

          {/* Pricing Section */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-5 space-y-4 border border-green-200">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2 text-lg">
              <DollarSign size={20} className="text-green-600" />
              Thông tin giá
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Original Price */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Tag size={16} />
                  Giá gốc (VND) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={formData.originalPrice}
                  onChange={(e) => setFormData({ ...formData, originalPrice: parseFloat(e.target.value) || 0 })}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition-all text-gray-900 placeholder-gray-400 ${
                    errors.originalPrice 
                      ? 'border-red-300 focus:ring-red-500' 
                      : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  min="0"
                  step="1000"
                  disabled={isEditLocked}
                  placeholder="1000000"
                />
                {errors.originalPrice && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <AlertCircle size={12} />
                    {errors.originalPrice}
                  </p>
                )}
                <p className="text-gray-500 text-xs mt-1">
                  Giá dự tính ban đầu
                </p>
              </div>
              
              {/* Discount */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Percent size={16} />
                  Giảm giá (%)
                </label>
                <input
                  type="number"
                  value={formData.discount}
                  onChange={(e) => setFormData({ ...formData, discount: parseInt(e.target.value) || 0 })}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition-all text-gray-900 ${
                    errors.discount 
                      ? 'border-red-300 focus:ring-red-500' 
                      : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  min="0"
                  max="100"
                  disabled={isEditLocked}
                  placeholder="25"
                />
                {errors.discount && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <AlertCircle size={12} />
                    {errors.discount}
                  </p>
                )}
                <p className="text-gray-500 text-xs mt-1">
                  Phần trăm giảm giá (0-100)
                </p>
              </div>

              {/* Selling Price Preview */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <DollarSign size={16} />
                  Giá bán (VND)
                </label>
                <div className="w-full px-4 py-2.5 border border-green-300 rounded-lg bg-green-50">
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(effectivePrice)}
                  </p>
                </div>
                <p className="text-gray-500 text-xs mt-1">
                  Tự động tính toán
                </p>
              </div>
            </div>

            {/* Price Summary - Removed, price is shown in input field now */}
            {/* No need for separate price preview as it's calculated in the input field */}
          </div>

          {/* Features Section */}
          <div className="bg-purple-50 rounded-lg p-5 space-y-4 border border-purple-200">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2 text-lg">
                <List size={20} className="text-purple-600" />
                Tính năng gói
              </h3>
              <button
                type="button"
                onClick={addFeature}
                disabled={isEditLocked}
                className="px-3 py-1.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm flex items-center gap-1 transition-colors"
              >
                <Plus size={16} />
                Thêm tính năng
              </button>
            </div>

            <div className="space-y-2">
              {featuresArray.map((feature, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={feature}
                    onChange={(e) => updateFeature(index, e.target.value)}
                    className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all text-gray-900 placeholder-gray-400"
                    placeholder={`Tính năng ${index + 1}`}
                    disabled={isEditLocked}
                  />
                  <button
                    type="button"
                    onClick={() => removeFeature(index)}
                    disabled={isEditLocked}
                    className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg disabled:text-gray-400 disabled:hover:bg-transparent transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              {featuresArray.length === 0 && (
                <p className="text-gray-500 text-sm text-center py-4">
                  Chưa có tính năng nào. Nhấn "Thêm tính năng" để bắt đầu.
                </p>
              )}
            </div>
          </div>

          {/* Settings Section */}
          <div className="bg-gray-50 rounded-lg p-5 space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2 text-lg">
              <Filter size={20} className="text-gray-600" />
              Cài đặt hiển thị
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Display Order */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Calendar size={16} />
                  Thứ tự hiển thị
                </label>
                <input
                  type="number"
                  value={formData.displayOrder}
                  onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-900"
                  min="0"
                  disabled={isEditLocked}
                />
                <p className="text-gray-500 text-xs mt-1">
                  Số nhỏ hơn sẽ hiển thị trước
                </p>
              </div>
            </div>

            {/* Checkboxes */}
            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={formData.isPopular}
                    onChange={(e) => setFormData({ ...formData, isPopular: e.target.checked })}
                    disabled={isEditLocked}
                    className="w-5 h-5 text-yellow-600 rounded focus:ring-2 focus:ring-yellow-500 disabled:cursor-not-allowed"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Star size={18} className={formData.isPopular ? 'text-yellow-500' : 'text-gray-400'} />
                  <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                    Đánh dấu phổ biến
                  </span>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    disabled={isEditLocked}
                    className="w-5 h-5 text-green-600 rounded focus:ring-2 focus:ring-green-500 disabled:cursor-not-allowed"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Check size={18} className={formData.isActive ? 'text-green-500' : 'text-gray-400'} />
                  <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                    Kích hoạt gói
                  </span>
                </div>
              </label>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2 border-t">
            <button
              type="submit"
              disabled={saving || isEditLocked}
              className={`flex-1 px-6 py-3 rounded-lg font-semibold text-white transition-all flex items-center justify-center gap-2 ${
                saving || isEditLocked 
                  ? 'bg-gray-300 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl'
              }`}
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Đang lưu...
                </>
              ) : (
                <>
                  <Check size={20} />
                  {plan ? 'Cập nhật gói' : 'Tạo gói mới'}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              <X size={20} />
              Hủy
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Payment History Modal Component
const PaymentHistoryModal = ({ plan, payments, onClose, columns }) => {
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Compute stats
  const stats = useMemo(() => {
    const completed = payments.filter(p => p.status === 'completed');
    const pending = payments.filter(p => p.status === 'pending');
    const failed = payments.filter(p => p.status === 'failed');
    const totalRevenue = completed.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);

    return {
      total: payments.length,
      completed: completed.length,
      pending: pending.length,
      failed: failed.length,
      revenue: totalRevenue
    };
  }, [payments]);

  // Filter payments
  const filteredPayments = useMemo(() => {
    let filtered = payments;

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(p => p.status === filterStatus);
    }

    // Search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(p => 
        p.transactionId?.toLowerCase().includes(term) ||
        p.user?.fullName?.toLowerCase().includes(term) ||
        p.user?.email?.toLowerCase().includes(term) ||
        p.user?.username?.toLowerCase().includes(term)
      );
    }

    return filtered;
  }, [payments, filterStatus, searchTerm]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl max-w-7xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <DollarSign size={28} />
                Lịch sử thanh toán
              </h2>
              <div className="mt-2 flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Package size={16} />
                  <span className="font-semibold">{plan?.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={16} />
                  <span>{plan?.duration} tháng</span>
                </div>
                <div className="flex items-center gap-2">
                  <Tag size={16} />
                  <span>{formatCurrency(plan?.price)}</span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 rounded-lg p-2 transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 p-6 bg-gray-50 border-b">
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center gap-2 text-gray-600 text-sm mb-1">
              <Package size={16} />
              Tổng số
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center gap-2 text-green-600 text-sm mb-1">
              <Check size={16} />
              Hoàn thành
            </div>
            <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center gap-2 text-yellow-600 text-sm mb-1">
              <Clock size={16} />
              Đang xử lý
            </div>
            <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center gap-2 text-red-600 text-sm mb-1">
              <X size={16} />
              Thất bại
            </div>
            <p className="text-2xl font-bold text-red-600">{stats.failed}</p>
          </div>
          <div className="bg-gradient-to-br from-emerald-500 to-green-600 rounded-lg p-4 shadow-sm text-white">
            <div className="flex items-center gap-2 text-sm mb-1 text-emerald-100">
              <DollarSign size={16} />
              Doanh thu
            </div>
            <p className="text-xl font-bold">{formatCurrency(stats.revenue)}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="p-6 border-b bg-white">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Tìm kiếm theo mã GD, khách hàng, email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 placeholder-gray-400"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div className="flex gap-2">
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterStatus === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Tất cả
              </button>
              <button
                onClick={() => setFilterStatus('completed')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterStatus === 'completed'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Hoàn thành
              </button>
              <button
                onClick={() => setFilterStatus('pending')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterStatus === 'pending'
                    ? 'bg-yellow-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Đang xử lý
              </button>
              <button
                onClick={() => setFilterStatus('failed')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterStatus === 'failed'
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Thất bại
              </button>
            </div>
          </div>

          {/* Results count */}
          <div className="mt-3 text-sm text-gray-600">
            Hiển thị <span className="font-semibold">{filteredPayments.length}</span> / {payments.length} giao dịch
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto p-6">
          <DataTable
            columns={columns}
            data={filteredPayments}
            emptyMessage={
              searchTerm || filterStatus !== 'all'
                ? 'Không tìm thấy giao dịch phù hợp'
                : 'Chưa có giao dịch nào'
            }
          />
        </div>

        {/* Footer */}
        <div className="border-t bg-gray-50 p-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors font-medium"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlanManagementPage;
