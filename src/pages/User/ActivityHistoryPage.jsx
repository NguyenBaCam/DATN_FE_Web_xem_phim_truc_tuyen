import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import './ActivityHistoryPage.css';

/**
 * ActivityHistoryPage
 * Hiển thị lịch sử hoạt động của user
 */
const ActivityHistoryPage = () => {
  const { user } = useSelector((state) => state.auth);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); // all, login, movie, comment, rating
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    if (user) {
      fetchActivities();
    }
  }, [user, filter, page]);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      setError(null);

      // TODO: Replace with actual API call
      const response = await fetch(
        `/api/users/${user.id}/activity-logs?filter=${filter}&page=${page}&limit=20`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Không thể tải lịch sử hoạt động');
      }

      const data = await response.json();

      if (page === 1) {
        setActivities(data.activities || []);
      } else {
        setActivities(prev => [...prev, ...(data.activities || [])]);
      }

      setHasMore(data.hasMore || false);
    } catch (err) {
      console.error('Error fetching activities:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (action) => {
    const icons = {
      login: '🔐',
      logout: '🚪',
      register: '📝',
      'watch-movie': '▶️',
      'comment': '💬',
      'rating': '⭐',
      'favorite': '❤️',
      'watch-later': '🔖',
      'subscription': '💳',
      'profile-update': '👤'
    };
    return icons[action] || '📌';
  };

  const getActivityColor = (action) => {
    const colors = {
      login: 'blue',
      logout: 'gray',
      register: 'green',
      'watch-movie': 'purple',
      'comment': 'orange',
      'rating': 'yellow',
      'favorite': 'red',
      'watch-later': 'teal',
      'subscription': 'indigo',
      'profile-update': 'pink'
    };
    return colors[action] || 'default';
  };

  const formatActivityDescription = (activity) => {
    const descriptions = {
      login: 'Đăng nhập vào hệ thống',
      logout: 'Đăng xuất khỏi hệ thống',
      register: 'Đăng ký tài khoản mới',
      'watch-movie': `Xem phim "${activity.target_name}"`,
      'comment': `Bình luận về phim "${activity.target_name}"`,
      'rating': `Đánh giá phim "${activity.target_name}" - ${activity.metadata?.rating}/10`,
      'favorite': `Thêm phim "${activity.target_name}" vào yêu thích`,
      'watch-later': `Thêm phim "${activity.target_name}" vào danh sách xem sau`,
      'subscription': `Mua gói ${activity.metadata?.plan_name}`,
      'profile-update': 'Cập nhật thông tin cá nhân'
    };
    return descriptions[activity.action] || activity.description;
  };

  const loadMore = () => {
    if (hasMore && !loading) {
      setPage(prev => prev + 1);
    }
  };

  if (!user) {
    return (
      <div className="activity-history-page">
        <div className="error-container">
          <p>Vui lòng đăng nhập để xem lịch sử hoạt động</p>
        </div>
      </div>
    );
  }

  return (
    <div className="activity-history-page">
      {/* Header */}
      <div className="page-header">
        <h1>Lịch sử hoạt động</h1>
        <p className="subtitle">Xem các hoạt động gần đây của bạn trên VaPhim</p>
      </div>

      {/* Filters */}
      <div className="activity-filters">
        <button
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => { setFilter('all'); setPage(1); }}
        >
          Tất cả
        </button>
        <button
          className={`filter-btn ${filter === 'login' ? 'active' : ''}`}
          onClick={() => { setFilter('login'); setPage(1); }}
        >
          🔐 Đăng nhập
        </button>
        <button
          className={`filter-btn ${filter === 'movie' ? 'active' : ''}`}
          onClick={() => { setFilter('movie'); setPage(1); }}
        >
          ▶️ Xem phim
        </button>
        <button
          className={`filter-btn ${filter === 'comment' ? 'active' : ''}`}
          onClick={() => { setFilter('comment'); setPage(1); }}
        >
          💬 Bình luận
        </button>
        <button
          className={`filter-btn ${filter === 'rating' ? 'active' : ''}`}
          onClick={() => { setFilter('rating'); setPage(1); }}
        >
          ⭐ Đánh giá
        </button>
      </div>

      {/* Activities List */}
      {error && (
        <div className="error-message">
          <p>{error}</p>
        </div>
      )}

      {loading && page === 1 ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Đang tải lịch sử hoạt động...</p>
        </div>
      ) : activities.length > 0 ? (
        <>
          <div className="activities-list">
            {activities.map((activity, index) => (
              <div
                key={activity.id || index}
                className={`activity-item ${getActivityColor(activity.action)}`}
              >
                <div className="activity-icon">
                  {getActivityIcon(activity.action)}
                </div>
                <div className="activity-content">
                  <div className="activity-description">
                    {formatActivityDescription(activity)}
                  </div>
                  <div className="activity-meta">
                    <span className="activity-time">
                      {format(new Date(activity.created_at), 'PPp', { locale: vi })}
                    </span>
                    {activity.ip_address && (
                      <span className="activity-ip">
                        IP: {activity.ip_address}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Load More */}
          {hasMore && (
            <div className="load-more-container">
              <button
                onClick={loadMore}
                className="btn-load-more"
                disabled={loading}
              >
                {loading ? 'Đang tải...' : 'Xem thêm'}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="no-activities">
          <p>Chưa có hoạt động nào được ghi nhận</p>
        </div>
      )}
    </div>
  );
};

export default ActivityHistoryPage;
