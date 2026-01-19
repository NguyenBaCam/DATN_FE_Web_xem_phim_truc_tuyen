import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Header from './Header/Header';
import Footer from './Footer/Footer';
import BackToTop from '../common/BackToTop/BackToTop';
import { ToastContainer } from '../common/Toast/Toast';
import { selectToasts } from '../../store/slices/uiSlice';
import { useDispatch } from 'react-redux';
import { removeToast } from '../../store/slices/uiSlice';
import useDocumentTitle from '../../hooks/useDocumentTitle';

const MainLayout = ({ children, hideHeader = false, hideFooter = false }) => {
  const location = useLocation();
  const toasts = useSelector(selectToasts);
  const dispatch = useDispatch();

  // Default title for pages that don't explicitly set one
  useDocumentTitle('VaPhim');

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-dark flex flex-col">
      {/* Header */}
      {!hideHeader && <Header />}

      {/* Main Content */}
      <main className={`flex-1 ${!hideHeader ? 'pt-16 md:pt-20' : ''}`}>
        {children}
      </main>

      {/* Footer */}
      {!hideFooter && <Footer />}

      {/* Back to Top Button */}
      <BackToTop />

      {/* Toast Notifications */}
      <ToastContainer
        toasts={toasts}
        removeToast={(id) => dispatch(removeToast(id))}
      />
    </div>
  );
};

export default MainLayout;