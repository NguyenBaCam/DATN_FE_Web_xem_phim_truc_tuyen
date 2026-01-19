/**
 * DATA MAPPER - CHUẨN HÓA DỮA LIỆU GIỮA BACKEND VÀ FRONTEND
 * ================================================================
 * 
 * MỤC ĐÍCH:
 * Chuyển đổi dữ liệu giữa Backend (Tiếng Việt) và Frontend (Tiếng Anh)
 * 
 * VẤN ĐỀ:
 * - Backend sử dụng tên cột Tiếng Việt trong Database (MaPhim, TieuDe, HoTen...)
 * - Frontend sử dụng tên Tiếng Anh để dễ đọc code và theo chuẩn JavaScript
 * 
 * GIẢI PHÁP:
 * - mapXxxFromAPI: Chuyển từ Tiếng Việt (Backend) sang Tiếng Anh (Frontend)
 * - mapXxxToAPI: Chuyển từ Tiếng Anh (Frontend) sang Tiếng Việt (Backend)
 * 
 * CÁC ENTITY ĐƯỢC HỖ TRỢ:
 * 1. USER - Người dùng (MaNguoiDung <-> id, HoTen <-> fullName...)
 * 2. MOVIE - Phim (MaPhim <-> id, TieuDe <-> title...)
 * 3. EPISODE - Tập phim (MaTapPhim <-> id, SoTap <-> episodeNumber...)
 * 4. COMMENT - Bình luận
 * 5. RATING - Đánh giá
 * 6. SUBSCRIPTION - Gói đăng ký
 * 7. GENRE - Thể loại
 * 8. COUNTRY - Quốc gia
 * 9. ACTOR - Diễn viên
 * 10. DIRECTOR - Đạo diễn
 */

// ==================== USER MAPPING ====================
export const mapUserFromAPI = (apiUser) => {
  if (!apiUser) return null;
  
  // Support both Vietnamese format (from DB) and English format (from service layer)
  return {
    id: apiUser.id || apiUser.MaNguoiDung,
    email: apiUser.email || apiUser.Email,
    password: apiUser.password || apiUser.MatKhau,
    fullName: apiUser.fullName || apiUser.HoTen,
    avatar: apiUser.avatar || apiUser.AnhDaiDien,
    phone: apiUser.phone || apiUser.SoDienThoai,
    role: apiUser.role || apiUser.VaiTro,
    isActive: apiUser.isActive !== undefined ? apiUser.isActive : apiUser.TrangThaiHoatDong,
    subscriptionStatus: apiUser.subscriptionStatus || apiUser.TrangThaiDangKy,
    subscriptionEndDate: apiUser.subscriptionEndDate || apiUser.NgayKetThucDangKy,
    planId: apiUser.planId || apiUser.MaGoiDichVu,
    subscriptionStartDate: apiUser.subscriptionStartDate || apiUser.NgayBatDauDangKy,
    emailVerified: apiUser.emailVerified !== undefined ? apiUser.emailVerified : apiUser.EmailDaXacThuc,
    createdAt: apiUser.createdAt || apiUser.NgayTao,
    updatedAt: apiUser.updatedAt || apiUser.NgayCapNhat
  };
};

export const mapUserToAPI = (user) => {
  if (!user) return null;
  
  return {
    Email: user.email,
    MatKhau: user.password,
    HoTen: user.fullName,
    AnhDaiDien: user.avatar,
    SoDienThoai: user.phone,
    VaiTro: user.role,
    TrangThaiHoatDong: user.isActive,
    TrangThaiDangKy: user.subscriptionStatus,
    NgayKetThucDangKy: user.subscriptionEndDate,
    MaGoiDichVu: user.planId,
    NgayBatDauDangKy: user.subscriptionStartDate,
    EmailDaXacThuc: user.emailVerified
  };
};

