/**
 * Google Analytics 4 Setup
 * 
 * Installation:
 * npm install gtag
 * 
 * Usage in App.jsx:
 * import { initGA, trackPageView, trackEvent } from './utils/gtag'
 * 
 * In useEffect:
 * useEffect(() => {
 *   initGA('G-XXXXXXXXXX') // Your GA4 ID
 *   trackPageView(location.pathname)
 * }, [location])
 * 
 * Tracking events:
 * trackEvent('login', { user_id: '123' })
 */

// GA4 Configuration
const GA_ID = import.meta.env.VITE_GA_ID || '';

/**
 * Initialize Google Analytics 4
 * @param {string} id - Google Analytics 4 Measurement ID
 */
export const initGA = (id) => {
  const enabled = import.meta.env.VITE_ENABLE_ANALYTICS === 'true';
  const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

  if (!id || !enabled || isLocal) {
    console.log('GA: Skipped (disabled, no ID, or localhost)');
    return;
  }

  // Avoid re-injecting script
  if (!document.querySelector(`script[src="https://www.googletagmanager.com/gtag/js?id=${id}"]`)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.appendChild(script);
  }

  // Initialize gtag
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', id, {
    page_path: window.location.pathname,
  });

  console.log('GA4 initialized:', id);
};

/**
 * Track Page View
 * @param {string} path - Page path
 */
export const trackPageView = (path) => {
  if (!window.gtag) return;

  window.gtag('event', 'page_view', {
    page_title: document.title,
    page_path: path,
  });
};

/**
 * Track Custom Events
 * @param {string} eventName - Event name (snake_case)
 * @param {Object} eventData - Additional event parameters
 */
export const trackEvent = (eventName, eventData = {}) => {
  if (!window.gtag) return;

  window.gtag('event', eventName, eventData);
};

/**
 * Track User Login
 * @param {string} userId - User ID (from backend)
 */
export const trackLogin = (userId) => {
  if (!window.gtag) return;

  window.gtag('event', 'login', {
    user_id: userId,
  });
};

/**
 * Track User Registration
 */
export const trackRegistration = () => {
  if (!window.gtag) return;

  window.gtag('event', 'sign_up', {
    method: 'email',
  });
};

/**
 * Track Movie View
 * @param {Object} movie - Movie object
 */
export const trackMovieView = (movie) => {
  if (!window.gtag) return;

  window.gtag('event', 'movie_view', {
    movie_id: movie.id,
    movie_title: movie.title,
    movie_genre: movie.genres?.map((g) => g.name).join(','),
    movie_rating: movie.vote_average,
  });
};

/**
 * Track Movie Rating
 * @param {number} movieId - Movie ID
 * @param {number} rating - Rating (1-10)
 */
export const trackMovieRating = (movieId, rating) => {
  if (!window.gtag) return;

  window.gtag('event', 'movie_rating', {
    movie_id: movieId,
    rating_value: rating,
  });
};

/**
 * Track Movie Added to Favorites
 * @param {number} movieId - Movie ID
 * @param {string} movieTitle - Movie title
 */
export const trackAddToFavorites = (movieId, movieTitle) => {
  if (!window.gtag) return;

  window.gtag('event', 'add_to_favorites', {
    movie_id: movieId,
    movie_title: movieTitle,
  });
};

/**
 * Track Movie Added to Watch Later
 * @param {number} movieId - Movie ID
 */
export const trackAddToWatchLater = (movieId) => {
  if (!window.gtag) return;

  window.gtag('event', 'add_to_watch_later', {
    movie_id: movieId,
  });
};

/**
 * Track Search
 * @param {string} query - Search query
 * @param {number} results - Number of results
 */
export const trackSearch = (query, results) => {
  if (!window.gtag) return;

  window.gtag('event', 'search', {
    search_term: query,
    results_count: results,
  });
};

/**
 * Track Comment Posted
 * @param {number} movieId - Movie ID
 */
export const trackCommentPosted = (movieId) => {
  if (!window.gtag) return;

  window.gtag('event', 'comment_posted', {
    movie_id: movieId,
  });
};

/**
 * Track Payment Initiated
 * @param {string} plan - Subscription plan
 * @param {number} value - Amount in currency
 */
export const trackPaymentInitiated = (plan, value) => {
  if (!window.gtag) return;

  window.gtag('event', 'begin_checkout', {
    subscription_plan: plan,
    value: value,
    currency: 'VND',
  });
};

/**
 * Track Payment Completed (Conversion)
 * @param {Object} paymentData - Payment data
 */
export const trackPaymentComplete = (paymentData) => {
  if (!window.gtag) return;

  window.gtag('event', 'purchase', {
    transaction_id: paymentData.transactionId,
    subscription_plan: paymentData.plan,
    value: paymentData.amount,
    currency: 'VND',
    tax: paymentData.tax || 0,
    shipping: paymentData.shipping || 0,
  });
};

/**
 * Track Video Play
 * @param {number} movieId - Movie ID
 * @param {string} movieTitle - Movie title
 */
export const trackVideoPlay = (movieId, movieTitle) => {
  if (!window.gtag) return;

  window.gtag('event', 'video_play', {
    movie_id: movieId,
    movie_title: movieTitle,
  });
};

/**
 * Track Video Pause
 * @param {number} movieId - Movie ID
 * @param {number} currentTime - Current playback time
 */
export const trackVideoPause = (movieId, currentTime) => {
  if (!window.gtag) return;

  window.gtag('event', 'video_pause', {
    movie_id: movieId,
    watch_time: currentTime,
  });
};

/**
 * Track Video Complete
 * @param {number} movieId - Movie ID
 * @param {number} duration - Video duration
 */
export const trackVideoComplete = (movieId, duration) => {
  if (!window.gtag) return;

  window.gtag('event', 'video_complete', {
    movie_id: movieId,
    watch_duration: duration,
  });
};

/**
 * Set User ID for cross-device tracking
 * @param {string} userId - User ID from backend
 */
export const setUserId = (userId) => {
  if (!window.gtag) return;

  window.gtag('config', GA_ID, {
    user_id: userId,
  });
};

/**
 * Set User Properties
 * @param {Object} properties - User properties
 */
export const setUserProperties = (properties) => {
  if (!window.gtag) return;

  window.gtag('set', 'user_properties', properties);
};

/**
 * Track Exception (Errors)
 * @param {string} description - Error description
 * @param {boolean} fatal - Is fatal error?
 */
export const trackException = (description, fatal = false) => {
  if (!window.gtag) return;

  window.gtag('event', 'exception', {
    description: description,
    fatal: fatal,
  });
};

/**
 * GA4 Event Names Reference
 * 
 * Standard Events:
 * - login: User logged in
 * - sign_up: User registered
 * - page_view: Page viewed
 * - search: User searched
 * - purchase: Payment completed
 * - begin_checkout: Checkout started
 * - add_to_cart: Item added to cart
 * 
 * Custom Events:
 * - movie_view: Movie page viewed
 * - movie_rating: Movie rated
 * - add_to_favorites: Added to favorites
 * - add_to_watch_later: Added to watch later
 * - comment_posted: Comment posted
 * - video_play: Video started
 * - video_pause: Video paused
 * - video_complete: Video watched completely
 * - exception: Error occurred
 */

export default {
  initGA,
  trackPageView,
  trackEvent,
  trackLogin,
  trackRegistration,
  trackMovieView,
  trackMovieRating,
  trackAddToFavorites,
  trackAddToWatchLater,
  trackSearch,
  trackCommentPosted,
  trackPaymentInitiated,
  trackPaymentComplete,
  trackVideoPlay,
  trackVideoPause,
  trackVideoComplete,
  setUserId,
  setUserProperties,
  trackException,
};
