import React from 'react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

/**
 * Component Error Boundary
 * Bắt lỗi React và hiển thị giao diện thân thiện thay vì crash ứng dụng
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorCount: 0,
    };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Ghi log lỗi để debug
    console.error('Error Boundary caught an error:', error, errorInfo);

    this.setState((prevState) => ({
      error,
      errorInfo,
      errorCount: prevState.errorCount + 1,
    }));

    // Có thể gửi báo cáo lỗi lên server tại đây
    // errorReportingService.log({ error, errorInfo });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  handleReload = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-netflix-dark flex items-center justify-center px-4">
          <div className="max-w-2xl w-full">
            {/* Khung hiển thị lỗi */}
            <div className="bg-netflix-darker border border-red-500/30 rounded-lg p-8 md:p-12">
              {/* Biểu tượng lỗi */}
              <div className="flex justify-center mb-6">
                <div className="bg-red-500/20 rounded-full p-4">
                  <AlertCircle className="w-12 h-12 text-red-500" />
                </div>
              </div>

              {/* Tiêu đề lỗi */}
              <h1 className="text-3xl md:text-4xl font-bold text-white text-center mb-2">
                Oops! Đã xảy ra lỗi
              </h1>

              {/* Thông điệp lỗi */}
              <p className="text-gray-400 text-center mb-6">
                Chúng tôi gặp phải một vấn đề không mong muốn. Vui lòng thử lại hoặc
                liên hệ với bộ phận hỗ trợ nếu vấn đề tiếp tục.
              </p>

              {/* Chi tiết lỗi (chỉ hiển thị ở chế độ Dev) */}
              {import.meta.env.DEV && this.state.error && (
                <div className="bg-netflix-dark rounded border border-red-500/20 p-4 mb-6">
                  <p className="text-red-400 font-mono text-sm mb-2">
                    <strong>Error:</strong>
                  </p>
                  <p className="text-gray-300 font-mono text-xs break-words mb-4">
                    {this.state.error.toString()}
                  </p>

                  {this.state.errorInfo && (
                    <>
                      <p className="text-red-400 font-mono text-sm mb-2">
                        <strong>Stack component:</strong>
                      </p>
                      <pre className="text-gray-400 text-xs overflow-auto max-h-40 p-2 bg-black/50 rounded">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    </>
                  )}
                </div>
              )}

              {/* Số lần lỗi liên tiếp */}
              {this.state.errorCount > 1 && (
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded p-3 mb-6">
                  <p className="text-yellow-400 text-sm">
                    ⚠️ Đã xảy ra {this.state.errorCount} lỗi liên tiếp
                  </p>
                </div>
              )}

              {/* Nút thao tác */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={this.handleReset}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary hover:bg-primary/90 text-white font-semibold rounded-lg transition-colors"
                >
                  <RefreshCw className="w-5 h-5" />
                  Thử lại
                </button>

                <button
                  onClick={this.handleReload}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-netflix-lighter hover:bg-netflix-light text-white font-semibold rounded-lg transition-colors"
                >
                  <Home className="w-5 h-5" />
                  Về trang chủ
                </button>
              </div>

              {/* Thông tin hỗ trợ */}
              <div className="mt-8 pt-6 border-t border-netflix-light/10">
                <p className="text-gray-500 text-center text-sm">
                  Cần giúp đỡ? Liên hệ với
                  <a href="mailto:support@vaphim.com" className="text-primary hover:underline ml-1">
                    support@vaphim.com
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