// ==================== MOVIE MAPPING ====================
export const mapMovieFromAPI = (apiMovie) => {
  if (!apiMovie) return null;
  
  return {
    id: apiMovie.MaPhim,
    tmdbId: apiMovie.MaTMDB,
    title: apiMovie.TieuDe,
    originalTitle: apiMovie.TieuDeGoc,
    slug: apiMovie.Slug,
    overview: apiMovie.TomTat,
    posterPath: apiMovie.DuongDanPoster,
    backdropPath: apiMovie.DuongDanBackdrop,
    trailerUrl: apiMovie.DuongDanTrailer,
    releaseDate: apiMovie.NgayPhatHanh,
    runtime: apiMovie.ThoiLuong,
    voteAverage: apiMovie.DiemDanhGia,
    voteCount: apiMovie.SoLuotDanhGia,
    popularity: apiMovie.DoPhoBien,
    viewCount: apiMovie.SoLuotXem,
    type: apiMovie.LoaiPhim,
    status: apiMovie.TrangThai,
    language: apiMovie.NgonNgu,
    isActive: apiMovie.TrangThaiHoatDong,
    videoUrl: apiMovie.LinkEmbed,
    m3u8Url: apiMovie.LinkM3U8,
    quality: apiMovie.ChatLuong,
    serverName: apiMovie.TenServer,
    createdAt: apiMovie.NgayTao,
    updatedAt: apiMovie.NgayCapNhat,
    // Nested relationships
    genres: apiMovie.TheLoai?.map(mapGenreFromAPI),
    countries: apiMovie.QuocGia?.map(mapCountryFromAPI),
    actors: apiMovie.DienVien?.map(mapActorFromAPI),
    directors: apiMovie.DaoDien?.map(mapDirectorFromAPI),
    episodes: apiMovie.TapPhim?.map(mapEpisodeFromAPI)
  };
};

export const mapMovieToAPI = (movie) => {
  if (!movie) return null;
  
  return {
    MaTMDB: movie.tmdbId,
    TieuDe: movie.title,
    TieuDeGoc: movie.originalTitle,
    Slug: movie.slug,
    TomTat: movie.overview,
    DuongDanPoster: movie.posterPath,
    DuongDanBackdrop: movie.backdropPath,
    DuongDanTrailer: movie.trailerUrl,
    NgayPhatHanh: movie.releaseDate,
    ThoiLuong: movie.runtime,
    LoaiPhim: movie.type,
    TrangThai: movie.status,
    NgonNgu: movie.language,
    TrangThaiHoatDong: movie.isActive,
    LinkEmbed: movie.videoUrl,
    LinkM3U8: movie.m3u8Url,
    ChatLuong: movie.quality,
    TenServer: movie.serverName
  };
};

// ==================== EPISODE MAPPING ====================
export const mapEpisodeFromAPI = (apiEpisode) => {
  if (!apiEpisode) return null;
  
  return {
    id: apiEpisode.MaTapPhim,
    movieId: apiEpisode.MaPhim,
    episodeNumber: apiEpisode.SoTapPhim,
    seasonNumber: apiEpisode.SoMua,
    title: apiEpisode.TieuDe,
    overview: apiEpisode.TomTat,
    videoUrl: apiEpisode.LinkEmbed,
    m3u8Url: apiEpisode.LinkM3U8,
    runtime: apiEpisode.ThoiLuong,
    airDate: apiEpisode.NgayPhatSong,
    stillPath: apiEpisode.DuongDanAnh,
    createdAt: apiEpisode.NgayTao,
    updatedAt: apiEpisode.NgayCapNhat
  };
};

export const mapEpisodeToAPI = (episode) => {
  if (!episode) return null;
  
  return {
    MaPhim: episode.movieId,
    SoTapPhim: episode.episodeNumber,
    SoMua: episode.seasonNumber,
    TieuDe: episode.title,
    TomTat: episode.overview,
    LinkEmbed: episode.videoUrl,
    LinkM3U8: episode.m3u8Url,
    ThoiLuong: episode.runtime,
    NgayPhatSong: episode.airDate,
    DuongDanAnh: episode.stillPath
  };
};

// ==================== GENRE MAPPING ====================
export const mapGenreFromAPI = (apiGenre) => {
  if (!apiGenre) return null;
  
  return {
    id: apiGenre.MaTheLoai,
    name: apiGenre.TenTheLoai,
    slug: apiGenre.Slug,
    description: apiGenre.MoTa,
    isActive: apiGenre.TrangThaiHoatDong,
    createdAt: apiGenre.NgayTao,
    updatedAt: apiGenre.NgayCapNhat
  };
};

export const mapGenreToAPI = (genre) => {
  if (!genre) return null;
  
  return {
    TenTheLoai: genre.name,
    Slug: genre.slug,
    MoTa: genre.description,
    TrangThaiHoatDong: genre.isActive
  };
};

// ==================== COUNTRY MAPPING ====================
export const mapCountryFromAPI = (apiCountry) => {
  if (!apiCountry) return null;
  
  return {
    id: apiCountry.MaQuocGia,
    isoCode: apiCountry.MaISO,
    name: apiCountry.TenQuocGia,
    englishName: apiCountry.TenTiengAnh,
    createdAt: apiCountry.NgayTao
  };
};

export const mapCountryToAPI = (country) => {
  if (!country) return null;
  
  return {
    MaISO: country.isoCode,
    TenQuocGia: country.name,
    TenTiengAnh: country.englishName
  };
};

// ==================== ACTOR MAPPING ====================
export const mapActorFromAPI = (apiActor) => {
  if (!apiActor) return null;
  
  return {
    id: apiActor.MaDienVien,
    name: apiActor.HoTen,
    slug: apiActor.Slug,
    profilePath: apiActor.AnhDaiDien,
    countryId: apiActor.MaQuocGia,
    biography: apiActor.TieuSu,
    createdAt: apiActor.NgayTao,
    updatedAt: apiActor.NgayCapNhat,
    country: apiActor.QuocGia ? mapCountryFromAPI(apiActor.QuocGia) : null
  };
};

export const mapActorToAPI = (actor) => {
  if (!actor) return null;
  
  return {
    HoTen: actor.name,
    Slug: actor.slug,
    AnhDaiDien: actor.profilePath,
    MaQuocGia: actor.countryId,
    TieuSu: actor.biography
  };
};

// ==================== DIRECTOR MAPPING ====================
export const mapDirectorFromAPI = (apiDirector) => {
  if (!apiDirector) return null;
  
  return {
    id: apiDirector.MaDaoDien,
    name: apiDirector.HoTen,
    slug: apiDirector.Slug,
    profilePath: apiDirector.AnhDaiDien,
    countryId: apiDirector.MaQuocGia,
    biography: apiDirector.TieuSu,
    createdAt: apiDirector.NgayTao,
    updatedAt: apiDirector.NgayCapNhat,
    country: apiDirector.QuocGia ? mapCountryFromAPI(apiDirector.QuocGia) : null
  };
};

export const mapDirectorToAPI = (director) => {
  if (!director) return null;
  
  return {
    HoTen: director.name,
    Slug: director.slug,
    AnhDaiDien: director.profilePath,
    MaQuocGia: director.countryId,
    TieuSu: director.biography
  };
};

// ==================== COMMENT MAPPING ====================
export const mapCommentFromAPI = (apiComment) => {
  if (!apiComment) return null;
  
  // Support both Vietnamese format (from DB) and English format (from service layer)
  return {
    id: apiComment.id || apiComment.MaBinhLuan,
    movieId: apiComment.movieId || apiComment.MaPhim,
    userId: apiComment.userId || apiComment.MaNguoiDung,
    parentId: apiComment.parentCommentId || apiComment.MaBinhLuanCha,
    content: apiComment.content || apiComment.NoiDung,
    rating: apiComment.rating || apiComment.DiemDanhGia,
    isEdited: apiComment.isEdited !== undefined ? apiComment.isEdited : apiComment.DaChinhSua,
    status: apiComment.status || apiComment.TrangThai,
    likeCount: apiComment.likesCount || apiComment.SoLuotThich,
    createdAt: apiComment.createdAt || apiComment.NgayTao,
    updatedAt: apiComment.updatedAt || apiComment.NgayCapNhat,
    user: (apiComment.user || apiComment.NguoiDung) ? mapUserFromAPI(apiComment.user || apiComment.NguoiDung) : null,
    replies: (apiComment.replies || apiComment.TraLoi)?.map(mapCommentFromAPI)
  };
};

export const mapCommentToAPI = (comment) => {
  if (!comment) return null;
  
  return {
    MaPhim: comment.movieId,
    MaNguoiDung: comment.userId,
    MaBinhLuanCha: comment.parentId,
    NoiDung: comment.content,
    DiemDanhGia: comment.rating,
    TrangThai: comment.status
  };
};

// ==================== RATING MAPPING ====================
export const mapRatingFromAPI = (apiRating) => {
  if (!apiRating) return null;
  
  return {
    id: apiRating.MaDanhGia,
    movieId: apiRating.MaPhim,
    userId: apiRating.MaNguoiDung,
    rating: apiRating.DiemDanhGia,
    createdAt: apiRating.NgayTao,
    updatedAt: apiRating.NgayCapNhat
  };
};

export const mapRatingToAPI = (rating) => {
  if (!rating) return null;
  
  return {
    MaPhim: rating.movieId,
    MaNguoiDung: rating.userId,
    DiemDanhGia: rating.rating
  };
};

// ==================== WATCH HISTORY MAPPING ====================
export const mapWatchHistoryFromAPI = (apiHistory) => {
  if (!apiHistory) return null;
  
  return {
    id: apiHistory.MaLichSu,
    userId: apiHistory.MaNguoiDung,
    movieId: apiHistory.MaPhim,
    episodeId: apiHistory.MaTapPhim,
    watchedTime: apiHistory.ThoiGianDaXem,
    totalDuration: apiHistory.TongThoiLuong,
    progress: apiHistory.PhanTramTienDo,
    lastWatchedAt: apiHistory.LanXemCuoi,
    isCompleted: apiHistory.DaXemXong,
    createdAt: apiHistory.NgayTao,
    updatedAt: apiHistory.NgayCapNhat,
    movie: apiHistory.Phim ? mapMovieFromAPI(apiHistory.Phim) : null,
    episode: apiHistory.TapPhim ? mapEpisodeFromAPI(apiHistory.TapPhim) : null
  };
};

export const mapWatchHistoryToAPI = (history) => {
  if (!history) return null;
  
  return {
    MaNguoiDung: history.userId,
    MaPhim: history.movieId,
    tmdbId: history.tmdbId,
    MaTapPhim: history.episodeId,
    ThoiGianDaXem: history.watchedTime || history.watchedDuration,
    TongThoiLuong: history.totalDuration,
    PhanTramTienDo: history.progress,
    DaXemXong: history.isCompleted,
    title: history.title,
    posterPath: history.posterPath
  };
};

// ==================== FAVORITE MAPPING ====================
export const mapFavoriteFromAPI = (apiFavorite) => {
  if (!apiFavorite) return null;
  
  return {
    id: apiFavorite.MaYeuThich,
    userId: apiFavorite.MaNguoiDung,
    movieId: apiFavorite.MaPhim,
    createdAt: apiFavorite.NgayTao,
    movie: apiFavorite.Phim ? mapMovieFromAPI(apiFavorite.Phim) : null
  };
};

export const mapFavoriteToAPI = (favorite) => {
  if (!favorite) return null;
  
  return {
    MaNguoiDung: favorite.userId,
    MaPhim: favorite.movieId
  };
};

// ==================== WATCH LATER MAPPING ====================
export const mapWatchLaterFromAPI = (apiWatchLater) => {
  if (!apiWatchLater) return null;
  
  return {
    id: apiWatchLater.MaXemSau,
    userId: apiWatchLater.MaNguoiDung,
    movieId: apiWatchLater.MaPhim,
    createdAt: apiWatchLater.NgayTao,
    movie: apiWatchLater.Phim ? mapMovieFromAPI(apiWatchLater.Phim) : null
  };
};

export const mapWatchLaterToAPI = (watchLater) => {
  if (!watchLater) return null;
  
  return {
    MaNguoiDung: watchLater.userId,
    MaPhim: watchLater.movieId
  };
};

// ==================== PLAN MAPPING ====================
export const mapPlanFromAPI = (apiPlan) => {
  if (!apiPlan) return null;
  
  return {
    id: apiPlan.id || apiPlan.MaGoiDichVu,
    planType: apiPlan.planType || apiPlan.LoaiGoi,
    name: apiPlan.name || apiPlan.TenGoi,
    description: apiPlan.description || apiPlan.MoTa,
    price: parseFloat(apiPlan.price || apiPlan.GiaTien || 0),
    duration: apiPlan.duration || apiPlan.ThoiHan,
    features: apiPlan.features || apiPlan.TinhNang,
    isActive: apiPlan.isActive !== undefined ? apiPlan.isActive : apiPlan.TrangThaiHoatDong,
    displayOrder: apiPlan.displayOrder !== undefined ? apiPlan.displayOrder : apiPlan.ThuTuHienThi,
    createdAt: apiPlan.createdAt || apiPlan.NgayTao,
    updatedAt: apiPlan.updatedAt || apiPlan.NgayCapNhat
  };
};

export const mapPlanToAPI = (plan) => {
  if (!plan) return null;
  
  return {
    LoaiGoi: plan.planType,
    TenGoi: plan.name,
    MoTa: plan.description,
    GiaTien: plan.price,
    ThoiHan: plan.duration,
    TinhNang: plan.features,
    TrangThaiHoatDong: plan.isActive,
    ThuTuHienThi: plan.displayOrder
  };
};

// ==================== SUBSCRIPTION MAPPING ====================
export const mapSubscriptionFromAPI = (apiSubscription) => {
  if (!apiSubscription) return null;
  
  // Handle both formats: nested plan data or flat data
  const price = apiSubscription.price || 
                apiSubscription.GiaTien || 
                apiSubscription.GoiDichVu?.GiaTien || 
                0;
  
  return {
    id: apiSubscription.id || apiSubscription.MaDangKy,
    userId: apiSubscription.userId || apiSubscription.MaNguoiDung,
    planId: apiSubscription.planId || apiSubscription.MaGoiDichVu,
    planType: apiSubscription.planType || apiSubscription.LoaiGoi,
    planName: apiSubscription.planName || apiSubscription.TenGoiDichVu || apiSubscription.GoiDichVu?.TenGoi,
    price: parseFloat(price) || 0,
    amount: parseFloat(price) || 0,
    startDate: apiSubscription.startDate || apiSubscription.NgayBatDau,
    endDate: apiSubscription.endDate || apiSubscription.NgayKetThuc,
    status: apiSubscription.status || apiSubscription.TrangThai,
    autoRenew: apiSubscription.autoRenew !== undefined ? apiSubscription.autoRenew : apiSubscription.TuDongGiaHan,
    createdAt: apiSubscription.createdAt || apiSubscription.NgayTao,
    updatedAt: apiSubscription.updatedAt || apiSubscription.NgayCapNhat,
    user: apiSubscription.user || (apiSubscription.NguoiDung ? mapUserFromAPI(apiSubscription.NguoiDung) : null),
    plan: apiSubscription.plan || (apiSubscription.GoiDichVu ? mapPlanFromAPI(apiSubscription.GoiDichVu) : null)
  };
};

export const mapSubscriptionToAPI = (subscription) => {
  if (!subscription) return null;
  
  return {
    MaNguoiDung: subscription.userId,
    MaGoiDichVu: subscription.planId,
    LoaiGoi: subscription.planType,
    NgayBatDau: subscription.startDate,
    NgayKetThuc: subscription.endDate,
    TrangThai: subscription.status,
    TuDongGiaHan: subscription.autoRenew
  };
};

// ==================== PAYMENT MAPPING ====================
export const mapPaymentFromAPI = (apiPayment) => {
  if (!apiPayment) return null;
  
  return {
    id: apiPayment.id || apiPayment.MaThanhToan,
    userId: apiPayment.userId || apiPayment.MaNguoiDung,
    subscriptionId: apiPayment.subscriptionId || apiPayment.MaDangKy,
    transactionId: apiPayment.transactionId || apiPayment.MaGiaoDich,
    planName: apiPayment.planName || apiPayment.TenGoiDichVu,
    planType: apiPayment.planType || apiPayment.LoaiGoi,
    amount: parseFloat(apiPayment.amount || apiPayment.SoTien || 0),
    currency: apiPayment.currency || apiPayment.DonViTien || 'VND',
    paymentMethod: apiPayment.paymentMethod || apiPayment.PhuongThucThanhToan,
    status: apiPayment.status || apiPayment.TrangThai,
    paymentDate: apiPayment.paymentDate || apiPayment.NgayThanhToan,
    gatewayResponse: apiPayment.gatewayResponse || apiPayment.TraLoiCongThanhToan,
    ipAddress: apiPayment.ipAddress || apiPayment.DiaChiIP,
    userAgent: apiPayment.userAgent || apiPayment.ThongTinTrinh,
    refundAmount: apiPayment.refundAmount || apiPayment.SoTienHoanTra,
    refundReason: apiPayment.refundReason || apiPayment.LyDoHoanTra,
    refundDate: apiPayment.refundDate || apiPayment.NgayHoanTra,
    notes: apiPayment.notes || apiPayment.GhiChu,
    createdAt: apiPayment.createdAt || apiPayment.NgayTao,
    updatedAt: apiPayment.updatedAt || apiPayment.NgayCapNhat,
    user: apiPayment.user || (apiPayment.NguoiDung ? mapUserFromAPI(apiPayment.NguoiDung) : null),
    subscription: apiPayment.subscription || (apiPayment.DangKyGoi ? mapSubscriptionFromAPI(apiPayment.DangKyGoi) : null)
  };
};

export const mapPaymentToAPI = (payment) => {
  if (!payment) return null;
  
  return {
    MaNguoiDung: payment.userId,
    MaDangKy: payment.subscriptionId,
    MaGiaoDich: payment.transactionId,
    TenGoiDichVu: payment.planName,
    LoaiGoi: payment.planType,
    SoTien: payment.amount,
    DonViTien: payment.currency,
    PhuongThucThanhToan: payment.paymentMethod,
    TrangThai: payment.status,
    DiaChiIP: payment.ipAddress,
    ThongTinTrinh: payment.userAgent,
    GhiChu: payment.notes
  };
};

// ==================== NOTIFICATION MAPPING ====================
export const mapNotificationFromAPI = (apiNotification) => {
  if (!apiNotification) return null;
  
  return {
    id: apiNotification.MaThongBao,
    userId: apiNotification.MaNguoiDung,
    title: apiNotification.TieuDe,
    content: apiNotification.NoiDung,
    description: apiNotification.MoTa,
    type: apiNotification.LoaiThongBao,
    status: apiNotification.TrangThai,
    scheduledTime: apiNotification.ThoiGianHenGui,
    sentTime: apiNotification.ThoiGianGui,
    metadata: apiNotification.DuLieuBoSung,
    isRead: apiNotification.DaDoc,
    readAt: apiNotification.NgayDoc,
    priority: apiNotification.DoUuTien,
    relatedType: apiNotification.LoaiLienQuan,
    relatedId: apiNotification.MaLienQuan,
    icon: apiNotification.BieuTuong,
    color: apiNotification.Mau,
    actionUrl: apiNotification.DuongDanHanhDong,
    createdAt: apiNotification.NgayTao,
    updatedAt: apiNotification.NgayCapNhat
  };
};

