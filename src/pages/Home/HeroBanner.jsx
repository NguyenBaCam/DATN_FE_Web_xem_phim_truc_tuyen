import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, Info, ChevronLeft, ChevronRight } from 'lucide-react';
import { getTMDBImageURL } from '../../config';
import { truncateText } from '../../utils/helpers';
import { Skeleton } from '../../components/common/Loading/Loading';

const HeroBanner = ({ movies = [], loading = false }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const currentMovie = movies[currentIndex];

  // Auto slide
  useEffect(() => {
    if (!isAutoPlaying || movies.length === 0) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % movies.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, movies.length]);

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + movies.length) % movies.length);
    setIsAutoPlaying(false);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % movies.length);
    setIsAutoPlaying(false);
  };

  if (loading) {
    return (
      <div className="relative h-[70vh] md:h-[80vh] bg-dark-lighter">
        <Skeleton height="h-full" />
      </div>
    );
  }

  // If no movies available, show placeholder
  if (movies.length === 0 || !currentMovie) {
    return (
      <div className="relative h-[70vh] md:h-[80vh] bg-gradient-to-b from-dark via-dark-lighter to-dark flex items-center justify-center">
        <div className="text-center text-gray-500">
          <p className="text-xl">Đang tải nội dung...</p>
        </div>
      </div>
    );
  }

  const backdropUrl = getTMDBImageURL(
    currentMovie.backdrop_path,
    'original',
    'backdrop'
  );

  return (
    <div className="relative h-[70vh] md:h-[80vh] overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={backdropUrl}
          alt={currentMovie.title}
          className="w-full h-full object-cover"
        />
        {/* Overlay Gradients */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-dark via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="relative h-full container mx-auto px-4 flex items-center">
        <div className="max-w-2xl space-y-6">
          {/* Title */}
          <h1 className="text-4xl md:text-6xl font-bold text-white animate-fade-in">
            {currentMovie.title}
          </h1>

          {/* Meta Info */}
          <div className="flex items-center gap-4 text-sm text-gray-netflix-light">
            <span className="flex items-center gap-1">
              <span className="text-yellow-500">★</span>
              {currentMovie.vote_average?.toFixed(1)}
            </span>
            <span>•</span>
            <span>
              {currentMovie.release_date
                ? new Date(currentMovie.release_date).getFullYear()
                : 'N/A'}
            </span>
          </div>

          {/* Overview */}
          <p className="text-lg text-gray-netflix-light leading-relaxed animate-slide-up">
            {truncateText(currentMovie.overview, 200)}
          </p>

          {/* Action Buttons */}
          <div className="flex items-center gap-4 animate-slide-up">
            <Link
              to={`/watch/${currentMovie.id}`}
              className="flex items-center gap-2 bg-primary hover:bg-primary-light text-white px-8 py-3 rounded-md font-semibold transition-all transform hover:scale-105"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Xem ngay</span>
            </Link>
            <Link
              to={`/movie/${currentMovie.id}`}
              className="flex items-center gap-2 bg-dark-lighter/80 hover:bg-dark-lighter text-white px-8 py-3 rounded-md font-semibold transition-all backdrop-blur-sm"
            >
              <Info className="w-5 h-5" />
              <span>Chi tiết</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      {movies.length > 1 && (
        <>
          <button
            onClick={handlePrevious}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white p-3 rounded-full backdrop-blur-sm transition-all z-10"
            aria-label="Trước"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white p-3 rounded-full backdrop-blur-sm transition-all z-10"
            aria-label="Tiếp theo"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      {/* Indicators */}
      {movies.length > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {movies.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentIndex(index);
                setIsAutoPlaying(false);
              }}
              className={`h-1 rounded-full transition-all ${
                index === currentIndex
                  ? 'w-8 bg-primary'
                  : 'w-4 bg-gray-netflix hover:bg-white'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default HeroBanner;