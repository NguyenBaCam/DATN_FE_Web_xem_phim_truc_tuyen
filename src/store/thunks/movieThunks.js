import movieApi from '../../api/movieApi';
import tmdbApi from '../../api/tmdbApi';
import {
  setTrendingLoading,
  setTrendingData,
  setTrendingError,
  setPopularLoading,
  setPopularData,
  setPopularError,
  setTopRatedLoading,
  setTopRatedData,
  setTopRatedError,
  setNowPlayingLoading,
  setNowPlayingData,
  setNowPlayingError,
  setUpcomingLoading,
  setUpcomingData,
  setUpcomingError,
  setUSMoviesLoading,
  setUSMoviesData,
  setUSMoviesError,
  setKoreanMoviesLoading,
  setKoreanMoviesData,
  setKoreanMoviesError,
  setJapaneseMoviesLoading,
  setJapaneseMoviesData,
  setJapaneseMoviesError,
  setCurrentMovieLoading,
  setCurrentMovieData,
  setCurrentMovieError,
  setStreamingDataLoading,
  setStreamingData,
  setStreamingDataError,
  setSearchLoading,
  setSearchResults,
  setSearchError,
  setGenresData,
  setFavoritesLoading,
  setFavoritesData,
  addToFavorites as addToFavoritesAction,
  removeFromFavorites as removeFromFavoritesAction,
  setWatchLaterData,
  addToWatchLater as addToWatchLaterAction,
  removeFromWatchLater as removeFromWatchLaterAction,
  setWatchHistoryData,
  addToWatchHistory as addToWatchHistoryAction,
} from '../slices/movieSlice';
import { showToast } from '../slices/uiSlice';
import { getMovieStreamingData } from '../../utils/movieIntegration';
import { normalizeDatabaseMovie } from '../../utils/normalizeMovie';

const unwrapResponseData = (response) => response?.data?.data || response?.data || response || null;

const normalizeTvLikePayload = (tvData = {}) => ({
  ...tvData,
  title: tvData.title || tvData.name,
  original_title: tvData.original_title || tvData.original_name,
  release_date: tvData.release_date || tvData.first_air_date,
});

const fetchTmdbDetailsWithFallback = async (tmdbId, mediaTypeHint) => {
  if (!tmdbId) {
    return { data: null, mediaType: mediaTypeHint };
  }

  const fetchMovie = async () => {
    const data = await movieApi.getMovieDetails(tmdbId);
    return { data: { ...data, media_type: 'movie' }, mediaType: 'movie' };
  };

  const fetchTv = async () => {
    const data = await movieApi.getTVDetails(tmdbId);
    const normalized = normalizeTvLikePayload(data);
    return { data: { ...normalized, media_type: 'tv' }, mediaType: 'tv' };
  };

  if (mediaTypeHint === 'tv') {
    try {
      return await fetchTv();
    } catch (errTv) {
      try {
        return await fetchMovie();
      } catch (errMovie) {
        throw errMovie;
      }
    }
  }

  try {
    return await fetchMovie();
  } catch (errMovie) {
    try {
      return await fetchTv();
    } catch (errTv) {
      throw errTv;
    }
  }
};

const mergeDatabaseAndTmdbData = (databaseMovie, tmdbPayload) => {
  if (!databaseMovie && !tmdbPayload?.data) {
    return null;
  }

  if (!tmdbPayload?.data) {
    return {
      ...databaseMovie,
      id: databaseMovie.id || databaseMovie.dbId || databaseMovie.MaPhim,
      dbId: databaseMovie.dbId || databaseMovie.id || databaseMovie.MaPhim,
      tmdbId: databaseMovie.tmdbId || databaseMovie.MaTMDB,
      media_type: databaseMovie.media_type || (databaseMovie.type === 'series' ? 'tv' : 'movie'),
      isDatabaseMovie: true,
      source: 'db',
    };
  }

  const merged = {
    ...tmdbPayload.data,
    ...databaseMovie,
    id: databaseMovie.id || databaseMovie.dbId || databaseMovie.MaPhim || tmdbPayload.data.id,
    dbId: databaseMovie.dbId || databaseMovie.id || databaseMovie.MaPhim,
    tmdbId: databaseMovie.tmdbId || databaseMovie.MaTMDB || tmdbPayload.data.id,
    media_type: databaseMovie.media_type || tmdbPayload.mediaType || tmdbPayload.data.media_type,
    isDatabaseMovie: true,
    source: 'db',
  };

  return merged;
};