export const mapNotificationToAPI = (notification) => {
  if (!notification) return null;
  
  return {
    MaNguoiDung: notification.userId,
    TieuDe: notification.title,
    NoiDung: notification.content,
    MoTa: notification.description,
    LoaiThongBao: notification.type,
    TrangThai: notification.status,
    DoUuTien: notification.priority,
    LoaiLienQuan: notification.relatedType,
    MaLienQuan: notification.relatedId,
    BieuTuong: notification.icon,
    Mau: notification.color,
    DuongDanHanhDong: notification.actionUrl,
    DaDoc: notification.isRead
  };
};

// ==================== ACTIVITY LOG MAPPING ====================
export const mapActivityLogFromAPI = (apiLog) => {
  if (!apiLog) return null;
  
  return {
    id: apiLog.MaNhatKi,
    userId: apiLog.MaNguoiDung,
    action: apiLog.HanhDong,
    entityType: apiLog.LoaiDoiTuong,
    entityId: apiLog.MaDoiTuong,
    description: apiLog.MoTa,
    ipAddress: apiLog.DiaChiIP,
    userAgent: apiLog.ThongTinTrinh,
    metadata: apiLog.DuLieuBoSung,
    createdAt: apiLog.NgayTao
  };
};

// ==================== CATEGORY MAPPING ====================
export const mapCategoryFromAPI = (apiCategory) => {
  if (!apiCategory) return null;
  
  return {
    id: apiCategory.MaDanhMuc,
    name: apiCategory.TenDanhMuc,
    slug: apiCategory.Slug,
    description: apiCategory.MoTa,
    isActive: apiCategory.TrangThaiHoatDong,
    createdAt: apiCategory.NgayTao,
    updatedAt: apiCategory.NgayCapNhat
  };
};

export const mapCategoryToAPI = (category) => {
  if (!category) return null;
  
  return {
    TenDanhMuc: category.name,
    Slug: category.slug,
    MoTa: category.description,
    TrangThaiHoatDong: category.isActive
  };
};

// ==================== ARRAY MAPPING HELPERS ====================
export const mapArrayFromAPI = (array, mapper) => {
  if (!Array.isArray(array)) return [];
  return array.map(mapper).filter(item => item !== null);
};

export const mapArrayToAPI = (array, mapper) => {
  if (!Array.isArray(array)) return [];
  return array.map(mapper).filter(item => item !== null);
};

// ==================== PAGINATION MAPPING ====================
export const mapPaginationFromAPI = (apiPagination) => {
  if (!apiPagination) return null;
  
  return {
    total: apiPagination.total,
    page: apiPagination.page,
    limit: apiPagination.limit,
    totalPages: apiPagination.totalPages,
    unread: apiPagination.unread,
    read: apiPagination.read
  };
};

// ==================== API RESPONSE MAPPING ====================
export const mapAPIResponse = (response, dataMapper) => {
  if (!response) return null;
  
  return {
    success: response.success,
    message: response.message,
    data: dataMapper ? dataMapper(response.data) : response.data,
    pagination: response.pagination ? mapPaginationFromAPI(response.pagination) : null
  };
};

// ==================== BULK OPERATIONS ====================
export const mapMoviesFromAPI = (movies) => mapArrayFromAPI(movies, mapMovieFromAPI);
export const mapUsersFromAPI = (users) => mapArrayFromAPI(users, mapUserFromAPI);
export const mapEpisodesFromAPI = (episodes) => mapArrayFromAPI(episodes, mapEpisodeFromAPI);
export const mapCommentsFromAPI = (comments) => mapArrayFromAPI(comments, mapCommentFromAPI);
export const mapGenresFromAPI = (genres) => mapArrayFromAPI(genres, mapGenreFromAPI);
export const mapCountriesFromAPI = (countries) => mapArrayFromAPI(countries, mapCountryFromAPI);
export const mapActorsFromAPI = (actors) => mapArrayFromAPI(actors, mapActorFromAPI);
export const mapDirectorsFromAPI = (directors) => mapArrayFromAPI(directors, mapDirectorFromAPI);
export const mapFavoritesFromAPI = (favorites) => mapArrayFromAPI(favorites, mapFavoriteFromAPI);
export const mapWatchHistoryListFromAPI = (historyList) => mapArrayFromAPI(historyList, mapWatchHistoryFromAPI);
export const mapWatchLaterListFromAPI = (watchLaterList) => mapArrayFromAPI(watchLaterList, mapWatchLaterFromAPI);
export const mapPlansFromAPI = (plans) => mapArrayFromAPI(plans, mapPlanFromAPI);
export const mapSubscriptionsFromAPI = (subscriptions) => mapArrayFromAPI(subscriptions, mapSubscriptionFromAPI);
export const mapPaymentsFromAPI = (payments) => mapArrayFromAPI(payments, mapPaymentFromAPI);
export const mapNotificationsFromAPI = (notifications) => mapArrayFromAPI(notifications, mapNotificationFromAPI);

export default {
  // User
  mapUserFromAPI,
  mapUserToAPI,
  mapUsersFromAPI,
  
  // Movie
  mapMovieFromAPI,
  mapMovieToAPI,
  mapMoviesFromAPI,
  
  // Episode
  mapEpisodeFromAPI,
  mapEpisodeToAPI,
  mapEpisodesFromAPI,
  
  // Genre
  mapGenreFromAPI,
  mapGenreToAPI,
  mapGenresFromAPI,
  
  // Country
  mapCountryFromAPI,
  mapCountryToAPI,
  mapCountriesFromAPI,
  
  // Actor
  mapActorFromAPI,
  mapActorToAPI,
  mapActorsFromAPI,
  
  // Director
  mapDirectorFromAPI,
  mapDirectorToAPI,
  mapDirectorsFromAPI,
  
  // Comment
  mapCommentFromAPI,
  mapCommentToAPI,
  mapCommentsFromAPI,
  
  // Rating
  mapRatingFromAPI,
  mapRatingToAPI,
  
  // Watch History
  mapWatchHistoryFromAPI,
  mapWatchHistoryToAPI,
  mapWatchHistoryListFromAPI,
  
  // Favorite
  mapFavoriteFromAPI,
  mapFavoriteToAPI,
  mapFavoritesFromAPI,
  
  // Watch Later
  mapWatchLaterFromAPI,
  mapWatchLaterToAPI,
  mapWatchLaterListFromAPI,
  
  // Plan
  mapPlanFromAPI,
  mapPlanToAPI,
  mapPlansFromAPI,
  
  // Subscription
  mapSubscriptionFromAPI,
  mapSubscriptionToAPI,
  mapSubscriptionsFromAPI,
  
  // Payment
  mapPaymentFromAPI,
  mapPaymentToAPI,
  mapPaymentsFromAPI,
  
  // Notification
  mapNotificationFromAPI,
  mapNotificationToAPI,
  mapNotificationsFromAPI,
  
  // Activity Log
  mapActivityLogFromAPI,
  
  // Category
  mapCategoryFromAPI,
  mapCategoryToAPI,
  
  // Helpers
  mapArrayFromAPI,
  mapArrayToAPI,
  mapPaginationFromAPI,
  mapAPIResponse
};
