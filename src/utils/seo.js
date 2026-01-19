/**
 * SEO Meta Tags Configuration
 * Used with react-helmet-async for dynamic page meta tags
 * 
 * Usage: npm install react-helmet-async
 * Then wrap app with <HelmetProvider>
 */

export const SITE_CONFIG = {
  title: 'VaPhim - Xem Phim Online Miễn Phí',
  description: 'Xem phim HD, TV shows, anime với hơn 10,000 bộ phim. Không quảng cáo, chất lượng cao, trải nghiệm tuyệt vời.',
  url: import.meta.env.VITE_SITE_URL || 'https://vaphim.com',
  image: import.meta.env.VITE_OG_IMAGE || 'https://vaphim.com/og-image.jpg',
  language: 'vi',
  locale: 'vi_VN',
  type: 'website',
};

/**
 * Default Meta Tags for All Pages
 */
export const DEFAULT_META = {
  title: SITE_CONFIG.title,
  description: SITE_CONFIG.description,
  image: SITE_CONFIG.image,
  url: SITE_CONFIG.url,
  type: 'website',
};

/**
 * Meta Tags for Specific Pages
 */
export const PAGE_META = {
  home: {
    title: 'VaPhim - Xem Phim Online Miễn Phí',
    description: 'Xem phim HD, TV shows, anime... Cập nhật hàng ngày, không quảng cáo.',
    path: '/',
  },
  movies: {
    title: 'Danh Sách Phim - VaPhim',
    description: 'Khám phá hàng ngàn bộ phim hay từ Hollywood, Bollywood, Hàn Quốc...',
    path: '/movies',
  },
  tvShows: {
    title: 'Danh Sách TV Shows - VaPhim',
    description: 'Xem các series TV phổ biến, kịch tính, hài hước...',
    path: '/tv-shows',
  },
  pricing: {
    title: 'Gói Đăng Ký - VaPhim',
    description: 'Chọn gói đăng ký phù hợp với nhu cầu của bạn.',
    path: '/pricing',
  },
  login: {
    title: 'Đăng Nhập - VaPhim',
    description: 'Đăng nhập vào tài khoản VaPhim của bạn.',
    path: '/login',
  },
  register: {
    title: 'Đăng Ký - VaPhim',
    description: 'Tạo tài khoản VaPhim mới để xem phim miễn phí.',
    path: '/register',
  },
};

/**
 * Dynamic Movie Page Meta Tags
 * @param {Object} movie - Movie object with title, overview, poster_path
 * @returns {Object} Meta tags for the movie
 */
export const getMovieMeta = (movie) => {
  if (!movie) return DEFAULT_META;

  return {
    title: `${movie.title} - VaPhim`,
    description:
      movie.overview ||
      'Xem phim trực tuyến - Tuyệt phẩm phim ảnh chất lượng cao.',
    image: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
    url: `${SITE_CONFIG.url}/movie/${movie.id}`,
    type: 'video.movie',
    releaseDate: movie.release_date,
    rating: movie.vote_average,
  };
};

/**
 * Search Results Meta Tags
 * @param {string} query - Search query
 * @param {number} count - Number of results
 * @returns {Object} Meta tags for search results
 */
export const getSearchMeta = (query, count) => {
  return {
    title: `Kết Quả Tìm Kiếm: "${query}" - VaPhim`,
    description: `Tìm kiếm "${query}" trên VaPhim - Tìm thấy ${count} kết quả.`,
    url: `${SITE_CONFIG.url}/search?q=${query}`,
  };
};

/**
 * Generate JSON-LD Structured Data for Movies
 * @param {Object} movie - Movie object
 * @returns {Object} JSON-LD structured data
 */
export const getMovieSchema = (movie) => {
  if (!movie) return null;

  return {
    '@context': 'https://schema.org/',
    '@type': 'Movie',
    name: movie.title,
    image: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
    description: movie.overview,
    datePublished: movie.release_date,
    duration: movie.runtime ? `PT${movie.runtime}M` : undefined,
    aggregateRating: movie.vote_average
      ? {
          '@type': 'AggregateRating',
          ratingValue: (movie.vote_average / 2).toFixed(1), // Convert 0-10 to 0-5
          bestRating: '5',
          worstRating: '0',
          ratingCount: movie.vote_count || 0,
        }
      : undefined,
    contentRating: movie.certification || 'PG',
    url: `${SITE_CONFIG.url}/movie/${movie.id}`,
    genre: movie.genres?.map((g) => g.name) || [],
    cast: movie.credits?.cast?.slice(0, 5).map((actor) => ({
      '@type': 'Person',
      name: actor.name,
      url: `${SITE_CONFIG.url}/person/${actor.id}`,
    })),
    director: movie.credits?.crew
      ?.filter((p) => p.job === 'Director')
      .map((director) => ({
        '@type': 'Person',
        name: director.name,
      })),
  };
};

/**
 * Generate Organization Schema (for homepage)
 */
export const getOrganizationSchema = () => {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'VaPhim',
    url: SITE_CONFIG.url,
    logo: `${SITE_CONFIG.url}/logo.png`,
    description: SITE_CONFIG.description,
    sameAs: [
      'https://facebook.com/vaphim',
      'https://twitter.com/vaphim',
      'https://instagram.com/vaphim',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Customer Support',
      email: 'support@vaphim.com',
    },
  };
};

/**
 * Generate Breadcrumb Schema
 * @param {Array} breadcrumbs - Array of {title, path}
 */
export const getBreadcrumbSchema = (breadcrumbs) => {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.title,
      item: `${SITE_CONFIG.url}${item.path}`,
    })),
  };
};

/**
 * Generate Website Search Schema (for Google Search)
 */
export const getWebsiteSearchSchema = () => {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'VaPhim',
    url: SITE_CONFIG.url,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_CONFIG.url}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
};

/**
 * Helper function to build canonical URL
 */
export const getCanonicalURL = (path) => {
  return `${SITE_CONFIG.url}${path}`;
};

/**
 * Social Media Meta Tags (Open Graph)
 */
export const getOpenGraphTags = (meta) => {
  return [
    {
      property: 'og:title',
      content: meta.title || SITE_CONFIG.title,
    },
    {
      property: 'og:description',
      content: meta.description || SITE_CONFIG.description,
    },
    {
      property: 'og:image',
      content: meta.image || SITE_CONFIG.image,
    },
    {
      property: 'og:url',
      content: meta.url || SITE_CONFIG.url,
    },
    {
      property: 'og:type',
      content: meta.type || 'website',
    },
    {
      property: 'og:locale',
      content: SITE_CONFIG.locale,
    },
  ];
};

/**
 * Twitter Card Meta Tags
 */
export const getTwitterCardTags = (meta) => {
  return [
    {
      name: 'twitter:card',
      content: 'summary_large_image',
    },
    {
      name: 'twitter:title',
      content: meta.title || SITE_CONFIG.title,
    },
    {
      name: 'twitter:description',
      content: meta.description || SITE_CONFIG.description,
    },
    {
      name: 'twitter:image',
      content: meta.image || SITE_CONFIG.image,
    },
    {
      name: 'twitter:creator',
      content: '@vaphim',
    },
  ];
};

/**
 * Generate robots.txt content
 */
export const getRobotsTxt = () => {
  return `
User-agent: *
Allow: /
Disallow: /admin
Disallow: /auth
Disallow: /api
Disallow: /*.js$
Disallow: /*.css$

User-agent: Googlebot
Allow: /

User-agent: bingbot
Allow: /

Sitemap: ${SITE_CONFIG.url}/sitemap.xml
Rate-limit: 1 request per 1 second
Request-rate: 100/hour

# Security headers
X-Robots-Tag: all
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
X-XSS-Protection: 1; mode=block
`;
};

/**
 * Generate sitemap.xml content (dynamic)
 * @param {Array} movies - Array of movie objects
 */
export const generateSitemapXml = (movies = []) => {
  const baseUrls = [
    { loc: '/', changefreq: 'daily', priority: '1.0' },
    { loc: '/movies', changefreq: 'daily', priority: '0.9' },
    { loc: '/tv-shows', changefreq: 'daily', priority: '0.9' },
    { loc: '/pricing', changefreq: 'weekly', priority: '0.7' },
  ];

  const movieUrls = movies.slice(0, 1000).map((movie) => ({
    loc: `/movie/${movie.id}`,
    changefreq: 'monthly',
    priority: '0.8',
    lastmod: new Date().toISOString().split('T')[0],
  }));

  const urlEntries = [...baseUrls, ...movieUrls]
    .map(
      (url) => `
  <url>
    <loc>${SITE_CONFIG.url}${url.loc}</loc>
    <lastmod>${url.lastmod || new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>
`
    )
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>`;
};

export default {
  SITE_CONFIG,
  DEFAULT_META,
  PAGE_META,
  getMovieMeta,
  getSearchMeta,
  getMovieSchema,
  getOrganizationSchema,
  getBreadcrumbSchema,
  getWebsiteSearchSchema,
  getCanonicalURL,
  getOpenGraphTags,
  getTwitterCardTags,
  getRobotsTxt,
  generateSitemapXml,
};
