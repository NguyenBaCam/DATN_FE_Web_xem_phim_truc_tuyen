import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Play, Plus, Check, Star, Info } from 'lucide-react';
import { getTMDBImageURL } from '../../../config';
import { formatDate } from '../../../utils/formatDate';
import { getRatingColor } from '../../../utils/helpers';

const MovieCard = ({ 
  movie, 
  onAddToFavorites,
  isFavorite = false,
  showActions = true,
  size = 'md'
}) => {
  const navigate = useNavigate();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Normalize movie/TV data (TV uses 'name', movie uses 'title')
  const title = movie.title || movie.name || 'N/A';
  const releaseDate = movie.release_date || movie.first_air_date || movie.releaseDate;
  // Normalize rating to a finite number before formatting
  const rawVoteAverage = movie.vote_average ?? movie.voteAverage;
  const numericVoteAverage = typeof rawVoteAverage === 'string'
    ? parseFloat(rawVoteAverage)
    : rawVoteAverage;
  
  // Determine media type (TV or movie)
  const mediaType = movie.media_type || (movie.name && !movie.title ? 'tv' : 'movie');
  const tmdbId = movie.tmdbId || movie.tmdb_id || null;
  const isDatabaseMovie = movie.source === 'db' || movie.source === 'database' || movie.isDatabaseMovie;
  const movieId = isDatabaseMovie ? movie.id : (tmdbId || movie.id);

  const buildQueryString = (params) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        query.set(key, value);
      }
    });
    const qs = query.toString();
    return qs ? `?${qs}` : '';
  };

  const sharedParams = {
    type: mediaType === 'tv' ? 'tv' : null,
    source: isDatabaseMovie ? 'db' : null,
    tmdbId: isDatabaseMovie && tmdbId ? tmdbId : null,
  };

  const detailUrl = `/movie/${movieId}${buildQueryString(sharedParams)}`;
  const watchUrl = `/watch/${movie.id}${buildQueryString(sharedParams)}`;

  const posterUrl = getTMDBImageURL(movie.poster_path || movie.posterPath, 'medium', 'poster');
  const rating = Number.isFinite(numericVoteAverage) ? numericVoteAverage.toFixed(1) : 'N/A';
  const releaseYear = releaseDate ? formatDate(releaseDate, 'yyyy') : 'N/A';

  const sizes = {
    sm: 'aspect-[2/3]',
    md: 'aspect-[2/3]',
    lg: 'aspect-[2/3]',
  };

  return (
    <div
      className="group/card relative transition-all duration-300 ease-out transform
        group-hover/card-collection:opacity-60 hover:opacity-100
        hover:scale-105 hover:-translate-y-1
        hover:shadow-2xl hover:shadow-primary/40
        hover:ring-2 hover:ring-primary/60 hover:ring-offset-0"
    >
      {/* Movie Poster */}
      <div 
        className="block relative overflow-hidden rounded-lg cursor-pointer"
        onClick={() => navigate(detailUrl)}
      >
        <div className={`${sizes[size]} bg-dark-lighter relative`}>
          {/* Loading placeholder */}
          {!imageLoaded && !imageError && (
            <div className="absolute inset-0 bg-dark-lighter animate-pulse" />
          )}

          {/* Movie Image */}
          {!imageError ? (
            <img
              src={posterUrl}
              alt={title}
              className={`
                w-full h-full object-cover
                transition-all duration-500
                group-hover/card:scale-110
                ${imageLoaded ? 'opacity-100' : 'opacity-0'}
              `}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
              loading="lazy"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-dark-lighter">
              <span className="text-gray-netflix text-sm">Không có ảnh</span>
            </div>
          )}

          {/* Overlay on Hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300">
            {/* Rating Badge */}
            <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/80 px-2 py-1 rounded-full">
              <Star className={`w-3 h-3 fill-current ${getRatingColor(numericVoteAverage || 0)}`} />
              <span className="text-xs font-semibold text-white">{rating}</span>
            </div>

            {/* Action Buttons */}
            {showActions && (
              <div className="absolute bottom-0 left-0 right-0 p-3 flex flex-col gap-2">
                {/* Play Button */}
                <Link
                  to={watchUrl}
                  className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-light text-white px-4 py-2 rounded-md transition-colors font-medium"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span className="text-sm">Xem ngay</span>
                </Link>

                {/* Secondary Actions */}
                <div className="flex items-center gap-2">
                  {/* Add to Favorites */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      onAddToFavorites?.(movie);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 bg-dark-lighter hover:bg-dark text-white px-3 py-2 rounded-md transition-colors"
                    title={isFavorite ? 'Đã yêu thích' : 'Thêm vào yêu thích'}
                  >
                    {isFavorite ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                    <span className="text-xs">Yêu thích</span>
                  </button>

                  {/* Info Button */}
                  <Link
                    to={detailUrl}
                    className="flex items-center justify-center bg-dark-lighter hover:bg-dark text-white p-2 rounded-md transition-colors"
                    title="Chi tiết"
                  >
                    <Info className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Movie Info */}
      <div className="mt-3 space-y-1">
        <Link to={detailUrl}>
          <h3 className="text-white font-medium text-sm line-clamp-2 hover:text-primary transition-colors">
            {title}
          </h3>
        </Link>
        
        <div className="flex items-center justify-between text-xs text-gray-netflix">
          <span>{releaseYear}</span>
          <div className="flex items-center gap-1">
            <Star className="w-3 h-3 fill-current text-yellow-500" />
            <span>{rating}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieCard;