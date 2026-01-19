/**
 * Activity Logger - Ghi lại các hoạt động của người dùng cho mục đích thống kê
 * Hoạt động được lưu vào localStorage và có thể đồng bộ về backend
 */

const ACTIVITY_LOG_KEY = 'vaphim_activity_logs';
const ACTIVITY_SYNC_ENDPOINT = '/api/v1/analytics/events';

/**
 * Lấy URL API gốc từ config hoặc biến môi trường
 */
const getApiBaseUrl = () => {
  const apiUrl = import.meta.env.VITE_API_URL || 
                 import.meta.env.VITE_API_BASE_URL || 
                 'http://localhost:5000/api/v1';
  
  // Loại bỏ hậu tố /api hoặc /api/v1 nếu có
  return apiUrl.replace(/\/(api\/v\d+|api)$/, '');
};

/**
 * Log an activity event
 * @param {Object} eventData - Event data object
 * @param {string} eventData.action - Action name (e.g., 'PLAN_SELECTED', 'PAYMENT_COMPLETED')
 * @param {string} eventData.module - Module name (e.g., 'SUBSCRIPTIONS', 'PAYMENTS', 'MOVIES')
 * @param {Object} eventData.details - Additional details about the event
 * @param {boolean} syncToBackend - Whether to attempt syncing to backend immediately
 */
export const logActivityEvent = (eventData, syncToBackend = false) => {
  try {
    const event = {
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.pathname,
      ...eventData,
      synced: false
    };

    // Lấy logs hiện tại từ localStorage
    const existingLogs = getStoredActivityLogs();
    
    // Thêm sự kiện mới
    existingLogs.push(event);
    
    // Chỉ giữ lại 500 sự kiện gần nhất để tránh localStorage quá tải
    const logsToStore = existingLogs.slice(-500);
    
    // Lưu vào localStorage
    localStorage.setItem(ACTIVITY_LOG_KEY, JSON.stringify(logsToStore));
    
    // Ghi log ra console trong môi trường development
    if (process.env.NODE_ENV === 'development') {
      console.log('[Activity Log]', event.action, event.details);
    }

    // Thử đồng bộ nếu được yêu cầu
    if (syncToBackend) {
      syncActivityToBackend([event]);
    }
    
    return event;
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
};

/**
 * Get all stored activity logs from localStorage
 */
export const getStoredActivityLogs = () => {
  try {
    const logs = localStorage.getItem(ACTIVITY_LOG_KEY);
    return logs ? JSON.parse(logs) : [];
  } catch (error) {
    console.error('Failed to retrieve activity logs:', error);
    return [];
  }
};

/**
 * Clear all stored activity logs
 */
export const clearStoredActivityLogs = () => {
  try {
    localStorage.removeItem(ACTIVITY_LOG_KEY);
    return true;
  } catch (error) {
    console.error('Failed to clear activity logs:', error);
    return false;
  }
};

/**
 * Get unsynced activity logs
 */
export const getUnsyncedActivityLogs = () => {
  const allLogs = getStoredActivityLogs();
  return allLogs.filter(log => !log.synced);
};

/**
 * Sync activity logs to backend
 */
export const syncActivityToBackend = async (logsToSync = null) => {
  try {
    const logs = logsToSync || getUnsyncedActivityLogs();
    
    if (!logs || logs.length === 0) {
      return { success: true, synced: 0 };
    }

    // Try to get auth token if available
    const token = localStorage.getItem('vaphim_auth_token') || 
                  sessionStorage.getItem('vaphim_auth_token') ||
                  localStorage.getItem('token');

    const baseUrl = getApiBaseUrl();
    const fullUrl = baseUrl + ACTIVITY_SYNC_ENDPOINT;

    const headers = {
      'Content-Type': 'application/json'
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(fullUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        events: logs,
        batchId: `batch_${Date.now()}`,
        appVersion: import.meta.env.VITE_APP_VERSION || '1.0.0'
      })
    });

    if (response.ok) {
      // Mark logs as synced
      const allLogs = getStoredActivityLogs();
      const logIdsToSync = logs.map(l => l.id);
      
      const updatedLogs = allLogs.map(log => 
        logIdsToSync.includes(log.id) ? { ...log, synced: true } : log
      );
      
      localStorage.setItem(ACTIVITY_LOG_KEY, JSON.stringify(updatedLogs));
      
      return { 
        success: true, 
        synced: logs.length,
        message: 'Activity logs synced successfully'
      };
    } else {
      console.warn('Failed to sync activity logs:', response.status);
      return { 
        success: false, 
        synced: 0,
        error: 'Sync failed'
      };
    }
  } catch (error) {
    console.error('Error syncing activity logs:', error);
    return { 
      success: false, 
      synced: 0,
      error: error.message
    };
  }
};

/**
 * Get activity statistics for a specific module
 */
export const getActivityStats = (module = null) => {
  const logs = getStoredActivityLogs();
  
  if (!module) {
    return logs;
  }
  
  return logs.filter(log => log.module === module);
};

/**
 * Get activity summary
 */
export const getActivitySummary = () => {
  const logs = getStoredActivityLogs();
  const summary = {};

  logs.forEach(log => {
    if (!summary[log.module]) {
      summary[log.module] = {};
    }
    
    if (!summary[log.module][log.action]) {
      summary[log.module][log.action] = 0;
    }
    
    summary[log.module][log.action]++;
  });

  return summary;
};

/**
 * Auto-sync activity logs periodically (should be called once on app startup)
 */
let syncIntervalId = null;

export const startAutoSyncActivityLogs = (intervalMs = 300000) => {
  // Clear any existing interval
  if (syncIntervalId) {
    clearInterval(syncIntervalId);
  }

  // Sync immediately on startup
  syncActivityToBackend();

  // Then sync periodically
  syncIntervalId = setInterval(() => {
    const unsyncedLogs = getUnsyncedActivityLogs();
    if (unsyncedLogs.length > 0) {
      syncActivityToBackend(unsyncedLogs);
    }
  }, intervalMs);

  return syncIntervalId;
};

/**
 * Stop auto-sync
 */
export const stopAutoSyncActivityLogs = () => {
  if (syncIntervalId) {
    clearInterval(syncIntervalId);
    syncIntervalId = null;
  }
};

export default {
  logActivityEvent,
  getStoredActivityLogs,
  clearStoredActivityLogs,
  getUnsyncedActivityLogs,
  syncActivityToBackend,
  getActivityStats,
  getActivitySummary,
  startAutoSyncActivityLogs,
  stopAutoSyncActivityLogs
};
