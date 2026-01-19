import { Component } from 'react';
import { AlertCircle } from 'lucide-react';
import './ErrorBoundary.css';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Ghi log chi tiết lỗi
    console.error('Error Boundary React bắt được lỗi:');
    console.error('Lỗi:', error);
    console.error('Thông tin lỗi:', errorInfo);

    // Cập nhật state với chi tiết lỗi
    this.setState({
      error,
      errorInfo,
    });

    // Bạn cũng có thể ghi log lỗi đến dịch vụ báo cáo lỗi ở đây
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary-container">
          <div className="error-boundary-content">
            <div className="error-boundary-icon">
              <AlertCircle size={64} strokeWidth={1.5} />
            </div>

            <h1 className="error-boundary-title">Có lỗi xảy ra</h1>

            <p className="error-boundary-message">
              Xin lỗi, trang web đã gặp lỗi không mong muốn. Vui lòng thử lại hoặc quay lại trang chủ.
            </p>

            {typeof process !== 'undefined' && process.env.NODE_ENV === 'development' && this.state.errorInfo && (
              <details className="error-boundary-details">
                <summary className="error-boundary-summary">Chi tiết lỗi (Chỉ dành cho phát triển)</summary>
                <div className="error-boundary-error">
                  <p className="error-boundary-error-message">
                    <strong>Error:</strong> {this.state.error.toString()}
                  </p>
                  {this.state.errorInfo && (
                    <pre className="error-boundary-stack">
                      {this.state.errorInfo.componentStack}
                    </pre>
                  )}
                </div>
              </details>
            )}

            <div className="error-boundary-actions">
              <button
                className="error-boundary-btn error-boundary-btn-primary"
                onClick={this.handleReset}
              >
                Thử lại
              </button>
              <button
                className="error-boundary-btn error-boundary-btn-secondary"
                onClick={() => (window.location.href = '/')}
              >
                Quay lại trang chủ
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
