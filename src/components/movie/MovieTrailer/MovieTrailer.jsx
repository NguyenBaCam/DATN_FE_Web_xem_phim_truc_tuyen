import { useState } from 'react';
import { X, Play } from 'lucide-react';
import Modal from '../../common/Modal/Modal';

const MovieTrailer = ({ videos = [] }) => {
  const [selectedVideo, setSelectedVideo] = useState(null);

  // Lọc video loại Trailer và Teaser từ danh sách
  const trailers = videos.filter(
    (video) =>
      video.site === 'YouTube' &&
      (video.type === 'Trailer' || video.type === 'Teaser')
  );

  if (trailers.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-white">Trailer & Video</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {trailers.slice(0, 4).map((video) => (
          <div
            key={video.id}
            className="relative aspect-video bg-dark-lighter rounded-lg overflow-hidden cursor-pointer group"
            onClick={() => setSelectedVideo(video)}
          >
            {/* Ảnh thu nhỏ */}
            <img
              src={`https://img.youtube.com/vi/${video.key}/hqdefault.jpg`}
              alt={video.name}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            />

            {/* Lớp phủ khi hover */}
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="bg-primary rounded-full p-4">
                <Play className="w-8 h-8 text-white fill-current" />
              </div>
            </div>

            {/* Tên video */}
            <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 to-transparent">
              <p className="text-white text-sm font-medium line-clamp-2">
                {video.name}
              </p>
              <p className="text-gray-netflix-light text-xs mt-1">
                {video.type}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Modal phát video */}
      {selectedVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
          {/* Nền mờ */}
          <div 
            className="absolute inset-0 bg-black/90 backdrop-blur-sm"
            onClick={() => setSelectedVideo(null)}
          />
          
          {/* Nội dung modal */}
          <div className="relative w-full max-w-5xl aspect-video bg-black rounded-lg overflow-hidden shadow-2xl">
            {/* Nút đóng */}
            <button
              onClick={() => setSelectedVideo(null)}
              className="absolute top-4 right-4 z-20 bg-black/70 hover:bg-black text-white rounded-full p-3 transition-all duration-200 hover:scale-110"
              aria-label="Đóng"
            >
              <X className="w-6 h-6" />
            </button>
            
            {/* Tiêu đề video */}
            <div className="absolute top-4 left-4 z-20 bg-black/70 backdrop-blur-sm px-4 py-2 rounded-lg">
              <p className="text-white font-semibold">{selectedVideo.name}</p>
              <p className="text-gray-netflix-light text-sm">{selectedVideo.type}</p>
            </div>

            {/* Iframe YouTube */}
            <iframe
              src={`https://www.youtube.com/embed/${selectedVideo.key}?autoplay=1&rel=0`}
              title={selectedVideo.name}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              className="w-full h-full border-0"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default MovieTrailer;