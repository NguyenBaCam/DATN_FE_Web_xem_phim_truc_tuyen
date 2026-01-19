/**
 * Normalize data từ backend Vietnamese schema sang format frontend mong đợi
 * Backend trả về field names tiếng Việt, cần normalize sang English để frontend sử dụng
 */

/**
 * Normalize User data
 * Vietnamese fields: MaNguoiDung, Email, HoTen, MatKhau, VaiTro, AnhDaiDien, SoDienThoai, TrangThaiHoatDong
 */
export const normalizeUser = (user) => {
  if (!user) return null;

  return {
    ...user,
    // ID mapping
    id: user.id || user.MaNguoiDung,
    MaNguoiDung: user.MaNguoiDung || user.id,
    
    // Email (same in both)
    email: user.email || user.Email,
    Email: user.Email || user.email,
    
    // Full name - Vietnamese: HoTen
    fullName: user.fullName || user.HoTen || user.name,
    HoTen: user.HoTen || user.fullName || user.name,
    name: user.name || user.fullName || user.HoTen,
    
    // Username fallback to email or fullName
    username: user.username || user.HoTen || user.Email?.split('@')[0],
    
    // Phone - Vietnamese: SoDienThoai
    phone: user.phone || user.SoDienThoai,
    SoDienThoai: user.SoDienThoai || user.phone,
    
    // Avatar - Vietnamese: AnhDaiDien
    avatar: user.avatar || user.AnhDaiDien,
    AnhDaiDien: user.AnhDaiDien || user.avatar,
    
    // Role - Vietnamese: VaiTro
    role: user.role || user.VaiTro,
    VaiTro: user.VaiTro || user.role,
    
    // Status - Vietnamese: TrangThaiHoatDong
    isActive: user.isActive ?? user.TrangThaiHoatDong ?? true,
    TrangThaiHoatDong: user.TrangThaiHoatDong ?? user.isActive ?? true,
    
    // Subscription status - Vietnamese: TrangThaiDangKy
    subscriptionStatus: user.subscriptionStatus || user.TrangThaiDangKy || 'free',
    TrangThaiDangKy: user.TrangThaiDangKy || user.subscriptionStatus || 'free',
    
    // Subscription end date - Vietnamese: NgayKetThucDangKy
    subscriptionEndDate: user.subscriptionEndDate || user.NgayKetThucDangKy,
    NgayKetThucDangKy: user.NgayKetThucDangKy || user.subscriptionEndDate,
    
    // Email verification - Vietnamese: EmailDaXacThuc
    emailVerified: user.emailVerified ?? user.EmailDaXacThuc ?? false,
    EmailDaXacThuc: user.EmailDaXacThuc ?? user.emailVerified ?? false,
    
    // Timestamps - Vietnamese: NgayTao, NgayCapNhat
    createdAt: user.createdAt || user.NgayTao,
    NgayTao: user.NgayTao || user.createdAt,
    updatedAt: user.updatedAt || user.NgayCapNhat,
    NgayCapNhat: user.NgayCapNhat || user.updatedAt,
  };
};

/**
 * Normalize Genre data
 * Vietnamese fields: MaTheLoai, TenTheLoai, Slug, MaTMDB
 */
export const normalizeGenre = (genre) => {
  if (!genre) return null;

  return {
    ...genre,
    id: genre.id || genre.MaTheLoai,
    MaTheLoai: genre.MaTheLoai || genre.id,
    
    name: genre.name || genre.TenTheLoai,
    TenTheLoai: genre.TenTheLoai || genre.name,
    
    slug: genre.slug || genre.Slug,
    Slug: genre.Slug || genre.slug,
    
    tmdbId: genre.tmdbId || genre.MaTMDB,
    MaTMDB: genre.MaTMDB || genre.tmdbId,
  };
};

/**
 * Normalize Episode data
 * Vietnamese fields: MaTapPhim, MaPhim, TieuDe, SoMua, SoTapPhim, ThoiLuong, LinkEmbed, NguonPhim
 */
export const normalizeEpisode = (episode) => {
  if (!episode) return null;

  return {
    ...episode,
    // ID mapping
    id: episode.id || episode.MaTapPhim,
    MaTapPhim: episode.MaTapPhim || episode.id,
    
    movieId: episode.movieId || episode.MaPhim,
    MaPhim: episode.MaPhim || episode.movieId,
    
    // Title - Vietnamese: TieuDe
    title: episode.title || episode.TieuDe,
    TieuDe: episode.TieuDe || episode.title,
    
    // Season/Episode numbers - Vietnamese: SoMua, SoTapPhim
    seasonNumber: episode.seasonNumber || episode.SoMua,
    SoMua: episode.SoMua || episode.seasonNumber,
    
    episodeNumber: episode.episodeNumber || episode.SoTapPhim,
    SoTapPhim: episode.SoTapPhim || episode.episodeNumber,
    
    // Duration - Vietnamese: ThoiLuong
    duration: episode.duration || episode.ThoiLuong,
    ThoiLuong: episode.ThoiLuong || episode.duration,
    
    // Embed URL - Vietnamese: LinkEmbed
    embedUrl: episode.embedUrl || episode.LinkEmbed,
    LinkEmbed: episode.LinkEmbed || episode.embedUrl,
    
    // Source - Vietnamese: NguonPhim
    source: episode.source || episode.NguonPhim,
    NguonPhim: episode.NguonPhim || episode.source,
    
    // Status - Vietnamese: TrangThaiHoatDong
    isActive: episode.isActive ?? episode.TrangThaiHoatDong ?? true,
    TrangThaiHoatDong: episode.TrangThaiHoatDong ?? episode.isActive ?? true,
  };
};

/**
 * Normalize Plan data
 * Vietnamese fields: MaGoiDichVu, LoaiGoi, TenGoi, GiaTien, ThoiHan, MoTa, TinhNang
 */
export const normalizePlan = (plan) => {
  if (!plan) return null;

  // Parse features if it's a JSON string
  let features = plan.features || plan.TinhNang || [];
  if (typeof features === 'string') {
    try {
      features = JSON.parse(features);
    } catch (e) {
      features = [];
    }
  }

  return {
    ...plan,
    // ID mapping
    id: plan.id || plan.MaGoiDichVu,
    MaGoiDichVu: plan.MaGoiDichVu || plan.id,
    
    // Plan type - Vietnamese: LoaiGoi
    planType: plan.planType || plan.LoaiGoi,
    LoaiGoi: plan.LoaiGoi || plan.planType,
    
    // Name - Vietnamese: TenGoi
    name: plan.name || plan.TenGoi,
    TenGoi: plan.TenGoi || plan.name,
    
    // Price - Vietnamese: GiaTien
    price: plan.price ?? plan.GiaTien ?? 0,
    GiaTien: plan.GiaTien ?? plan.price ?? 0,
    
    // Duration - Vietnamese: ThoiHan
    duration: plan.duration ?? plan.ThoiHan ?? 30,
    ThoiHan: plan.ThoiHan ?? plan.duration ?? 30,
    
    // Description - Vietnamese: MoTa
    description: plan.description || plan.MoTa,
    MoTa: plan.MoTa || plan.description,
    
    // Features - Vietnamese: TinhNang
    features: features,
    TinhNang: features,
    
    // Display order - Vietnamese: ThuTuHienThi
    displayOrder: plan.displayOrder ?? plan.ThuTuHienThi ?? 0,
    ThuTuHienThi: plan.ThuTuHienThi ?? plan.displayOrder ?? 0,
    
    // Popular flag - Vietnamese: PhoBien
    isPopular: plan.isPopular ?? plan.PhoBien ?? false,
    PhoBien: plan.PhoBien ?? plan.isPopular ?? false,
  };
};

/**
 * Normalize Comment data
 * Vietnamese fields: MaBinhLuan, MaNguoiDung, MaPhim, NoiDung, MaBinhLuanCha
 */
export const normalizeComment = (comment) => {
  if (!comment) return null;

  return {
    ...comment,
    // ID mapping
    id: comment.id || comment.MaBinhLuan,
    MaBinhLuan: comment.MaBinhLuan || comment.id,
    
    userId: comment.userId || comment.MaNguoiDung,
    MaNguoiDung: comment.MaNguoiDung || comment.userId,
    
    movieId: comment.movieId || comment.MaPhim,
    MaPhim: comment.MaPhim || comment.movieId,
    
    // Content - Vietnamese: NoiDung
    content: comment.content || comment.NoiDung,
    NoiDung: comment.NoiDung || comment.content,
    
    // Parent comment - Vietnamese: MaBinhLuanCha
    parentCommentId: comment.parentCommentId || comment.MaBinhLuanCha,
    MaBinhLuanCha: comment.MaBinhLuanCha || comment.parentCommentId,
    
    // Normalize nested user if exists
    user: comment.user || comment.NguoiDung ? normalizeUser(comment.user || comment.NguoiDung) : null,
    NguoiDung: comment.NguoiDung || comment.user ? normalizeUser(comment.NguoiDung || comment.user) : null,
    
    // Timestamps
    createdAt: comment.createdAt || comment.NgayTao,
    NgayTao: comment.NgayTao || comment.createdAt,
  };
};

/**
 * Normalize array of items
 */
export const normalizeArray = (items, normalizeFunc) => {
  if (!Array.isArray(items)) return [];
  return items.map(item => normalizeFunc(item)).filter(Boolean);
};

/**
 * Normalize response data based on type
 */
export const normalizeResponse = (response, type = 'auto') => {
  if (!response) return response;

  // Handle paginated response
  if (response.data && response.pagination) {
    return {
      ...response,
      data: normalizeArray(response.data, getNormalizerForType(type)),
    };
  }

  // Handle single item
  const normalizer = getNormalizerForType(type);
  return normalizer(response);
};

/**
 * Get normalizer function for type
 */
const getNormalizerForType = (type) => {
  switch (type) {
    case 'user':
      return normalizeUser;
    case 'movie':
      return require('./normalizeMovie').normalizeDatabaseMovie;
    case 'genre':
      return normalizeGenre;
    case 'episode':
      return normalizeEpisode;
    case 'plan':
      return normalizePlan;
    case 'comment':
      return normalizeComment;
    default:
      return (data) => data; // No normalization
  }
};

/**
 * Normalize Notification data
 * Vietnamese fields: MaThongBao, MaNguoiDung, TieuDe, NoiDung, MoTa, LoaiThongBao, TrangThai, DaDoc
 */
export const normalizeNotification = (notification) => {
  if (!notification) return null;

  return {
    ...notification,
    // ID mapping
    id: notification.id || notification.MaThongBao,
    MaThongBao: notification.MaThongBao || notification.id,
    
    // User ID
    userId: notification.userId || notification.MaNguoiDung,
    MaNguoiDung: notification.MaNguoiDung || notification.userId,
    
    // Title - Vietnamese: TieuDe
    title: notification.title || notification.TieuDe,
    TieuDe: notification.TieuDe || notification.title,
    
    // Message - Vietnamese: NoiDung
    message: notification.message || notification.NoiDung,
    NoiDung: notification.NoiDung || notification.message,
    
    // Description - Vietnamese: MoTa
    description: notification.description || notification.MoTa,
    MoTa: notification.MoTa || notification.description,
    
    // Type - Vietnamese: LoaiThongBao
    type: notification.type || notification.LoaiThongBao,
    LoaiThongBao: notification.LoaiThongBao || notification.type,
    
    // Status - Vietnamese: TrangThai
    status: notification.status || notification.TrangThai,
    TrangThai: notification.TrangThai || notification.status,
    
    // Read status - Vietnamese: DaDoc
    isRead: notification.isRead ?? notification.DaDoc ?? false,
    DaDoc: notification.DaDoc ?? notification.isRead ?? false,
    
    // Priority - Vietnamese: DoUuTien
    priority: notification.priority || notification.DoUuTien,
    DoUuTien: notification.DoUuTien || notification.priority,
    
    // Related type - Vietnamese: LoaiLienQuan
    relatedType: notification.relatedType || notification.LoaiLienQuan,
    LoaiLienQuan: notification.LoaiLienQuan || notification.relatedType,
    
    // Related ID - Vietnamese: MaLienQuan
    relatedId: notification.relatedId || notification.MaLienQuan,
    MaLienQuan: notification.MaLienQuan || notification.relatedId,
    
    // Icon - Vietnamese: BieuTuong
    icon: notification.icon || notification.BieuTuong,
    BieuTuong: notification.BieuTuong || notification.icon,
    
    // Color - Vietnamese: Mau
    color: notification.color || notification.Mau,
    Mau: notification.Mau || notification.color,
    
    // Action URL - Vietnamese: DuongDanHanhDong
    actionUrl: notification.actionUrl || notification.DuongDanHanhDong,
    DuongDanHanhDong: notification.DuongDanHanhDong || notification.actionUrl,
    
    // Additional data - Vietnamese: DuLieuBoSung
    additionalData: notification.additionalData || notification.DuLieuBoSung,
    DuLieuBoSung: notification.DuLieuBoSung || notification.additionalData,
    
    // Timestamps - Vietnamese: NgayTao, NgayCapNhat, NgayDoc, ThoiGianGui
    createdAt: notification.createdAt || notification.NgayTao,
    NgayTao: notification.NgayTao || notification.createdAt,
    updatedAt: notification.updatedAt || notification.NgayCapNhat,
    NgayCapNhat: notification.NgayCapNhat || notification.updatedAt,
    readAt: notification.readAt || notification.NgayDoc,
    NgayDoc: notification.NgayDoc || notification.readAt,
    sentAt: notification.sentAt || notification.ThoiGianGui,
    ThoiGianGui: notification.ThoiGianGui || notification.sentAt,
  };
};

export default {
  normalizeUser,
  normalizeGenre,
  normalizeEpisode,
  normalizePlan,
  normalizeComment,
  normalizeNotification,
  normalizeArray,
  normalizeResponse,
};
