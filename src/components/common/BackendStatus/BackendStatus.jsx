/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect } from 'react';
import { testBackendConnection } from '../../api/backendHelpers';
import config from '../../config';
import { CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react';

/**
 * Backend Connection Status Component
 * Shows connection status and allows testing
 */
const BackendStatus = () => {
  const [status, setStatus] = useState({
    loading: true,
    connected: false,
    message: 'Đang kiểm tra kết nối...',
    details: null,
  });

  const testConnection = async () => {
    setStatus({
      loading: true,
      connected: false,
      message: 'Đang kiểm tra kết nối...',
      details: null,
    });

    const result = await testBackendConnection();
    
    setStatus({
      loading: false,
      connected: result.success,
      message: result.message,
      details: result,
    });
  };

  useEffect(() => {
    testConnection();
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-dark-lighter border border-gray-700 rounded-lg p-4 shadow-xl max-w-sm">
      <div className="flex items-start gap-3">
        {/* Status Icon */}
        <div className="flex-shrink-0">
          {status.loading ? (
            <RefreshCw className="w-6 h-6 text-yellow-500 animate-spin" />
          ) : status.connected ? (
            <CheckCircle className="w-6 h-6 text-green-500" />
          ) : (
            <XCircle className="w-6 h-6 text-red-500" />
          )}
        </div>

        {/* Status Content */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-white mb-1">
            Backend Connection
          </h3>
          <p className="text-xs text-gray-400 mb-2">{status.message}</p>
          
          {/* Backend URL */}
          <div className="text-xs text-gray-500 mb-2">
            <span className="font-mono">{config.api.baseURL}</span>
          </div>

          {/* Details */}
          {!status.loading && !status.connected && (
            <div className="bg-red-900/20 border border-red-800/30 rounded p-2 mb-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-red-300">
                  <p className="font-semibold mb-1">Không thể kết nối backend:</p>
                  <ul className="list-disc list-inside space-y-1 text-red-400">
                    <li>Backend chưa chạy hoặc không khả dụng</li>
                    <li>Kiểm tra URL: {config.api.baseURL}</li>
                    <li>Đảm bảo CORS được cấu hình</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={testConnection}
              disabled={status.loading}
              className="text-xs px-3 py-1 bg-primary hover:bg-primary-light text-white rounded transition-colors disabled:opacity-50"
            >
              {status.loading ? 'Đang kiểm tra...' : 'Kiểm tra lại'}
            </button>
            
            {!status.loading && status.details && (
              <button
                onClick={() => console.log('Connection Details:', status.details)}
                className="text-xs px-3 py-1 bg-dark border border-gray-600 hover:border-gray-500 text-gray-300 rounded transition-colors"
              >
                Xem chi tiết
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BackendStatus;
