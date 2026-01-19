import { Star, Clock, Calendar, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDuration, getYear, getRatingColor } from '../../../utils/helpers';
import { formatDate } from '../../../utils/formatDate';

const MovieInfo = ({ movie }) => {
  const rawRating = movie.vote_average ?? movie.voteAverage;
  const numericRating = typeof rawRating === 'string' ? parseFloat(rawRating) : rawRating;
  const rating = Number.isFinite(numericRating) ? numericRating.toFixed(1) : 'N/A';
  const voteCount = movie.vote_count ? movie.vote_count.toLocaleString() : '0';
  const releaseDate = movie.release_date ? formatDate(movie.release_date, 'dd/MM/yyyy') : 'N/A';
  const year = getYear(movie.release_date);
  const runtime = formatDuration(movie.runtime);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
          {movie.title}
        </h1>
        {movie.original_title && movie.original_title !== movie.title && (
          <p className="text-lg text-gray-netflix-light italic">
            {movie.original_title}
          </p>
        )}
      </div>

      {/* Meta Info */}
      <div className="flex flex-wrap items-center gap-4 text-sm">
        {/* Rating */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-dark-lighter px-3 py-1.5 rounded-full">
            <Star className={`w-4 h-4 fill-current ${getRatingColor(movie.vote_average)}`} />
            <span className="font-semibold text-white">{rating}</span>
          </div>
          <span className="text-gray-netflix">({voteCount} đánh giá)</span>
        </div>

        {/* Year */}
        <div className="flex items-center gap-2 text-gray-netflix-light">
          <Calendar className="w-4 h-4" />
          <span>{year}</span>
        </div>

        {/* Runtime */}
        {movie.runtime && (
          <div className="flex items-center gap-2 text-gray-netflix-light">
            <Clock className="w-4 h-4" />
            <span>{runtime}</span>
          </div>
        )}

        {/* Language */}
        {movie.original_language && (
          <div className="flex items-center gap-2 text-gray-netflix-light">
            <Globe className="w-4 h-4" />
            <span className="uppercase">{movie.original_language}</span>
          </div>
        )}
      </div>

      {/* Genres */}
      {movie.genres && movie.genres.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {movie.genres.map((genre) => (
            <Link
              key={genre.id}
              to={`/movies/genre/${genre.id}`}
              className="px-3 py-1.5 bg-dark-lighter text-white text-sm rounded-full hover:bg-primary transition-colors"
            >
              {genre.name}
            </Link>
          ))}
        </div>
      )}

      {/* Tagline */}
      {movie.tagline && (
        <p className="text-lg text-primary italic">"{movie.tagline}"</p>
      )}

      {/* Overview */}
      {movie.overview && (
        <div>
          <h3 className="text-xl font-semibold text-white mb-2">Tóm tắt</h3>
          <p className="text-gray-netflix-light leading-relaxed">
            {movie.overview}
          </p>
        </div>
      )}

      {/* Additional Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        {/* Release Date */}
        <div>
          <span className="text-gray-netflix">Ngày phát hành: </span>
          <span className="text-white font-medium">{releaseDate}</span>
        </div>

        {/* Status */}
        {movie.status && (
          <div>
            <span className="text-gray-netflix">Trạng thái: </span>
            <span className="text-white font-medium">{movie.status}</span>
          </div>
        )}

        {/* Budget */}
        {movie.budget && movie.budget > 0 && (
          <div>
            <span className="text-gray-netflix">Ngân sách: </span>
            <span className="text-white font-medium">
              ${movie.budget.toLocaleString()}
            </span>
          </div>
        )}

        {/* Revenue */}
        {movie.revenue && movie.revenue > 0 && (
          <div>
            <span className="text-gray-netflix">Doanh thu: </span>
            <span className="text-white font-medium">
              ${movie.revenue.toLocaleString()}
            </span>
          </div>
        )}

        {/* Production Companies */}
        {movie.production_companies && movie.production_companies.length > 0 && (
          <div className="md:col-span-2">
            <span className="text-gray-netflix">Nhà sản xuất: </span>
            <span className="text-white font-medium">
              {movie.production_companies.map((c) => c.name).join(', ')}
            </span>
          </div>
        )}
      </div>

      {/* Cast Preview */}
      {movie.credits?.cast && movie.credits.cast.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold text-white mb-3">Diễn viên</h3>
          <div className="flex flex-wrap gap-2">
            {movie.credits.cast.slice(0, 10).map((actor) => (
              <Link
                key={actor.id}
                to={`/person/${actor.id}`}
                className="px-3 py-1.5 bg-dark-lighter text-gray-netflix-light text-sm rounded-full hover:bg-primary hover:text-white transition-colors"
              >
                {actor.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Director */}
      {movie.credits?.crew && (
        (() => {
          const directors = movie.credits.crew.filter(
            (person) => person.job === 'Director'
          );
          return directors.length > 0 ? (
            <div>
              <span className="text-gray-netflix">Đạo diễn: </span>
              {directors.map((director, index) => (
                <span key={director.id}>
                  <Link
                    to={`/person/${director.id}`}
                    className="text-white font-medium hover:text-primary transition-colors underline"
                  >
                    {director.name}
                  </Link>
                  {index < directors.length - 1 && ', '}
                </span>
              ))}
            </div>
          ) : null;
        })()
      )}
    </div>
  );
};

export default MovieInfo;