// Lấy danh sách phim đang thịnh hành (TMDB thuần - Hero Banner)
export const fetchTrendingMovies = (timeWindow = 'week') => async (dispatch) => {
  dispatch(setTrendingLoading(true));
  try {
    const response = await movieApi.getTrending(timeWindow);
    dispatch(setTrendingData(response.results));
  } catch (error) {
    dispatch(setTrendingError(error.message));
    dispatch(showToast({ message: 'Không thể tải phim xu hướng', type: 'error' }));
  }
};

// Lấy danh sách phim phổ biến (TMDB thuần)
export const fetchPopularMovies = () => async (dispatch) => {
  dispatch(setPopularLoading(true));
  try {
    const response = await movieApi.getPopular();
    dispatch(setPopularData(response.results));
  } catch (error) {
    dispatch(setPopularError(error.message));
    dispatch(showToast({ message: 'Không thể tải phim phổ biến', type: 'error' }));
  }
};

// Lấy danh sách phim đánh giá cao
export const fetchTopRatedMovies = () => async (dispatch) => {
  dispatch(setTopRatedLoading(true));
  try {
    const response = await movieApi.getTopRated();
    dispatch(setTopRatedData(response.results));
  } catch (error) {
    dispatch(setTopRatedError(error.message));
    dispatch(showToast({ message: 'Không thể tải phim đánh giá cao', type: 'error' }));
  }
};

// Lấy danh sách phim đang chiếu
export const fetchNowPlayingMovies = () => async (dispatch) => {
  dispatch(setNowPlayingLoading(true));
  try {
    const response = await movieApi.getNowPlaying();
    dispatch(setNowPlayingData(response.results));
  } catch (error) {
    dispatch(setNowPlayingError(error.message));
    dispatch(showToast({ message: 'Không thể tải phim đang chiếu', type: 'error' }));
  }
};

// Lấy danh sách phim sắp chiếu
export const fetchUpcomingMovies = () => async (dispatch) => {
  dispatch(setUpcomingLoading(true));
  try {
    const response = await movieApi.getUpcoming();
    dispatch(setUpcomingData(response.results));
  } catch (error) {
    dispatch(setUpcomingError(error.message));
    dispatch(showToast({ message: 'Không thể tải phim sắp chiếu', type: 'error' }));
  }
};

// Lấy danh sách phim Mỹ
export const fetchUSMovies = () => async (dispatch) => {
  dispatch(setUSMoviesLoading(true));
  try {
    const response = await movieApi.getMoviesByCountry('US');
    dispatch(setUSMoviesData(response.results));
  } catch (error) {
    dispatch(setUSMoviesError(error.message));
    dispatch(showToast({ message: 'Không thể tải phim Mỹ', type: 'error' }));
  }
};

// Lấy danh sách phim Hàn Quốc
export const fetchKoreanMovies = () => async (dispatch) => {
  dispatch(setKoreanMoviesLoading(true));
  try {
    const response = await movieApi.getMoviesByCountry('KR');
    dispatch(setKoreanMoviesData(response.results));
  } catch (error) {
    dispatch(setKoreanMoviesError(error.message));
    dispatch(showToast({ message: 'Không thể tải phim Hàn Quốc', type: 'error' }));
  }
};

// Lấy danh sách phim Nhật Bản
export const fetchJapaneseMovies = () => async (dispatch) => {
  dispatch(setJapaneseMoviesLoading(true));
  try {
    const response = await movieApi.getMoviesByCountry('JP');
    dispatch(setJapaneseMoviesData(response.results));
  } catch (error) {
    dispatch(setJapaneseMoviesError(error.message));
    dispatch(showToast({ message: 'Không thể tải phim Nhật Bản', type: 'error' }));
  }
};

