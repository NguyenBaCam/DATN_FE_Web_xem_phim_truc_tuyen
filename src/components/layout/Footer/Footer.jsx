import { Link } from 'react-router-dom';
import { Film, Facebook, Twitter, Instagram, Mail, Phone, MapPin } from 'lucide-react';
import config from '../../../config';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    company: [
      { label: 'Về chúng tôi', path: '/about' },
      { label: 'Liên hệ', path: '/contact' },
      { label: 'Tuyển dụng', path: '/careers' },
      { label: 'Tin tức', path: '/news' },
    ],
    support: [
      { label: 'Trung tâm trợ giúp', path: '/help' },
      { label: 'Điều khoản sử dụng', path: '/terms' },
      { label: 'Chính sách bảo mật', path: '/privacy' },
      { label: 'Hướng dẫn thanh toán', path: '/payment-guide' },
    ],
    services: [
      { label: 'Gói đăng ký', path: '/pricing' },
      { label: 'Phim mới', path: '/movies?sort=latest' },
      { label: 'Phim hot', path: '/trending' },
      { label: 'Top phim', path: '/movies?sort=top-rated' },
    ],
  };

  return (
    <footer className="bg-dark border-t border-dark-lighter">
      <div className="container mx-auto px-4 py-12">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="bg-primary p-2 rounded-lg">
                <Film className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-white">
                {config.app.name}
              </span>
            </Link>
            <p className="text-gray-netflix text-sm leading-relaxed">
              Nền tảng xem phim trực tuyến hàng đầu Việt Nam. Trải nghiệm hàng
              ngàn bộ phim chất lượng cao với gói đăng ký ưu đãi.
            </p>
            
            {/* Social Links */}
            <div className="flex items-center gap-4">
              <a
                href={config.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-netflix hover:text-primary transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href={config.social.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-netflix hover:text-primary transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href={config.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-netflix hover:text-primary transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Công ty</h3>
            <ul className="space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-gray-netflix text-sm hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Hỗ trợ</h3>
            <ul className="space-y-2">
              {footerLinks.support.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-gray-netflix text-sm hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Dịch vụ</h3>
            <ul className="space-y-2">
              {footerLinks.services.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-gray-netflix text-sm hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Contact Info */}
            <div className="mt-6 space-y-2">
              <h4 className="text-white font-semibold mb-3">Liên hệ</h4>
              <div className="flex items-start gap-2 text-gray-netflix text-sm">
                <Mail className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>support@vaphim.com</span>
              </div>
              <div className="flex items-start gap-2 text-gray-netflix text-sm">
                <Phone className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>1900-xxxx</span>
              </div>
              <div className="flex items-start gap-2 text-gray-netflix text-sm">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>Đà Nẵng, Việt Nam</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-dark-lighter">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-netflix text-sm text-center md:text-left">
              © {currentYear} {config.app.name}. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-sm">
              <Link
                to="/terms"
                className="text-gray-netflix hover:text-primary transition-colors"
              >
                Điều khoản
              </Link>
              <Link
                to="/privacy"
                className="text-gray-netflix hover:text-primary transition-colors"
              >
                Bảo mật
              </Link>
              <Link
                to="/cookies"
                className="text-gray-netflix hover:text-primary transition-colors"
              >
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;