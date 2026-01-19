import { useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Helmet } from 'react-helmet-async';
import { Play, Plus, Check, Heart, Clock, Share2 } from 'lucide-react';
import { getTMDBImageURL } from '../../config';
import Loading from '../../components/common/Loading/Loading';
import MovieInfo from '../../components/movie/MovieInfo/MovieInfo';
import MovieTrailer from '../../components/movie/MovieTrailer/MovieTrailer';
import MovieSlider from '../../components/movie/MovieSlider/MovieSlider';
import CommentList from '../../components/comment/CommentList/CommentList';
import Rating from '../../components/movie/Rating/Rating';
import Button from '../../components/common/Button/Button';
import {
  fetchMovieDetails,
  fetchMovieStreamingData,
  addToFavorites,
  removeFromFavorites,
  addToWatchLater,
  removeFromWatchLater,
} from '../../store/thunks/movieThunks';
import {
  selectCurrentMovie,
  selectStreamingData,
  selectFavorites,
  selectWatchLater,
} from '../../store/slices/movieSlice';
import { useAuth } from '../../hooks/useAuth';
import { showToast } from '../../store/slices/uiSlice';
import { getMovieMeta, getMovieSchema } from '../../utils/seo';
import useDocumentTitle from '../../hooks/useDocumentTitle';

const MovieDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  
  const { data: movie, loading, error } = useSelector(selectCurrentMovie);
  const favorites = useSelector(selectFavorites);
  const watchLater = useSelector(selectWatchLater);
  const { data: streamingData } = useSelector(selectStreamingData);

  // Must run on every render (before any early returns)
  useDocumentTitle(movie?.title ? movie.title : 'VaPhim');

  const canonicalTmdbId = movie?.tmdbId || movie?.id || parseInt(id, 10);
  const isFavorite = favorites.data.some((m) => m.tmdbId === canonicalTmdbId || m.id === canonicalTmdbId);
  const isInWatchLater = watchLater.data.some((m) => m.tmdbId === canonicalTmdbId || m.id === canonicalTmdbId);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const typeHint = params.get('type') || undefined;
    const sourceHint = params.get('source') || undefined;
    const tmdbIdParam = params.get('tmdbId') || undefined;
    const dbIdParam = params.get('dbId') || undefined;

    const detailOptions = {
      source: sourceHint || undefined,
      dbId: sourceHint === 'db' ? (dbIdParam || id) : undefined,
      tmdbId: tmdbIdParam || undefined,
    };

    dispatch(fetchMovieDetails(id, typeHint, detailOptions));
    dispatch(fetchMovieStreamingData(id, typeHint, detailOptions));
  }, [dispatch, id, location.search]);

  const handleFavoriteToggle = () => {
    if (!isAuthenticated) {
      dispatch(showToast({
        message: 'Vui lòng đăng nhập để sử dụng tính năng này',
        type: 'warning',
      }));
      return;
    }

    if (isFavorite) {
      dispatch(removeFromFavorites(canonicalTmdbId));
    } else {
      dispatch(addToFavorites(movie));
    }
  };

  const handleWatchLaterToggle = () => {
    if (!isAuthenticated) {
      dispatch(showToast({
        message: 'Vui lòng đăng nhập để sử dụng tính năng này',
        type: 'warning',
      }));
      return;
    }

    if (isInWatchLater) {
      dispatch(removeFromWatchLater(canonicalTmdbId));
    } else {
      dispatch(addToWatchLater(movie));
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: movie.title,
          text: movie.overview,
          url: window.location.href,
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      // Fallback: Copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      dispatch(showToast({
        message: 'Link đã được copy vào clipboard',
        type: 'success',
      }));
    }
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  if (error || !movie) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-white mb-4">
          Không tìm thấy phim
        </h2>
        <Link to="/" className="text-primary hover:text-primary-light">
          Quay về trang chủ
        </Link>
      </div>
    );
  }

  const backdropUrl = getTMDBImageURL(movie.backdrop_path, 'original', 'backdrop');
  const posterUrl = getTMDBImageURL(movie.poster_path, 'large', 'poster');

  // SEO meta tags
  const movieMeta = getMovieMeta(movie);
  const movieSchema = getMovieSchema(movie);

  return (
    <div className="min-h-screen">
      <Helmet>
        <title>{movieMeta.title}</title>
        <meta name="description" content={movieMeta.description} />
        <meta name="keywords" content={movieMeta.keywords?.join(', ')} />
        <meta property="og:title" content={movieMeta.title} />
        <meta property="og:description" content={movieMeta.description} />
        <meta property="og:image" content={posterUrl} />
        <meta property="og:type" content="video.movie" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={movieMeta.title} />
        <meta name="twitter:description" content={movieMeta.description} />
        <meta name="twitter:image" content={posterUrl} />
        <link rel="canonical" href={movieMeta.url} />
        <script type="application/ld+json">
          {JSON.stringify(movieSchema)}
        </script>
      </Helmet>
      {/* Hero Section with Backdrop */}
      <div className="relative h-[60vh] md:h-[70vh]">
        <div className="absolute inset-0">
          <img
            src={backdropUrl}
            alt={movie.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-dark via-transparent to-transparent" />
        </div>

        {/* Content */}
        <div className="relative h-full container mx-auto px-4 flex items-end pb-8">
          <div className="flex flex-col md:flex-row gap-6 items-end">
            {/* Poster */}
            <div className="hidden md:block w-48 lg:w-56 flex-shrink-0">
              <img
                src={posterUrl}
                alt={movie.title}
                className="w-full rounded-lg shadow-2xl"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex-1 space-y-4">
              <h1 className="text-4xl md:text-5xl font-bold text-white">
                {movie.title}
              </h1>

              <div className="flex flex-wrap items-center gap-3">
                {/* Watch Now Button */}
                <Link to={`/watch/${movie.id || movie.dbId || movie.MaPhim}${location.search ? location.search : ''}`}>
                  <Button variant="primary" size="lg" leftIcon={<Play className="w-5 h-5" />}>
                    Xem ngay
                  </Button>
                </Link>

                {/* Favorite Button */}
                <Button
                  variant="outline"
                  onClick={handleFavoriteToggle}
                  leftIcon={
                    isFavorite ? (
                      <Heart className="w-5 h-5 fill-current" />
                    ) : (
                      <Heart className="w-5 h-5" />
                    )
                  }
                >
                  {isFavorite ? 'Đã yêu thích' : 'Yêu thích'}
                </Button>

                {/* Watch Later Button */}
                <Button
                  variant="ghost"
                  onClick={handleWatchLaterToggle}
                  leftIcon={
                    isInWatchLater ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <Plus className="w-5 h-5" />
                    )
                  }
                >
                  {isInWatchLater ? 'Đã lưu' : 'Xem sau'}
                </Button>

                {/* Share Button */}
                <Button
                  variant="ghost"
                  onClick={handleShare}
                  leftIcon={<Share2 className="w-5 h-5" />}
                >
                  Chia sẻ
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Movie Info Section */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Movie Details */}
            <MovieInfo movie={movie} />

            {/* Episodes quick select for series (from PhimAPI) */}
            {streamingData?.streamData?.episodes && streamingData.streamData.episodes.length > 0 && (
              <div className="bg-dark-lighter rounded-lg p-6">
                <h3 className="text-xl font-semibold text-white mb-4">
                  Chọn tập để xem nhanh
                </h3>
                {/* Use first server list for simplicity */}
                {(() => {
                  const servers = streamingData.streamData.episodes;
                  const firstServer = servers[0];
                  const eps = firstServer?.server_data || [];
                  return (
                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                      {eps.map((ep, idx) => (
                        <button
                          key={idx}
                          onClick={() => navigate(`/watch/${movie.id || movie.dbId || movie.MaPhim}?server=0&ep=${idx}`)}
                          className="px-3 py-2 rounded-md bg-dark text-gray-netflix-light hover:bg-dark/80 hover:text-white transition-colors"
                        >
                          {ep.name || `Tập ${idx + 1}`}
                        </button>
                      ))}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Trailers */}
            {movie.videos?.results && movie.videos.results.length > 0 && (
              <MovieTrailer videos={movie.videos.results} />
            )}

            {/* Rating */}
            <Rating 
              movieId={movie.id || movie.dbId || movie.MaPhim} 
              title={movie.title} 
              posterPath={movie.poster_path}
            />

            {/* Comments */}
            <div className="bg-dark-lighter rounded-lg p-6">
              <CommentList movieId={movie.id || movie.dbId || movie.MaPhim} />
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Cast */}
            {movie.credits?.cast && movie.credits.cast.length > 0 && (
              <div className="bg-dark-lighter rounded-lg p-6">
                <h3 className="text-xl font-semibold text-white mb-4">
                  Diễn viên
                </h3>
                <div className="space-y-3">
                  {movie.credits.cast.slice(0, 8).map((actor) => (
                    <Link
                      key={actor.id}
                      to={`/person/${actor.id}`}
                      className="flex items-center gap-3 p-2 rounded hover:bg-dark transition-colors cursor-pointer"
                    >
                      <img
                        src={getTMDBImageURL(actor.profile_path, 'small', 'profile')}
                        alt={actor.name}
                        className="w-12 h-12 rounded-full object-cover bg-dark"
                        onError={(e) => {
                          e.target.src = '/placeholder-avatar.jpg';
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium truncate">
                          {actor.name}
                        </p>
                        <p className="text-sm text-gray-netflix truncate">
                          {actor.character}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Similar Movies */}
        {movie.similar?.results && movie.similar.results.length > 0 && (
          <div className="mt-12">
            <MovieSlider
              title="Phim tương tự"
              movies={movie.similar.results}
              onAddToFavorites={(m) => dispatch(addToFavorites(m))}
              favorites={favorites.data}
              watchLater={watchLater.data}
            />
          </div>
        )}

        {/* Recommendations */}
        {movie.recommendations?.results && movie.recommendations.results.length > 0 && (
          <div className="mt-8">
            <MovieSlider
              title="Đề xuất cho bạn"
              movies={movie.recommendations.results}
              onAddToFavorites={(m) => dispatch(addToFavorites(m))}
              favorites={favorites.data}
              watchLater={watchLater.data}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieDetailPage;