import { useEffect, useRef, useState } from 'react';
import { Volume2, Maximize, Settings, Play, Pause, ChevronDown } from 'lucide-react';
import Hls from 'hls.js';

/**
 * Component trình phát video tuỳ chỉnh hỗ trợ HLS
 * Hỗ trợ đổi chất lượng và các điều khiển cơ bản
 * Bộ chọn chất lượng tích hợp ngay trong thanh điều khiển
 */
const VideoPlayer = ({ 
  src, 
  onProgressChange,
  initialTime = 0,
  availableQualities = ['360p', '480p', '720p'],
  hasSubscription = false,
  onQualityChange, // Callback khi chất lượng thay đổi
  className = ''
}) => {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const controlsTimeoutRef = useRef(null);
  const hlsRef = useRef(null);
  const qualityTimeoutRef = useRef(null);

  // Áp dụng giới hạn chất lượng dựa trên gói đăng ký của người dùng
  const filteredQualities = hasSubscription 
    ? availableQualities 
    : availableQualities.filter(q => q === '480p');
  
  const [selectedQuality, setSelectedQuality] = useState(filteredQualities[0] || '480p');

  // Định dạng hiển thị thời gian (mm:ss)
  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Chuyển trạng thái Phát/Tạm dừng
  const togglePlay = () => {
    if (!videoRef.current) return;
    
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  // Bật/Tắt tiếng
  const toggleMute = () => {
    if (!videoRef.current) return;
    
    if (isMuted) {
      videoRef.current.volume = volume;
      setIsMuted(false);
    } else {
      videoRef.current.volume = 0;
      setIsMuted(true);
    }
  };

  // Thay đổi âm lượng
  const handleVolumeChange = (e) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    if (videoRef.current) {
      videoRef.current.volume = vol;
      if (vol === 0) {
        setIsMuted(true);
      } else {
        setIsMuted(false);
      }
    }
  };

  // Cập nhật tiến độ phát
  const handleProgress = () => {
    if (!videoRef.current) return;
    const currentTime = videoRef.current.currentTime;
    const total = videoRef.current.duration || duration;
    setProgress(currentTime);
    if (onProgressChange) {
      onProgressChange(currentTime, total || 0);
    }
  };

  // Tua đến vị trí mới
  const handleSeek = (e) => {
    const newTime = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
      setProgress(newTime);
    }
  };

  // Bật/Tắt chế độ toàn màn hình
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    
    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      } else if (containerRef.current.webkitRequestFullscreen) {
        containerRef.current.webkitRequestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  // Hiển thị/ẩn điều khiển, tự động ẩn khi không tương tác
  const handleMouseMove = () => {
    setShowControls(true);
    
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
  };

  // Tải metadata của video
  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      const total = videoRef.current.duration;
      setDuration(total);
      if (initialTime > 0 && !Number.isNaN(initialTime)) {
        videoRef.current.currentTime = Math.min(initialTime, total || initialTime);
        setProgress(initialTime);
      }
    }
  };

  // Xử lý đổi chất lượng - quản lý nội bộ
  const handleQualityChange = (quality) => {
    setSelectedQuality(quality);
    setShowQualityMenu(false);
    // Thông báo về component cha nếu có
    if (onQualityChange) {
      onQualityChange(quality);
    }
    console.log(`📊 Đã chuyển chất lượng sang: ${quality}`);
  };

  // Dọn dẹp khi unmount
  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      if (qualityTimeoutRef.current) {
        clearTimeout(qualityTimeoutRef.current);
      }
      if (hlsRef.current) {
        try {
          hlsRef.current.destroy();
        } catch (e) {
          // Bỏ qua lỗi
        }
        hlsRef.current = null;
      }
    };
  }, []);

  // Xử lý thay đổi nguồn video và thiết lập HLS
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !src) return;

    // Dọn phiên HLS trước đó nếu có
    if (hlsRef.current) {
      try {
        hlsRef.current.destroy();
      } catch (e) {
        // Bỏ qua lỗi
      }
      hlsRef.current = null;
    }

    const isHls = typeof src === 'string' && src.includes('.m3u8');

    if (isHls) {
      // Safari hỗ trợ HLS tự nhiên
      if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
        console.log('🎬 Sử dụng hỗ trợ HLS gốc');
        videoEl.src = src;
      } else if (Hls.isSupported()) {
        console.log('🎬 Khởi tạo hls.js cho:', src);
        const hls = new Hls({
          enableWorker: true,
          debug: false,
        });
        
        hls.on(Hls.Events.ERROR, (event, data) => {
          if (data.fatal) {
            console.error('🎬 Lỗi nghiêm trọng HLS:', data.type, data.details);
            switch (data.type) {
              case Hls.ErrorTypes.NETWORK_ERROR:
                console.log('🎬 Đang cố gắng khôi phục từ lỗi mạng');
                hls.startLoad();
                break;
              case Hls.ErrorTypes.MEDIA_ERROR:
                console.log('🎬 Đang cố gắng khôi phục từ lỗi media');
                hls.recoverMediaError();
                break;
              default:
                console.error('🎬 Không thể khôi phục, đang hủy instance HLS');
                hls.destroy();
                break;
            }
          }
        });

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          console.log('🎬 Tải HLS manifest thành công');
        });

        hls.loadSource(src);
        hls.attachMedia(videoEl);
        hlsRef.current = hls;
      } else {
        console.warn('🎬 HLS không được hỗ trợ trên trình duyệt này');
        videoEl.src = src;
      }
    } else {
      // Nguồn không phải HLS
      videoEl.src = src;
    }

    // Tua tới thời gian ban đầu sau khi metadata sẵn sàng
    const onLoaded = () => {
      const total = videoEl.duration;
      setDuration(total || 0);
      if (initialTime > 0 && !Number.isNaN(initialTime)) {
        try {
          videoEl.currentTime = Math.min(initialTime, total || initialTime);
          setProgress(initialTime);
        } catch (e) {
          // Bỏ qua lỗi
        }
      }
    };
    videoEl.addEventListener('loadedmetadata', onLoaded);

    return () => {
      videoEl.removeEventListener('loadedmetadata', onLoaded);
    };
  }, [src, initialTime]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full bg-black rounded-lg overflow-hidden group ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      {/* Phần tử Video */}
      <video
        ref={videoRef}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={handleProgress}
        onLoadedMetadata={handleLoadedMetadata}
        className="w-full h-full"
        poster="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect fill='%23000' width='100' height='100'/%3E%3C/svg%3E"
      />

      {/* Lớp phủ nút Phát */}
      {!isPlaying && (
        <button
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/40 hover:bg-black/60 transition-colors z-20"
        >
          <div className="p-6 bg-primary rounded-full hover:bg-primary/80 transition-colors">
            <Play className="w-12 h-12 text-white fill-white" />
          </div>
        </button>
      )}

      {/* Hiển thị chất lượng đang chọn */}
      <div className="absolute top-4 right-4 bg-black/70 px-3 py-1.5 rounded text-xs font-bold text-white z-30">
        {selectedQuality}
      </div>

      {/* Điều khiển */}
      <div
        className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/50 to-transparent pt-8 pb-4 px-4 transition-opacity z-20 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Thanh tiến độ */}
        <div className="mb-4 flex items-center gap-2">
          <input
            type="range"
            min="0"
            max={duration || 0}
            value={progress}
            onChange={handleSeek}
            className="flex-1 h-1 bg-gray-600 rounded-full appearance-none cursor-pointer accent-primary hover:h-1.5 transition-all"
          />
          <span className="text-xs text-gray-300 min-w-fit">
            {formatTime(progress)} / {formatTime(duration)}
          </span>
        </div>

        {/* Thanh điều khiển */}
        <div className="flex items-center justify-between gap-2">
          {/* Nhóm điều khiển bên trái */}
          <div className="flex items-center gap-2">
            {/* Nút Phát/Tạm dừng */}
            <button
              onClick={togglePlay}
              className="p-2 hover:bg-white/20 rounded transition-colors"
              title={isPlaying ? 'Tạm dừng' : 'Phát'}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 text-white" />
              ) : (
                <Play className="w-5 h-5 text-white fill-white" />
              )}
            </button>

            {/* Điều khiển âm lượng */}
            <div className="flex items-center gap-2 group/volume">
              <button
                onClick={toggleMute}
                className="p-2 hover:bg-white/20 rounded transition-colors"
                title={isMuted ? 'Bật tiếng' : 'Tắt tiếng'}
              >
                <Volume2 className={`w-5 h-5 ${isMuted ? 'text-red-500' : 'text-white'}`} />
              </button>

              {/* Thanh trượt âm lượng */}
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={volume}
                onChange={handleVolumeChange}
                className="hidden group-hover/volume:block w-20 h-1 bg-gray-600 rounded-full appearance-none cursor-pointer accent-primary"
              />
            </div>

            {/* Hiển thị thời gian hiện tại */}
            <div className="text-xs text-gray-300 font-mono">
              {formatTime(progress)}
            </div>
          </div>

          {/* Nhóm điều khiển bên phải */}
          <div className="flex items-center gap-2">
            {/* Bộ chọn chất lượng - tích hợp trong trình phát */}
            {filteredQualities && filteredQualities.length > 1 && (
              <div className="relative group/quality">
                <button 
                  onClick={() => setShowQualityMenu(!showQualityMenu)}
                  className="p-2 hover:bg-white/20 rounded transition-colors flex items-center gap-1"
                  title="Chất lượng"
                >
                  <Settings className="w-5 h-5 text-white" />
                  <span className="text-xs font-semibold text-white">{selectedQuality}</span>
                </button>

                {/* Menu thả xuống chọn chất lượng */}
                {showQualityMenu && (
                  <div 
                    className="absolute bottom-full right-0 mb-2 bg-gray-900/95 rounded-lg overflow-hidden shadow-xl z-50 min-w-max"
                    onMouseLeave={() => {
                      qualityTimeoutRef.current = setTimeout(() => {
                        setShowQualityMenu(false);
                      }, 200);
                    }}
                    onMouseEnter={() => {
                      if (qualityTimeoutRef.current) {
                        clearTimeout(qualityTimeoutRef.current);
                      }
                    }}
                  >
                    {filteredQualities.map((quality) => (
                      <button
                        key={quality}
                        onClick={() => handleQualityChange(quality)}
                        className={`w-full text-left px-4 py-2.5 text-sm font-medium transition-colors flex items-center justify-between ${
                          selectedQuality === quality
                            ? 'bg-primary text-white'
                            : 'text-gray-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span>{quality}</span>
                        {selectedQuality === quality && (
                          <span className="inline-block w-2 h-2 bg-white rounded-full"></span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Nút toàn màn hình */}
            <button
              onClick={toggleFullscreen}
              className="p-2 hover:bg-white/20 rounded transition-colors"
              title="Toàn màn hình"
            >
              <Maximize className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
