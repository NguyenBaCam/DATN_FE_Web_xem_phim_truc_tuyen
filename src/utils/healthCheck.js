import axios from 'axios';
import { config } from '../config';

/**
 * Kiểm tra backend có sẵn sàng hay không
 * @returns {Promise<{isHealthy: boolean, message: string, timestamp: Date}>}
 */
export const checkBackendHealth = async () => {
  try {
    // Lấy base URL và remove /api/v1 hoặc /api
    const baseURL = config.api.baseURL
      .replace('/api/v1', '')
      .replace('/api', '');
    
    const response = await axios.get(`${baseURL}/health`, { 
      timeout: 5000 
    });
    
    return {
      isHealthy: response.data.status === 'OK',
      message: response.data.message || 'Backend đang hoạt động',
      timestamp: new Date(),
      responseTime: response.headers['x-response-time'] || 'N/A'
    };
  } catch (error) {
    return {
      isHealthy: false,
      message: error.message || 'Backend không phản hồi',
      timestamp: new Date(),
      error: error.code || 'UNKNOWN_ERROR'
    };
  }
};

/**
 * Bắt đầu monitoring backend health
 * @param {Function} onStatusChange - Callback khi status thay đổi
 * @param {number} interval - Thời gian giữa các lần check (ms)
 * @returns {Function} Cleanup function để stop monitoring
 */
export const startHealthMonitoring = (onStatusChange, interval = 30000) => {
  let previousStatus = null;
  let checkCount = 0;
  
  const checkHealth = async () => {
    checkCount++;
    const status = await checkBackendHealth();
    
    // Chỉ notify khi status thay đổi
    if (status.isHealthy !== previousStatus) {
      previousStatus = status.isHealthy;
      
      if (onStatusChange) {
        onStatusChange({
          ...status,
          checkCount,
          statusChanged: true
        });
      }
      
      // Log vào console
      if (status.isHealthy) {
        console.log('✅ Backend reconnected:', status.message);
      } else {
        console.error('❌ Backend offline:', status.message);
      }
    }
  };
  
  // Initial check ngay lập tức
  checkHealth();
  
  // Periodic check
  const intervalId = setInterval(checkHealth, interval);
  
  // Return cleanup function
  return () => {
    clearInterval(intervalId);
    console.log('🛑 Health monitoring stopped');
  };
};

/**
 * Ping backend một lần để check latency
 * @returns {Promise<{success: boolean, latency: number}>}
 */
export const pingBackend = async () => {
  const startTime = Date.now();
  
  try {
    const baseURL = config.api.baseURL
      .replace('/api/v1', '')
      .replace('/api', '');
    
    await axios.get(`${baseURL}/health`, { 
      timeout: 3000 
    });
    
    const latency = Date.now() - startTime;
    
    return {
      success: true,
      latency,
      quality: latency < 100 ? 'excellent' : latency < 300 ? 'good' : latency < 1000 ? 'fair' : 'poor'
    };
  } catch (error) {
    return {
      success: false,
      latency: -1,
      error: error.message
    };
  }
};

/**
 * Đợi backend sẵn sàng (với timeout)
 * @param {number} timeout - Thời gian timeout (ms)
 * @param {number} checkInterval - Thời gian giữa các lần check (ms)
 * @returns {Promise<boolean>}
 */
export const waitForBackend = async (timeout = 30000, checkInterval = 1000) => {
  const startTime = Date.now();
  
  while (Date.now() - startTime < timeout) {
    const health = await checkBackendHealth();
    
    if (health.isHealthy) {
      console.log('✅ Backend is ready!');
      return true;
    }
    
    console.log(`⏳ Waiting for backend... (${Math.floor((Date.now() - startTime) / 1000)}s)`);
    await new Promise(resolve => setTimeout(resolve, checkInterval));
  }
  
  console.error('❌ Backend timeout - not ready after', timeout / 1000, 'seconds');
  return false;
};

export default {
  checkBackendHealth,
  startHealthMonitoring,
  pingBackend,
  waitForBackend
};
