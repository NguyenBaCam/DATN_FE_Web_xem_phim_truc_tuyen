import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, AlertCircle, X } from 'lucide-react';
import Loading from '../../components/common/Loading/Loading';
import MovieInfo from '../../components/movie/MovieInfo/MovieInfo';
import MovieSlider from '../../components/movie/MovieSlider/MovieSlider';
import {
  fetchMovieStreamingData,
  addToWatchHistory,
} from '../../store/thunks/movieThunks';
import {
  selectStreamingData,
  selectFavorites,
  selectWatchLater,
} from '../../store/slices/movieSlice';
import { useAuth } from '../../hooks/useAuth';
import { getTMDBImageURL } from '../../config';

const MovieWatchPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const dispatch = useDispatch();
  const { hasSubscription, isAuthenticated } = useAuth();
  
  const { data: streamingData, loading, error } = useSelector(selectStreamingData);
  const favorites = useSelector(selectFavorites);
  const watchLater = useSelector(selectWatchLater);

  const [selectedEpisode, setSelectedEpisode] = useState(0);
  const [selectedServer, setSelectedServer] = useState(0);
  
  // Trạng thái quảng cáo
  const [isAdPlaying, setIsAdPlaying] = useState(false);
  const [adVideo, setAdVideo] = useState(null);
  const [adTimeLeft, setAdTimeLeft] = useState(0);
  const [skipAdAvailable, setSkipAdAvailable] = useState(false);
  const adVideoRef = useRef(null);
  const adTimerRef = useRef(null);

  // Xác định loại user: guest (không đăng nhập), free (đã đăng nhập nhưng không có subscription), premium (có subscription)
  const userType = !isAuthenticated ? 'guest' : (!hasSubscription ? 'free' : 'premium');

  // Lấy video quảng cáo từ trailer TMDB
  const getAdVideoFromTMDB = useCallback(async (tmdbMovie) => {
    try {
      if (!tmdbMovie?.videos?.results) {
        return null;
      }

      // Tìm YouTube trailer
      const trailer = tmdbMovie.videos.results.find(
        (v) => v.type === 'Trailer' && v.site === 'YouTube'
      );

      if (trailer) {
        const trailerUrl = `https://www.youtube.com/embed/${trailer.key}?autoplay=1&mute=1`;
        setAdVideo(trailerUrl);
        return trailerUrl;
      }

      return null;
    } catch (error) {
      if (import.meta.env.DEV) console.error('Lỗi lấy video quảng cáo:', error);
      return null;
    }
  }, []);

  // Bỏ qua hoặc kết thúc quảng cáo
  const skipAd = useCallback(() => {
    if (adTimerRef.current) clearInterval(adTimerRef.current);
    setIsAdPlaying(false);
    setAdVideo(null);
    setAdTimeLeft(0);
  }, []);

  // Xử lý kết thúc quảng cáo
  const handleAdEnded = useCallback(() => {
    skipAd();
  }, [skipAd]);



  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const typeHint = params.get('type') || undefined;
    const sourceHint = params.get('source') || undefined;
    const tmdbIdParam = params.get('tmdbId') || undefined;
    const dbIdParam = params.get('dbId') || undefined;

    const streamingOptions = {
      source: sourceHint || undefined,
      dbId: sourceHint === 'db' ? (dbIdParam || id) : undefined,
      tmdbId: tmdbIdParam || undefined,
    };

    dispatch(fetchMovieStreamingData(id, typeHint, streamingOptions));
  }, [dispatch, id, location.search]);

  // Chọn trước server/episode qua query params
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const server = parseInt(params.get('server'));
    const ep = parseInt(params.get('ep'));
    const timer = setTimeout(() => {
      if (!isNaN(server)) setSelectedServer(server);
      if (!isNaN(ep)) setSelectedEpisode(ep);
    }, 0);
    return () => clearTimeout(timer);
  }, [location.search]);

  // Khởi tạo quảng cáo cho người dùng KHÔNG có Premium
  // Guest (chưa đăng nhập): BẮT BUỘC xem quảng cáo 15s, KHÔNG thể skip
  // Free User (đã đăng nhập): xem quảng cáo 15s, có thể skip sau 10s
  // Premium User: KHÔNG có quảng cáo
  useEffect(() => {
    const initAd = async () => {
      if (streamingData?.tmdbData && userType !== 'premium') {
        await getAdVideoFromTMDB(streamingData.tmdbData);
        setIsAdPlaying(true);
        setAdTimeLeft(15); // quảng cáo 15 giây
        setSkipAdAvailable(false); // Reset skip availability
      } else if (userType === 'premium') {
        setIsAdPlaying(false);
      }
    };
    initAd();
  }, [streamingData?.tmdbData, userType, getAdVideoFromTMDB]);

  // Bộ đếm thời gian quảng cáo
  // Guest users: KHÔNG cho phép skip (skipAdAvailable luôn = false)
  // Free users: Cho phép skip sau 10 giây (còn 5s)
  // Premium users: KHÔNG có quảng cáo
  useEffect(() => {
    if (!isAdPlaying || adTimeLeft <= 0) return;

    adTimerRef.current = setInterval(() => {
      setAdTimeLeft((prev) => {
        const newTime = prev - 1;
        if (newTime <= 0) {
          clearInterval(adTimerRef.current);
          skipAd();
        } else if (newTime <= 5 && userType === 'free') {
          // Chỉ Free users mới được skip trong 5s cuối
          // Guest users KHÔNG được skip
          setSkipAdAvailable(true);
        }
        return Math.max(0, newTime);
      });
    }, 1000);

    return () => {
      if (adTimerRef.current) clearInterval(adTimerRef.current);
    };
  }, [isAdPlaying, adTimeLeft, userType, skipAd]);

  useEffect(() => {
    if (streamingData?.tmdbData && isAuthenticated) {
      // Chỉ thêm vào lịch sử xem nếu user đã đăng nhập
      dispatch(addToWatchHistory(streamingData.tmdbData));
    }
  }, [streamingData, isAuthenticated, dispatch]);

  // Giới hạn chỉ số tập khi server thay đổi để tránh truy cập ngoài phạm vi
  useEffect(() => {
    const serversData = streamingData?.episodes || [];
    const currentServer = serversData[selectedServer] || serversData[0] || null;
    const episodeOptions = currentServer?.server_data || [];

    // Chỉ đặt lại nếu tập hiện tại vượt quá các tập có sẵn
    if (selectedEpisode >= episodeOptions.length && episodeOptions.length > 0 && selectedEpisode !== 0) {
      // Sử dụng callback để tránh render tầng
      const timer = setTimeout(() => {
        setSelectedEpisode(0);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [streamingData?.episodes, selectedServer, selectedEpisode]);



  if (loading) {
    return <Loading fullScreen text="Đang tải phim..." />;
  }

  if (error || !streamingData) {
    const isPhimApiError = error?.includes('PhimAPI') || streamingData?.ophimError;
    
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">
            {isPhimApiError ? 'Không thể tải nguồn video' : 'Không thể tải phim'}
          </h2>
          <p className="text-gray-netflix mb-4">
            {error || streamingData?.ophimError || 'Đã có lỗi xảy ra khi tải phim'}
          </p>
          {isPhimApiError && (
            <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-lg p-4 mb-6 text-left">
              <p className="text-yellow-500 font-semibold mb-2">💡 Thông tin:</p>
              <ul className="text-yellow-500/80 text-sm space-y-1">
                <li>• Server video (PhimAPI) đang gặp vấn đề</li>
                <li>• Vui lòng thử lại sau vài phút</li>
                <li>• Nếu lỗi vẫn tiếp tục, liên hệ quản trị</li>
              </ul>
            </div>
          )}
          <Link to={`/movie/${id}${location.search || ''}`} className="inline-block">
            <button className="inline-flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/80 text-white rounded-lg font-semibold transition-colors">
              <ArrowLeft className="w-5 h-5" />
              Quay lại trang chi tiết
            </button>
          </Link>
        </div>
      </div>
    );
  }

  const { tmdbData, streamData, hasStream } = streamingData;

  // Chuẩn hóa servers/episodes từ cấu trúc PhimAPI
  const serversData = streamData?.episodes || [];
  const serverOptions = serversData.map((server, idx) => server?.server_name || server?.serverName || `Server ${idx + 1}`);
  const currentServer = serversData[selectedServer] || serversData[0] || null;
  const episodeOptions = currentServer?.server_data || [];
  const currentEpisode = episodeOptions[selectedEpisode] || null;

  // Sử dụng liên kết nhúng trước tiên (cho trình phát iframe)
  const embedLink = currentEpisode?.link_embed;
  
  // Kiểm tra xem liên kết có sẵn không
  const hasValidStream = !!embedLink;
  
  // Kiểm tra xem liên kết stream không được tìm thấy
  const showStreamError = hasStream && !embedLink;

  const posterUrl = getTMDBImageURL(tmdbData.poster_path, 'large', 'poster');

  return (
    <div className="min-h-screen bg-dark">
      <div className="container mx-auto px-4 py-6">
        {/* Nút quay lại */}
        <Link
          to={`/movie/${id}${location.search || ''}`}
          className="inline-flex items-center gap-2 text-gray-netflix-light hover:text-white transition-colors mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Quay lại</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Video Player Section */}
          <div className="lg:col-span-2 space-y-4">
            {/* Ad Player */}
            {isAdPlaying && adVideo ? (
              <div className="relative bg-black rounded-lg overflow-hidden shadow-2xl" style={{ aspectRatio: '16/9' }}>
                {/* YouTube iframe for ad */}
                <iframe
                  ref={adVideoRef}
                  src={adVideo}
                  title="Quảng cáo"
                  className="w-full h-full"
                  allowFullScreen
                  onEnded={handleAdEnded}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                />

                {/* Ad Overlay */}
                <div className="absolute inset-0 bg-black/40 pointer-events-none" />

                {/* Ad Info */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-20">
                  <div className="bg-black/80 px-4 py-2 rounded-lg">
                    <p className="text-white text-sm font-medium">
                      📺 Quảng cáo - {adTimeLeft}s
                      {userType === 'guest' && <span className="ml-2 text-yellow-400">(Bắt buộc)</span>}
                      {userType === 'free' && adTimeLeft > 5 && <span className="ml-2 text-gray-400">(Có thể bỏ qua sau {adTimeLeft - 5}s)</span>}
                    </p>
                  </div>

                  {/* Upgrade button - hiển thị cho cả guest và free users */}
                  {userType !== 'premium' && (
                    <Link to={userType === 'guest' ? '/login?redirect=/pricing' : '/pricing'}>
                      <button className="bg-yellow-500 hover:bg-yellow-600 text-black px-4 py-2 rounded-lg font-semibold text-sm transition-colors">
                        💎 {userType === 'guest' ? 'Đăng nhập để nâng cấp' : 'Nâng cấp VIP'}
                      </button>
                    </Link>
                  )}
                </div>

                {/* Skip button - CHỈ hiển thị cho Free users trong 5s cuối */}
                {skipAdAvailable && userType === 'free' && (
                  <div className="absolute bottom-4 right-4 z-20">
                    <button
                      onClick={skipAd}
                      className="bg-white hover:bg-gray-200 text-black px-4 py-2 rounded-lg font-semibold text-sm transition-colors flex items-center gap-2"
                    >
                      <X className="w-4 h-4" />
                      Bỏ qua
                    </button>
                  </div>
                )}
                
                {/* Message for guest users - không thể skip */}
                {userType === 'guest' && adTimeLeft > 0 && (
                  <div className="absolute bottom-4 left-4 right-4 z-20">
                    <div className="bg-black/80 px-4 py-2 rounded-lg text-center">
                      <p className="text-yellow-400 text-sm">
                        ⚠️ Quảng cáo bắt buộc cho người dùng chưa đăng nhập
                      </p>
                      <p className="text-gray-400 text-xs mt-1">
                        Đăng nhập để có trải nghiệm tốt hơn
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : hasStream && embedLink && hasValidStream ? (
              <div className="relative bg-black rounded-lg overflow-hidden shadow-2xl" style={{ aspectRatio: '16/9' }} key={selectedEpisode + selectedServer}>
                {/* Embed Player (iframe) */}
                <iframe
                  src={embedLink}
                  title={tmdbData.title}
                  className="w-full h-full"
                  allowFullScreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  frameBorder="0"
                />
              </div>
            ) : showStreamError ? (
              <div className="bg-black rounded-lg overflow-hidden shadow-2xl" style={{ aspectRatio: '16/9' }} >
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center space-y-4 p-8">
                    <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto" />
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-2">
                        Link xem không khả dụng
                      </h3>
                      <p className="text-gray-netflix mb-4">
                        Phim này hiện chưa có link để phát. Vui lòng thử server khác hoặc quay lại sau.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-black rounded-lg overflow-hidden shadow-2xl" style={{ aspectRatio: '16/9' }} >
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center space-y-4">
                    <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto" />
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-2">
                        Phim chưa có link xem
                      </h3>
                      <p className="text-gray-netflix">
                        Chúng tôi đang cập nhật. Vui lòng quay lại sau.
                      </p>
                    </div>
                    {/* Show poster as fallback */}
                    <img
                      src={posterUrl}
                      alt={tmdbData.title || tmdbData.name}
                      className="w-48 mx-auto rounded-lg mt-4"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Movie Title and Info */}
            <div className="bg-dark-lighter rounded-lg p-6">
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-4">
                {tmdbData.title || tmdbData.name}
              </h1>
              <MovieInfo movie={tmdbData} />
            </div>

            {/* Server Selection */}
            {hasStream && serverOptions.length > 1 && (
              <div className="bg-dark-lighter rounded-lg p-4">
                <h3 className="text-lg font-semibold text-white mb-3">
                  Chọn server
                </h3>
                <div className="flex flex-wrap gap-2">
                  {serverOptions.map((serverName, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedServer(index)}
                      className={`px-4 py-2 rounded-md font-medium transition-colors ${
                        selectedServer === index
                          ? 'bg-primary text-white'
                          : 'bg-dark text-gray-netflix-light hover:bg-dark/80 hover:text-white'
                      }`}
                    >
                      {serverName}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Episode Selection (for series) */}
            {hasStream && episodeOptions.length > 1 && (
              <div className="bg-dark-lighter rounded-lg p-4">
                <h3 className="text-lg font-semibold text-white mb-3">
                  Danh sách tập ({episodeOptions.length} tập)
                </h3>
                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 max-h-64 overflow-y-auto">
                  {episodeOptions.map((episode, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedEpisode(index)}
                      className={`px-3 py-2 rounded-md font-medium transition-all ${
                        selectedEpisode === index
                          ? 'bg-primary text-white scale-105'
                          : 'bg-dark text-gray-netflix-light hover:bg-dark/80 hover:text-white'
                      }`}
                    >
                      {episode.name || `Tập ${index + 1}`}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Quality Info */}

            {/* Movie Poster */}
            <div className="bg-dark-lighter rounded-lg p-4 border border-dark/50 overflow-hidden">
              <img
                src={posterUrl}
                alt={tmdbData.title}
                className="w-full rounded-lg hover:scale-105 transition-transform duration-300"
              />
              <div className="mt-4 text-center text-xs text-gray-netflix">
                <p>⭐ 8.4/10 · 2 giờ 28 phút</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        {tmdbData.recommendations?.results && tmdbData.recommendations.results.length > 0 && (
          <div className="mt-8">
            <MovieSlider
              title="Phim đề xuất"
              movies={tmdbData.recommendations.results}
              favorites={favorites.data}
              watchLater={watchLater.data}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieWatchPage;