import { useState } from 'react';
import { Send, AlertCircle, CheckCircle } from 'lucide-react';
import AdminLayout from '../components/AdminLayout/AdminLayout';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Button from '../../components/common/Button/Button';
import adminApi from '../api/adminApi';

const NotificationSendPage = () => {
  useDocumentTitle('Admin - Gửi thông báo');
  const [activeTab, setActiveTab] = useState('broadcast'); // broadcast, role, users
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);
  
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    description: '',
    type: 'system',
    relatedType: null,
    relatedId: null,
    scheduledAt: null
  });

  const [selectedRoles, setSelectedRoles] = useState([]);
  const [userIds, setUserIds] = useState('');

  const typeOptions = [
    { value: 'system', label: '🔧 Thông báo hệ thống' },
    { value: 'movie', label: '🎬 Phim' },
    { value: 'subscription', label: '📦 Đăng ký gói' },
    { value: 'payment', label: '💳 Thanh toán' },
    { value: 'comment', label: '💬 Bình luận' },
    { value: 'promotion', label: '🎁 Khuyến mãi' }
  ];

  const roleOptions = [
    { value: 'user', label: 'Người dùng thường' },
    { value: 'premium', label: 'Người dùng premium' },
    { value: 'admin', label: 'Admin' }
  ];

  const handleRoleChange = (role) => {
    setSelectedRoles(prev => 
      prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role]
    );
  };

  const handleSend = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      if (!formData.title.trim() || !formData.message.trim()) {
        throw new Error('Vui lòng nhập tiêu đề và nội dung');
      }

      let recipients = {};
      
      if (activeTab === 'broadcast') {
        recipients = { type: 'all' };
      } else if (activeTab === 'role') {
        if (selectedRoles.length === 0) {
          throw new Error('Vui lòng chọn ít nhất một vai trò');
        }
        recipients = { type: 'role', roles: selectedRoles };
      } else if (activeTab === 'users') {
        const ids = userIds.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
        if (ids.length === 0) {
          throw new Error('Vui lòng nhập ID người dùng');
        }
        recipients = { type: 'users', userIds: ids };
      }

      const payload = {
        recipients,
        ...formData,
        scheduledAt: formData.scheduledAt || undefined
      };

      const response = await adminApi.post('/admin/notifications/send', payload);
      
      if (response.data) {
        setSuccess(true);
        setStats(response.data);
        setFormData({
          title: '',
          message: '',
          description: '',
          type: 'system',
          relatedType: null,
          relatedId: null,
          scheduledAt: null
        });
        setSelectedRoles([]);
        setUserIds('');
        
        setTimeout(() => setSuccess(false), 5000);
      }
    } catch (err) {
      setError(err.message || 'Lỗi khi gửi thông báo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white">Gửi Thông báo</h1>
          <p className="text-gray-400 mt-1">Gửi thông báo tới người dùng</p>
        </div>

        {/* Messages */}
        {success && (
          <div className="bg-green-500/20 border border-green-500 rounded-lg p-4 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-green-400 font-semibold">Gửi thành công!</p>
              <p className="text-green-300 text-sm mt-1">
                Thông báo đã được gửi tới {stats?.sentCount || 0} người dùng
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-500/20 border border-red-500 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-red-400 font-semibold">Lỗi</p>
              <p className="text-red-300 text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSend} className="bg-dark-lighter rounded-lg p-6 border border-dark space-y-6">
          
          {/* Recipient Type Tabs */}
          <div>
            <label className="block text-sm text-gray-netflix-light mb-3 font-semibold">
              Chọn người nhận
            </label>
            <div className="flex gap-2">
              {[
                { id: 'broadcast', label: '📢 Tất cả' },
                { id: 'role', label: '👥 Theo vai trò' },
                { id: 'users', label: '👤 Người dùng cụ thể' }
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    activeTab === tab.id
                      ? 'bg-primary text-white'
                      : 'bg-dark text-gray-400 hover:bg-dark-lighter'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Role Selection */}
          {activeTab === 'role' && (
            <div className="bg-dark rounded-lg p-4 space-y-3">
              {roleOptions.map(role => (
                <label key={role.value} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedRoles.includes(role.value)}
                    onChange={() => handleRoleChange(role.value)}
                    className="w-4 h-4 rounded border-gray-400 cursor-pointer"
                  />
                  <span className="text-gray-300">{role.label}</span>
                </label>
              ))}
            </div>
          )}

          {/* User IDs Input */}
          {activeTab === 'users' && (
            <div className="bg-dark rounded-lg p-4">
              <label className="block text-sm text-gray-netflix-light mb-2 font-medium">
                Nhập ID người dùng (cách nhau bằng dấu phẩy)
              </label>
              <input
                type="text"
                value={userIds}
                onChange={(e) => setUserIds(e.target.value)}
                placeholder="1, 2, 3, 4, 5"
                className="w-full px-4 py-2 bg-dark-lighter text-white rounded-md border border-dark focus:border-primary focus:outline-none"
              />
              <p className="text-xs text-gray-500 mt-2">Ví dụ: 1, 2, 3 sẽ gửi tới 3 người dùng</p>
            </div>
          )}

          {/* Message Content */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Nội dung thông báo</h3>

            <div>
              <label className="block text-sm text-gray-netflix-light mb-2 font-medium">
                Tiêu đề *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Phim mới: Avatar 3 - The Way of Water"
                maxLength={255}
                className="w-full px-4 py-2 bg-dark text-white rounded-md border border-dark focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-netflix-light mb-2 font-medium">
                Nội dung *
              </label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                placeholder="Thưởng thức công trình điện ảnh vĩ đại nhất năm"
                maxLength={1000}
                rows={4}
                className="w-full px-4 py-2 bg-dark text-white rounded-md border border-dark focus:border-primary focus:outline-none resize-none"
              />
              <p className="text-xs text-gray-500 mt-1">{formData.message.length}/1000</p>
            </div>

            <div>
              <label className="block text-sm text-gray-netflix-light mb-2 font-medium">
                Mô tả (tùy chọn)
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Nội dung chi tiết, hỗ trợ HTML"
                maxLength={1000}
                rows={3}
                className="w-full px-4 py-2 bg-dark text-white rounded-md border border-dark focus:border-primary focus:outline-none resize-none"
              />
            </div>
          </div>

          {/* Advanced Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Cài đặt nâng cao</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-netflix-light mb-2 font-medium">
                  Loại thông báo
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                  className="w-full px-4 py-2 bg-dark text-white rounded-md border border-dark focus:border-primary focus:outline-none"
                >
                  {typeOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-netflix-light mb-2 font-medium">
                  Lên lịch gửi (tùy chọn)
                </label>
                <input
                  type="datetime-local"
                  value={formData.scheduledAt || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, scheduledAt: e.target.value || null }))}
                  className="w-full px-4 py-2 bg-dark text-white rounded-md border border-dark focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4 border-t border-dark">
            <Button type="submit" disabled={loading} className="flex items-center gap-2">
              <Send className="w-4 h-4" />
              {loading ? 'Đang gửi...' : 'Gửi thông báo'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setFormData({
                  title: '',
                  message: '',
                  description: '',
                  type: 'system',
                  relatedType: null,
                  relatedId: null,
                  scheduledAt: null
                });
                setSelectedRoles([]);
                setUserIds('');
              }}
            >
              Reset
            </Button>
          </div>
        </form>

        {/* Info Box */}
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
          <p className="text-blue-300 text-sm">
            💡 <strong>Tip:</strong> Sử dụng "Lên lịch gửi" để gửi thông báo vào thời gian cụ thể
          </p>
        </div>
      </div>
    </AdminLayout>
  );
};

export default NotificationSendPage;