// Fetch movie details
export const fetchMovieDetails = (movieId, mediaTypeHint, options = {}) => async (dispatch) => {
  dispatch(setCurrentMovieLoading(true));
  try {
    const { source, dbId, tmdbId } = options || {};
    const shouldUseDatabase = source === 'db' || !!dbId;
    let databaseMovie = null;

    if (shouldUseDatabase) {
      try {
        const dbResponse = await movieApi.getMovieDetail(dbId || movieId);
        const unwrappedData = unwrapResponseData(dbResponse);
        if (import.meta.env.DEV) {
          console.log('🔍 [DEBUG] DB Response unwrapped:', unwrappedData);
        }
        databaseMovie = normalizeDatabaseMovie(unwrappedData);
        if (import.meta.env.DEV) {
          console.log('🔍 [DEBUG] After normalizeDatabaseMovie:', databaseMovie);
        }
      } catch (dbError) {
        if (import.meta.env.DEV) {
          console.warn('Không thể tải phim từ cơ sở dữ liệu:', dbError);
        }
      }
    }

    const tmdbLookupId = tmdbId || (shouldUseDatabase ? databaseMovie?.tmdbId : movieId);
    let tmdbPayload = null;

    if (tmdbLookupId) {
      try {
        tmdbPayload = await fetchTmdbDetailsWithFallback(tmdbLookupId, mediaTypeHint);
      } catch (tmdbError) {
        if (!databaseMovie) {
          throw tmdbError;
        }
        if (import.meta.env.DEV) {
          console.warn('Không thể tải dữ liệu TMDB, sử dụng dữ liệu DB:', tmdbError);
        }
      }
    }

    if (databaseMovie) {
      const mergedPayload = mergeDatabaseAndTmdbData(databaseMovie, tmdbPayload);
      if (import.meta.env.DEV) {
        console.log('🔍 [DEBUG] Final merged payload:', mergedPayload);
        console.log('🔍 [DEBUG] Movie ID:', mergedPayload.id, 'dbId:', mergedPayload.dbId, 'MaPhim:', mergedPayload.MaPhim);
      }
      dispatch(setCurrentMovieData(mergedPayload));
      return;
    }

    if (tmdbPayload?.data) {
      dispatch(setCurrentMovieData({
        ...tmdbPayload.data,
        media_type: tmdbPayload.mediaType || tmdbPayload.data.media_type,
      }));
      return;
    }

    throw new Error('Không tìm thấy dữ liệu phim');
  } catch (error) {
    dispatch(setCurrentMovieError(error.message));
    dispatch(showToast({ message: 'Không thể tải thông tin phim', type: 'error' }));
  }
};

// Lấy dữ liệu streaming của phim (TMDB + OPhim)
export const fetchMovieStreamingData = (movieId, mediaTypeHint, options = {}) => async (dispatch) => {
  dispatch(setStreamingDataLoading(true));
  try {
    const data = await getMovieStreamingData(movieId, mediaTypeHint, options);
    dispatch(setStreamingData(data));
    
    if (!data.hasStream) {
      dispatch(showToast({
        message: 'Phim chưa có link xem. Vui lòng thử lại sau.',
        type: 'warning',
      }));
    }
  } catch (error) {
    dispatch(setStreamingDataError(error.message));
    dispatch(showToast({ message: 'Không thể tải dữ liệu phim', type: 'error' }));
  }
};

// Tìm kiếm phim
export const searchMovies = (query) => async (dispatch) => {
  if (!query.trim()) return;
  
  dispatch(setSearchLoading(true));
  try {
    const response = await movieApi.searchMovies(query);
    dispatch(setSearchResults({ data: response.results, query }));
  } catch (error) {
    dispatch(setSearchError(error.message));
    dispatch(showToast({ message: 'Không thể tìm kiếm phim', type: 'error' }));
  }
};

// Lấy danh sách thể loại
export const fetchGenres = () => async (dispatch) => {
  try {
    const response = await movieApi.getGenres();
    dispatch(setGenresData(response.genres));
  } catch (error) {
    console.error('Error fetching genres:', error);
  }
};

// Lấy danh sách phim yêu thích
export const fetchFavorites = () => async (dispatch) => {
  dispatch(setFavoritesLoading(true));
  try {
    const response = await movieApi.getFavorites();
    dispatch(setFavoritesData(response.data?.data || response.data || []));
  } catch (error) {
    console.error('Error fetching favorites:', error);
  }
};

