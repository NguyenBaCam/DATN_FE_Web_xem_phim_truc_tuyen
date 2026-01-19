/**
 * Hàm phân tích các trường JSON từ Database
 * Vì Backend lưu một số trường dưới dạng JSON string,
 * hàm này giúp parse chuỗi JSON thành array
 * 
 * @param {*} value - Giá trị cần parse (có thể là array, string hoặc null)
 * @param {Array} fallback - Giá trị mặc định nếu parse thất bại
 * @returns {Array} Mảng đã được parse hoặc giá trị fallback
 */
const parseJsonField = (value, fallback = []) => {
  if (Array.isArray(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim()) {
    try {
      return JSON.parse(value);
    } catch (error) {
      return fallback;
    }
  }
  return fallback;
};

/**
 * HÀM CHUẨN HÓA DỮA LIỆU PHIM TỪ DATABASE
 * ===============================================
 * Chức năng: Chuẩn hóa dữ liệu phim từ Database (tiếng Việt) sang format chuẩn (tiếng Anh)
 * 
 * VẤN ĐỀ: Backend trả về tên cột tiếng Việt (ví dụ: TieuDe, MaPhim, TomTat...)
 * GIẢI PHÁP: Hàm này ánh xạ tất cả các trường sang tiếng Anh để Frontend dễ xử lý
 * 
 * QUÁ TRÌNH ÁNH XẠ:
 * 1. Hỗ trợ đa ngôn ngữ: Tiếng Việt (TieuDe) và Tiếng Anh (title)
 * 2. Tạo cả 2 phiên bản: Tiếng Anh (title) và Tiếng Việt (TieuDe)
 * 3. Parse các trường JSON (genres, countries) từ string thành array
 * 4. Chuẩn hóa các trường boolean, number, date
 * 
 * CÁC TRƯỜNG ĐƯỢC ÁNH XẠ:
 * - ID: id, dbId, MaPhim, tmdbId, MaTMDB
 * - Tiêu đề: title, TieuDe, original_title, TieuDeGoc
 * - Mô tả: overview, TomTat
 * - Ngày: release_date, NgayPhatHanh
 * - Ảnh: poster_path, DuongDanPoster, backdrop_path, DuongDanBackdrop
 * - Đánh giá: vote_average, DiemDanhGia, vote_count, SoLuotDanhGia
 * - Khác: runtime (ThoiLuong), type (LoaiPhim), status (TrangThai)...
 * 
 * @param {Object} movie - Object phim từ Database
 * @returns {Object} Object phim đã được chuẩn hóa với cả tên Tiếng Anh và Tiếng Việt
 */
export const normalizeDatabaseMovie = (movie) => {
  if (!movie) return null;

  // Parse genres and countries - support both Vietnamese and English field names
  const normalizedGenres = parseJsonField(
    movie.genres || movie.DanhSachTheLoai, 
    []
  );
  const normalizedCountries = parseJsonField(
    movie.countries || movie.DanhSachQuocGia, 
    []
  );

  const normalized = {
    ...movie,
    source: movie.source || 'db',
    isDatabaseMovie: true,
    // ID mapping - support both Vietnamese and English
    // Priority: id (from backend mapMovie) > MaPhim (raw DB field) > dbId (fallback)
    id: movie.id || movie.MaPhim || movie.dbId,
    dbId: movie.dbId || movie.id || movie.MaPhim,
    MaPhim: movie.MaPhim || movie.id || movie.dbId,
    tmdbId: movie.tmdbId || movie.MaTMDB || movie.tmdb_id || movie.tmdbID || null,
    MaTMDB: movie.MaTMDB || movie.tmdbId || movie.tmdb_id || movie.tmdbID || null,
    
    // Title mapping - Vietnamese: TieuDe, TieuDeGoc
    title: movie.title || movie.TieuDe || movie.name || movie.originalTitle || movie.TieuDeGoc || '',
    original_title: movie.original_title || movie.TieuDeGoc || movie.originalTitle || movie.title || movie.TieuDe || '',
    originalTitle: movie.originalTitle || movie.TieuDeGoc || movie.original_title || movie.title || movie.TieuDe || '',
    TieuDe: movie.TieuDe || movie.title || movie.name || '',
    TieuDeGoc: movie.TieuDeGoc || movie.originalTitle || movie.original_title || '',
    
    // Overview/Summary - Vietnamese: TomTat
    overview: movie.overview || movie.TomTat || '',
    TomTat: movie.TomTat || movie.overview || '',
    
    // Date mapping - Vietnamese: NgayPhatHanh
    release_date: movie.release_date || movie.NgayPhatHanh || movie.releaseDate || null,
    releaseDate: movie.releaseDate || movie.NgayPhatHanh || movie.release_date || null,
    NgayPhatHanh: movie.NgayPhatHanh || movie.releaseDate || movie.release_date || null,
    
    // Image paths - Vietnamese: DuongDanPoster, DuongDanBackdrop
    poster_path: movie.poster_path || movie.DuongDanPoster || movie.posterPath || movie.posterUrl || null,
    posterPath: movie.posterPath || movie.DuongDanPoster || movie.poster_path || movie.posterUrl || null,
    DuongDanPoster: movie.DuongDanPoster || movie.posterPath || movie.poster_path || null,
    
    backdrop_path: movie.backdrop_path || movie.DuongDanBackdrop || movie.backdropPath || movie.backdropUrl || null,
    backdropPath: movie.backdropPath || movie.DuongDanBackdrop || movie.backdrop_path || movie.backdropUrl || null,
    DuongDanBackdrop: movie.DuongDanBackdrop || movie.backdropPath || movie.backdrop_path || null,
    
    // Trailer - Vietnamese: DuongDanTrailer
    trailerUrl: movie.trailerUrl || movie.DuongDanTrailer || movie.trailer_url || null,
    DuongDanTrailer: movie.DuongDanTrailer || movie.trailerUrl || null,
    
    // Rating mapping - Vietnamese: DiemDanhGia, SoLuotDanhGia
    vote_average: movie.vote_average ?? movie.DiemDanhGia ?? movie.voteAverage ?? 0,
    voteAverage: movie.voteAverage ?? movie.DiemDanhGia ?? movie.vote_average ?? 0,
    DiemDanhGia: movie.DiemDanhGia ?? movie.voteAverage ?? movie.vote_average ?? 0,
    
    vote_count: movie.vote_count ?? movie.SoLuotDanhGia ?? movie.voteCount ?? 0,
    voteCount: movie.voteCount ?? movie.SoLuotDanhGia ?? movie.vote_count ?? 0,
    SoLuotDanhGia: movie.SoLuotDanhGia ?? movie.voteCount ?? movie.vote_count ?? 0,
    
    // Popularity and views - Vietnamese: DoPhoBien, SoLuotXem
    popularity: movie.popularity ?? movie.DoPhoBien ?? 0,
    DoPhoBien: movie.DoPhoBien ?? movie.popularity ?? 0,
    viewCount: movie.viewCount ?? movie.SoLuotXem ?? 0,
    SoLuotXem: movie.SoLuotXem ?? movie.viewCount ?? 0,
    
    // Runtime/Duration - Vietnamese: ThoiLuong
    runtime: movie.runtime ?? movie.ThoiLuong ?? null,
    ThoiLuong: movie.ThoiLuong ?? movie.runtime ?? null,
    
    // Type - Vietnamese: LoaiPhim
    type: movie.type || movie.LoaiPhim || (movie.media_type === 'tv' ? 'series' : 'single'),
    LoaiPhim: movie.LoaiPhim || movie.type || 'single',
    media_type: movie.media_type || (movie.LoaiPhim === 'series' || movie.type === 'series' ? 'tv' : 'movie'),
    
    // Status - Vietnamese: TrangThai, TrangThaiHoatDong
    status: movie.status || movie.TrangThai || 'active',
    TrangThai: movie.TrangThai || movie.status || 'active',
    isActive: movie.isActive ?? movie.TrangThaiHoatDong ?? true,
    TrangThaiHoatDong: movie.TrangThaiHoatDong ?? movie.isActive ?? true,
    
    // Language - Vietnamese: NgonNgu
    language: movie.language || movie.NgonNgu || 'vi',
    NgonNgu: movie.NgonNgu || movie.language || 'vi',
    
    // Genres and countries
    genres: normalizedGenres,
    DanhSachTheLoai: normalizedGenres,
    countries: normalizedCountries,
    DanhSachQuocGia: normalizedCountries,
    
    // Embed link - Vietnamese: LinkEmbed
    embedUrl: movie.embedUrl || movie.LinkEmbed || null,
    LinkEmbed: movie.LinkEmbed || movie.embedUrl || null,
    
    // Timestamps - Vietnamese: NgayTao, NgayCapNhat
    createdAt: movie.createdAt || movie.NgayTao || null,
    NgayTao: movie.NgayTao || movie.createdAt || null,
    updatedAt: movie.updatedAt || movie.NgayCapNhat || null,
    NgayCapNhat: movie.NgayCapNhat || movie.updatedAt || null,
  };

  return normalized;
};

export default normalizeDatabaseMovie;
