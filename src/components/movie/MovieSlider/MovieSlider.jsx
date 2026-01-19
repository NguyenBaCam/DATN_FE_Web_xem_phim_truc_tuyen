import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from '../MovieCard/MovieCard';
import { MovieCardSkeleton } from '../../common/Loading/Loading';

const MovieSlider = ({
  title,
  movies = [],
  loading = false,
  onAddToFavorites,
  onAddToWatchLater,
  favorites = [],
  watchLater = [],
  viewAllLink,
}) => {
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);
  const sliderRef = useRef(null);

  // Check scroll position to show/hide arrows
  const checkScroll = () => {
    if (sliderRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
      setShowLeftArrow(scrollLeft > 0);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    const slider = sliderRef.current;
    if (slider) {
      slider.addEventListener('scroll', checkScroll);
      window.addEventListener('resize', checkScroll);
    }
    return () => {
      if (slider) {
        slider.removeEventListener('scroll', checkScroll);
        window.removeEventListener('resize', checkScroll);
      }
    };
  }, [movies]);

  // Scroll functions
  const scroll = (direction) => {
    if (sliderRef.current) {
      const scrollAmount = sliderRef.current.clientWidth * 0.8;
      const newScrollLeft =
        direction === 'left'
          ? sliderRef.current.scrollLeft - scrollAmount
          : sliderRef.current.scrollLeft + scrollAmount;

      sliderRef.current.scrollTo({
        left: newScrollLeft,
        behavior: 'smooth',
      });
    }
  };

  // Check if movie is in favorites
  const isFavorite = (movieId) => {
    return favorites.some((fav) => fav.id === movieId || fav.tmdbId === movieId);
  };

  // Check if movie is in watch later
  const isInWatchLater = (movieId) => {
    return watchLater.some((movie) => movie.id === movieId || movie.tmdbId === movieId);
  };

  if (loading) {
    return (
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="h-7 w-48 bg-dark-lighter animate-pulse rounded" />
        </div>
        <div className="flex gap-4 overflow-hidden">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex-shrink-0 w-48">
              <MovieCardSkeleton />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!movies || movies.length === 0) {
    return null;
  }

  return (
    <div className="mb-10 group/section">
      {/* Title and View All */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="h-10 w-1 rounded-full bg-gradient-to-b from-primary to-primary-light" />
          <h2 className="text-xl md:text-2xl font-extrabold bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
            {title}
          </h2>
        </div>

        {viewAllLink && (
          <a
            href={viewAllLink}
            className="group/link inline-flex items-center gap-2 text-sm md:text-base font-semibold text-gray-netflix-light hover:text-primary transition-all"
          >
            <span>Xem toàn bộ</span>
            <span className="transition-transform duration-200 group-hover/link:translate-x-1">→</span>
          </a>
        )}
      </div>

      {/* Slider Container */}
      <div className="relative group/card-collection">
        {/* Left Arrow */}
        {showLeftArrow && (
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-14 h-14 bg-gradient-to-r from-dark/90 to-transparent flex items-center justify-center opacity-0 group-hover/section:opacity-100 transition-all duration-200"
            aria-label="Scroll left"
          >
            <div className="bg-white/15 hover:bg-white/25 border border-white/20 rounded-full p-2.5 backdrop-blur-sm shadow-lg">
              <ChevronLeft className="w-6 h-6 text-white" />
            </div>
          </button>
        )}

        {/* Slider */}
        <div
          ref={sliderRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth pb-2"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
          }}
        >
          {movies.map((movie) => (
            <div key={movie.id} className="flex-shrink-0 w-40 sm:w-48 md:w-52">
              <MovieCard
                movie={movie}
                onAddToFavorites={onAddToFavorites}
                onAddToWatchLater={onAddToWatchLater}
                isFavorite={isFavorite(movie.id)}
                isInWatchLater={isInWatchLater(movie.id)}
                size="sm"
              />
            </div>
          ))}
        </div>

        {/* Right Arrow */}
        {showRightArrow && (
          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-14 h-14 bg-gradient-to-l from-dark/90 to-transparent flex items-center justify-center opacity-0 group-hover/section:opacity-100 transition-all duration-200"
            aria-label="Scroll right"
          >
            <div className="bg-white/15 hover:bg-white/25 border border-white/20 rounded-full p-2.5 backdrop-blur-sm shadow-lg">
              <ChevronRight className="w-6 h-6 text-white" />
            </div>
          </button>
        )}
      </div>
    </div>
  );
};

export default MovieSlider;