// Thêm vào danh sách yêu thích
export const addToFavorites = (movie) => async (dispatch) => {
  try {
    await movieApi.addToFavorites(movie.id, {
      title: movie.title,
      posterPath: movie.poster_path,
      releaseDate: movie.release_date,
      voteAverage: movie.vote_average,
    });
    dispatch(addToFavoritesAction(movie));
    dispatch(showToast({ message: 'Đã thêm vào yêu thích', type: 'success' }));
  } catch (error) {
    // Suppress 404/429 for TMDB-only content
    if (error.response?.status !== 404 && error.response?.status !== 429) {
      console.error('Add to favorites failed:', error);
      dispatch(showToast({ message: 'Không thể thêm vào yêu thích', type: 'error' }));
    }
  }
};

// Xóa khỏi danh sách yêu thích
export const removeFromFavorites = (movieId) => async (dispatch) => {
  try {
    await movieApi.removeFromFavorites(movieId);
    dispatch(removeFromFavoritesAction(movieId));
    dispatch(showToast({ message: 'Đã xóa khỏi yêu thích', type: 'success' }));
  } catch (error) {
    console.error('Remove favorite failed:', error);
    dispatch(showToast({ message: 'Không thể xóa khỏi yêu thích', type: 'error' }));
  }
};

// Lấy danh sách xem sau
export const fetchWatchLater = () => async (dispatch) => {
  try {
    const response = await movieApi.getWatchLater();
    dispatch(setWatchLaterData(response.data?.data || response.data || []));
  } catch (error) {
    console.error('Error fetching watch later:', error);
  }
};

// Thêm vào danh sách xem sau
export const addToWatchLater = (movie) => async (dispatch) => {
  try {
    await movieApi.addToWatchLater(movie.id, {
      title: movie.title,
      posterPath: movie.poster_path,
      releaseDate: movie.release_date,
    });
    dispatch(addToWatchLaterAction(movie));
    dispatch(showToast({ message: 'Đã thêm vào xem sau', type: 'success' }));
  } catch (error) {
    // Suppress 404/429 for TMDB-only content
    if (error.response?.status !== 404 && error.response?.status !== 429) {
      console.error('Add to watch later failed:', error);
      dispatch(showToast({ message: 'Không thể thêm vào xem sau', type: 'error' }));
    }
  }
};

// Xóa khỏi danh sách xem sau
export const removeFromWatchLater = (movieId) => async (dispatch) => {
  try {
    await movieApi.removeFromWatchLater(movieId);
    dispatch(removeFromWatchLaterAction(movieId));
    dispatch(showToast({ message: 'Đã xóa khỏi xem sau', type: 'success' }));
  } catch (error) {
    console.error('Remove watch later failed:', error);
    dispatch(showToast({ message: 'Không thể xóa khỏi xem sau', type: 'error' }));
  }
};

// Lấy lịch sử xem
export const fetchWatchHistory = () => async (dispatch) => {
  try {
    const response = await movieApi.getWatchHistory();
    dispatch(setWatchHistoryData(response.data?.data || response.data || []));
  } catch (error) {
    console.error('Error fetching watch history:', error);
  }
};

// Thêm vào lịch sử xem
export const addToWatchHistory = (movie) => async (dispatch) => {
  try {
    // Determine if this is a database movie or TMDB movie
    const isDatabaseMovie = movie.source === 'db' || movie.isDatabaseMovie || (movie.id && !movie.tmdbId);
    
    await movieApi.saveWatchHistory({
      // For database movies, send movieId. For TMDB movies, send tmdbId
      movieId: isDatabaseMovie ? (movie.id || movie.dbId || movie.MaPhim) : undefined,
      tmdbId: isDatabaseMovie ? null : (movie.tmdbId || movie.id),
      title: movie.title || movie.TieuDe,
      posterPath: movie.poster_path || movie.posterPath || movie.DuongDanPoster,
      watchedAt: new Date().toISOString(),
      watchedDuration: 0,
      totalDuration: 0,
    });
    dispatch(addToWatchHistoryAction(movie));
  } catch (error) {
    // Silently suppress for TMDB-only content (404/429 expected)
    if (error.response?.status !== 404 && error.response?.status !== 429) {
      console.warn('Watch history error:', error.message);
    }
  }
};