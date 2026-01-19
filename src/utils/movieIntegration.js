import movieApi from '../api/movieApi';
import { normalizeDatabaseMovie } from './normalizeMovie';

/**
 * Hàm hỗ trợ giải nén dữ liệu từ response API
 * Tự động phát hiện cấu trúc response và trích xuất data
 * - Nếu có response.data.data => trả về data.data
 * - Nếu có response.data => trả về data
 * - Nếu không => trả về response gốc
 */
const unwrapResponseData = (response) => response?.data?.data || response?.data || response || null;

/**
 * LUỐNG TÍCH HỢP DỮA DỬA TỮ NHIỀU NGUỒN
 * ====================================
 * Tích hợp TMDB + KKPhim (PhimAPI) + Database nội bộ
 * 
 * QUÁ TRÌNH XỬA LÝ:
 * 1. Kiểm tra trong Database nội bộ trước (theo dbId hoặc tmdbId)
 *    - Nếu tìm thấy: Lấy metadata từ DB
 *    - Nếu không: Tiếp tục tìm kiếm
 * 
 * 2. Lấy danh sách tập phim (episodes) từ Database nội bộ
 *    - Nếu có: Sử dụng episodes từ DB (uư tiên cao nhất)
 * 
 * 3. Đối với phim lẻ (single):
 *    - Kiểm tra có linkEmbed trong DB không
 *    - Nếu có: Trả về luôn với 1 episode
 * 
 * 4. Đối với phim bộ (series):
 *    - Nếu có episodes trong DB: Sử dụng
 *    - Nếu không: Tìm kiếm từ KKPhim API
 * 
 * 5. Lấy metadata từ TMDB (thông tin chi tiết, poster, trailer...)
 *    - Metadata: TMDB (movie hoặc tv)
 *    - Streaming: KKPhim qua TMDB ID tại `/tmdb/{type}/{id}`
 *    - Episodes từ cơ sở dữ liệu được ưu tiên khi có sẵn
 * 
 * @param {string|number} movieId - ID của phim (có thể là dbId hoặc tmdbId)
 * @param {string} mediaTypeHint - Loại media ('movie' hoặc 'tv')
 * @param {Object} options - Tùy chọn bổ sung
 * @param {string} options.source - Nguồn dữ liệu ('db' hoặc 'tmdb')
 * @param {string|number} options.dbId - ID trong database nội bộ
 * @param {string|number} options.tmdbId - TMDB ID
 * @returns {Object} Object chứa tmdbData, streamData, hasStream, isDbMovie, mediaType
 */
export const getMovieStreamingData = async (movieId, mediaTypeHint, options = {}) => {
  try {
    const { source, dbId, tmdbId } = options;
    const prefersDbById = source === 'db' || !!dbId;
    let dbMovie = null;
    let dbEpisodes = [];

    const resolveDbMovieById = async (id) => {
      if (!id) return null;
      const response = await movieApi.getMovieDetail(id);
      return unwrapResponseData(response);
    };

    const resolveDbMovieByTmdb = async (tmdb) => {
      if (!tmdb) return null;
      const response = await movieApi.getMovieByTmdbId(tmdb);
      return unwrapResponseData(response);
    };

    const resolveDbEpisodes = async (id) => {
      const response = await movieApi.getEpisodesByMovie(id);
      return response.data?.data || response.data || response || [];
    };

    if (prefersDbById) {
      try {
        dbMovie = await resolveDbMovieById(dbId || movieId);
      } catch (error) {
        if (import.meta.env.DEV) {
          console.warn('Không thể lấy phim từ DB theo ID:', error);
        }
      }
    }

    if (!dbMovie) {
      try {
        dbMovie = await resolveDbMovieByTmdb(tmdbId || (prefersDbById ? null : movieId));
      } catch (error) {
        if (import.meta.env.DEV) {
          console.warn('Không thể lấy phim từ DB theo TMDB ID:', error);
        }
      }
    }

    if (dbMovie?.id) {
      try {
        dbEpisodes = await resolveDbEpisodes(dbMovie.id);
      } catch (episodeError) {
        if (import.meta.env.DEV) {
          console.warn('Không thể tải danh sách tập từ DB:', episodeError);
        }
      }

      const normalizedDbMovie = normalizeDatabaseMovie(dbMovie);

      if (dbMovie.type === 'single' && dbMovie.linkEmbed) {
        return {
          tmdbData: normalizedDbMovie,
          streamData: {
            episodes: [
              {
                server_name: 'Server 1',
                server_data: [
                  {
                    name: 'Full',
                    slug: 'full',
                    link_embed: dbMovie.linkEmbed,
                  },
                ],
              },
            ],
          },
          hasStream: true,
          isDbMovie: true,
          mediaType: normalizedDbMovie.media_type,
        };
      }

      if (dbEpisodes.length > 0) {
        return {
          tmdbData: normalizedDbMovie,
          streamData: {
            episodes: [
              {
                server_name: 'Cơ sở dữ liệu',
                server_data: dbEpisodes.map((ep) => ({
                  name: ep.title || `Tập ${ep.episodeNumber}`,
                  slug: `s${ep.seasonNumber || 0}e${ep.episodeNumber}`,
                  link_embed: ep.linkEmbed || '',
                  episodeId: ep.id,
                })),
              },
            ],
          },
          hasStream: true,
          isDbMovie: true,
          mediaType: normalizedDbMovie.media_type,
        };
      }
    }

    const tmdbLookupId = tmdbId || dbMovie?.tmdbId || (prefersDbById ? null : movieId);
    let tmdbData = null;
    let mediaType = mediaTypeHint || 'movie';

    if (tmdbLookupId) {
      try {
        if (mediaType === 'tv') {
          tmdbData = await movieApi.getTVDetails(tmdbLookupId);
        } else {
          tmdbData = await movieApi.getMovieDetails(tmdbLookupId);
        }
      } catch (errPrimary) {
        try {
          if (mediaType === 'tv') {
            tmdbData = await movieApi.getMovieDetails(tmdbLookupId);
            mediaType = 'movie';
          } else {
            tmdbData = await movieApi.getTVDetails(tmdbLookupId);
            mediaType = 'tv';
          }
        } catch (errFallback) {
          if (!dbMovie) {
            throw errFallback;
          }
          if (import.meta.env.DEV) {
            console.warn('Không thể tải dữ liệu TMDB, dùng dữ liệu DB:', errFallback);
          }
        }
      }
    }

    if (mediaType === 'tv' && tmdbData) {
      tmdbData = {
        ...tmdbData,
        title: tmdbData.name,
        original_title: tmdbData.original_name,
        release_date: tmdbData.first_air_date,
      };
    }

    let phimApiData = null;
    const phimApiLookupId = tmdbData?.id || tmdbLookupId;

    if (phimApiLookupId) {
      try {
        phimApiData = await movieApi.getPhimApiByTMDB(mediaType, phimApiLookupId);
      } catch (errByType) {
        const altType = mediaType === 'movie' ? 'tv' : 'movie';
        try {
          phimApiData = await movieApi.getPhimApiByTMDB(altType, phimApiLookupId);
          mediaType = altType;
        } catch (_) {
          phimApiData = null;
        }
      }
    }

    const normalizedDbMovie = dbMovie ? normalizeDatabaseMovie(dbMovie) : null;
    const metadata = tmdbData || normalizedDbMovie;

    if (!metadata) {
      throw new Error('Không thể tải thông tin phim');
    }

    return {
      tmdbData: metadata,
      streamData: phimApiData,
      hasStream: !!phimApiData,
      mediaType: mediaType || metadata.media_type,
      isDbMovie: metadata?.source === 'db',
    };
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('Lỗi lấy dữ liệu phim streaming:', error);
    }
    throw error;
  }
};

/** Phân tích dữ liệu tập phim từ PhimAPI (KKPhim) */
export const parsePhimApiEpisodes = (phimApiData) => {
  if (!phimApiData || !phimApiData.episodes) return [];
  const episodes = [];
  phimApiData.episodes.forEach((serverData) => {
    serverData.server_data.forEach((episode) => {
      episodes.push({
        name: episode.name,
        slug: episode.slug,
        filename: episode.filename,
        link_embed: episode.link_embed,
        link_m3u8: episode.link_m3u8,
        serverName: serverData.server_name,
      });
    });
  });
  return episodes;
};

/** Lấy liên kết nhúng cho trình phát */
export const getEmbedLink = (phimApiData, episodeIndex = 0, serverIndex = 0) => {
  try {
    if (!phimApiData || !phimApiData.episodes || phimApiData.episodes.length === 0) return null;
    const server = phimApiData.episodes[serverIndex];
    if (!server || !server.server_data || server.server_data.length === 0) return null;
    const episode = server.server_data[episodeIndex];
    return episode?.link_embed || episode?.link_m3u8 || null;
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('Lỗi lấy liên kết nhúng:', error);
    }
    return null;
  }
};

/** Định dạng dữ liệu phim cho giao diện */
export const formatMovieData = (tmdbData, phimApiData = null) => {
  return {
    id: tmdbData.id,
    title: tmdbData.title,
    originalTitle: tmdbData.original_title,
    overview: tmdbData.overview,
    posterPath: tmdbData.poster_path,
    backdropPath: tmdbData.backdrop_path,
    releaseDate: tmdbData.release_date,
    voteAverage: tmdbData.vote_average,
    voteCount: tmdbData.vote_count,
    genres: tmdbData.genres,
    runtime: tmdbData.runtime,
    hasStream: !!phimApiData,
    streamData: phimApiData
      ? {
          episodes: parsePhimApiEpisodes(phimApiData),
          type: phimApiData.type,
          quality: phimApiData.quality,
          language: phimApiData.lang,
          currentEpisode: phimApiData.episode_current,
          totalEpisodes: phimApiData.episode_total,
        }
      : null,
  };
};

export const canWatchQuality = (quality, userRole, hasSubscription) => {
  const qualityTiers = {
    guest: ['360p', '480p'],
    user: ['360p', '480p', '720p'],
    subscriber: ['360p', '480p', '720p', '1080p', '4k'],
  };
  const tier = hasSubscription ? 'subscriber' : userRole || 'guest';
  return qualityTiers[tier].includes(quality);
};

export const getAvailableQualities = (userRole, hasSubscription) => {
  if (hasSubscription) return ['360p', '480p', '720p', '1080p', '4k'];
  return ['480p'];
};

export default {
  getMovieStreamingData,
  parsePhimApiEpisodes,
  getEmbedLink,
  formatMovieData,
  canWatchQuality,
  getAvailableQualities,
};