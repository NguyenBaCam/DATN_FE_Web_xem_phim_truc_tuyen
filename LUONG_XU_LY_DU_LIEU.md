# LUỒNG XỬ LÝ DỮ LIỆU - VAPHIM

## 📋 MỤC LỤC

1. [Tổng quan kiến trúc](#1-tổng-quan-kiến-trúc)
2. [Nguồn dữ liệu](#2-nguồn-dữ-liệu)
3. [Luồng xử lý từ API đến hiển thị](#3-luồng-xử-lý-từ-api-đến-hiển-thị)
4. [Tự động điền form từ TMDB](#4-tự-động-điền-form-từ-tmdb)
5. [Chuẩn hóa dữ liệu](#5-chuẩn-hóa-dữ-liệu)
6. [Các file quan trọng](#6-các-file-quan-trọng)

---

## 1. TỔNG QUAN KIẾN TRÚC

### Sơ đồ luồng dữ liệu

```
┌─────────────────────────────────────────────────────────────────┐
│                       NGUỒN DỮ LIỆU                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐         │
│  │   TMDB API  │    │  KKPhim API │    │  Backend DB │         │
│  │  (Metadata) │    │ (Streaming) │    │   (Local)   │         │
│  └──────┬──────┘    └──────┬──────┘    └──────┬──────┘         │
│         │                   │                   │                 │
└─────────┼───────────────────┼───────────────────┼─────────────────┘
          │                   │                   │
          ▼                   ▼                   ▼
┌─────────────────────────────────────────────────────────────────┐
│                     TẦNG API CLIENT                              │
├─────────────────────────────────────────────────────────────────┤
│  src/api/                                                         │
│  ├─ tmdbApi.js      - Gọi TMDB API (metadata, thông tin phim)   │
│  ├─ movieApi.js     - Gọi Backend + TMDB + KKPhim               │
│  └─ axiosClient.js  - Cấu hình Axios, xử lý token, interceptors │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                  TẦNG CHUẨN HÓA DỮ LIỆU                          │
├─────────────────────────────────────────────────────────────────┤
│  src/utils/                                                       │
│  ├─ movieIntegration.js  - Tích hợp nhiều nguồn (TMDB+KKPhim+DB)│
│  ├─ normalizeMovie.js    - Chuẩn hóa dữ liệu phim từ DB         │
│  └─ dataMapper.js        - Ánh xạ Tiếng Việt ↔ Tiếng Anh       │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                   TẦNG QUẢN LÝ STATE                             │
├─────────────────────────────────────────────────────────────────┤
│  src/store/                                                       │
│  ├─ slices/       - Redux slices (auth, movie, user...)         │
│  └─ thunks/       - Async actions (fetch data, update...)       │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    TẦNG COMPONENTS & PAGES                       │
├─────────────────────────────────────────────────────────────────┤
│  src/pages/          - Các trang (Home, Movie, Admin...)        │
│  src/components/     - Components tái sử dụng                    │
│  src/admin/pages/    - Trang quản trị (MovieCreateEditPage...)  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. NGUỒN DỮ LIỆU

### 2.1. TMDB API (The Movie Database)

**Mục đích**: Cung cấp metadata phim (thông tin chi tiết, poster, trailer, diễn viên...)

**Endpoint**: `https://api.themoviedb.org/3`

**Dữ liệu cung cấp**:

- ✅ Thông tin phim: title, overview, release_date, vote_average
- ✅ Hình ảnh: poster_path, backdrop_path
- ✅ Video: trailers, teasers
- ✅ Diễn viên: credits (cast, crew)
- ✅ Thể loại: genres
- ✅ Phim tương tự: similar movies, recommendations

**File xử lý**: `src/api/tmdbApi.js`

```javascript
// Ví dụ: Lấy chi tiết phim
const detail = await tmdbApi.getMovieDetail(movieId);
// Response: {title, overview, poster_path, backdrop_path, genres, credits...}
```

---

### 2.2. KKPhim API (PhimAPI.com)

**Mục đích**: Cung cấp link streaming (m3u8, embed) để phát phim

**Endpoint**: `https://phimapi.com` hoặc `https://phim.nguonc.com`

**Dữ liệu cung cấp**:

- ✅ Link streaming: m3u8_url, embed_url
- ✅ Danh sách tập phim (episodes) cho phim bộ
- ✅ Server phát (multiple servers)

**File xử lý**: `src/api/movieApi.js`, `src/utils/movieIntegration.js`

```javascript
// Ví dụ: Tìm phim theo TMDB ID
const stream = await movieApi.searchByTmdbId(tmdbId);
// Response: {episodes: [{server_name, server_data: [{name, link_embed}]}]}
```

---

### 2.3. Backend Database (Local)

**Mục đích**: Lưu trữ dữ liệu phim đã được admin thêm vào hệ thống

**Endpoint**: `http://localhost:5000/api` (hoặc server production)

**Dữ liệu cung cấp**:

- ✅ Phim đã lưu: movies, episodes
- ✅ User data: users, subscriptions
- ✅ Comments, ratings, favorites
- ✅ Watch history

**Đặc điểm**:

- Tên cột **Tiếng Việt** (MaPhim, TieuDe, TomTat...)
- Cần chuẩn hóa sang Tiếng Anh để frontend xử lý

**File xử lý**: `src/api/movieApi.js`, `src/api/axiosClient.js`

---

## 3. LUỒNG XỬ LÝ TỪ API ĐẾN HIỂN THỊ

### 3.1. Khi người dùng xem phim

#### **Bước 1: Component gọi API**

```javascript
// File: src/pages/Movie/MovieDetailPage.jsx
import { getMovieStreamingData } from "@/utils/movieIntegration";

const MovieDetailPage = () => {
  const { movieId } = useParams();

  useEffect(() => {
    const fetchMovie = async () => {
      // Gọi hàm tích hợp dữ liệu từ nhiều nguồn
      const data = await getMovieStreamingData(movieId, "movie", {
        source: "db", // Ưu tiên database nội bộ
        tmdbId: movieId,
      });

      setMovieData(data);
    };

    fetchMovie();
  }, [movieId]);
};
```

#### **Bước 2: Tích hợp dữ liệu từ nhiều nguồn**

```javascript
// File: src/utils/movieIntegration.js
export const getMovieStreamingData = async (
  movieId,
  mediaTypeHint,
  options = {}
) => {
  // 1. Kiểm tra Database nội bộ trước
  let dbMovie = await movieApi.getMovieByTmdbId(tmdbId);

  if (dbMovie) {
    // 2. Nếu có trong DB, lấy episodes từ DB
    let dbEpisodes = await movieApi.getEpisodesByMovie(dbMovie.id);

    // 3. Chuẩn hóa dữ liệu từ DB (Tiếng Việt -> Tiếng Anh)
    const normalizedMovie = normalizeDatabaseMovie(dbMovie);

    // 4. Trả về dữ liệu đã chuẩn hóa
    return {
      tmdbData: normalizedMovie,
      streamData: { episodes: dbEpisodes },
      hasStream: true,
      isDbMovie: true,
    };
  }

  // 5. Nếu không có trong DB, tìm trên TMDB + KKPhim
  const tmdbData = await movieApi.getMovieDetails(movieId);
  const streamData = await movieApi.searchByTmdbId(movieId);

  return {
    tmdbData,
    streamData,
    hasStream: !!streamData,
    isDbMovie: false,
  };
};
```

#### **Bước 3: Chuẩn hóa dữ liệu từ Database**

```javascript
// File: src/utils/normalizeMovie.js
export const normalizeDatabaseMovie = (movie) => {
  // Backend trả về: {MaPhim, TieuDe, TomTat, DuongDanPoster...}
  // Frontend cần: {id, title, overview, posterPath...}

  return {
    // Ánh xạ ID
    id: movie.MaPhim || movie.id,
    dbId: movie.MaPhim,
    tmdbId: movie.MaTMDB,

    // Ánh xạ tiêu đề
    title: movie.TieuDe || movie.title,
    originalTitle: movie.TieuDeGoc || movie.originalTitle,

    // Ánh xạ mô tả
    overview: movie.TomTat || movie.overview,

    // Ánh xạ đường dẫn ảnh
    posterPath: movie.DuongDanPoster || movie.posterPath,
    backdropPath: movie.DuongDanBackdrop || movie.backdropPath,

    // Ánh xạ đánh giá
    voteAverage: movie.DiemDanhGia || movie.voteAverage,
    voteCount: movie.SoLuotDanhGia || movie.voteCount,

    // ... các trường khác
  };
};
```

#### **Bước 4: Component nhận dữ liệu và hiển thị**

```javascript
// File: src/pages/Movie/MovieDetailPage.jsx
return (
  <div>
    <h1>{movieData.tmdbData.title}</h1>
    <img src={getTMDBImageURL(movieData.tmdbData.posterPath)} />
    <p>{movieData.tmdbData.overview}</p>

    {movieData.hasStream && (
      <VideoPlayer
        src={movieData.streamData.episodes[0].server_data[0].link_embed}
      />
    )}
  </div>
);
```

---

### 3.2. Sơ đồ chi tiết luồng dữ liệu

```
User xem phim
     │
     ▼
[MovieDetailPage Component]
     │
     ├─► getMovieStreamingData(movieId)
     │        │
     │        ├─► Kiểm tra Database nội bộ
     │        │        │
     │        │        ├─► Có trong DB?
     │        │        │    ├─► ✅ CÓ
     │        │        │    │    ├─► Lấy movie data
     │        │        │    │    ├─► Lấy episodes data
     │        │        │    │    ├─► normalizeDatabaseMovie()
     │        │        │    │    │    └─► Chuyển Tiếng Việt → Tiếng Anh
     │        │        │    │    └─► Trả về dữ liệu
     │        │        │    │
     │        │        │    └─► ❌ KHÔNG
     │        │        │         ├─► Gọi TMDB API
     │        │        │         │    └─► getMovieDetails(tmdbId)
     │        │        │         ├─► Gọi KKPhim API
     │        │        │         │    └─► searchByTmdbId(tmdbId)
     │        │        │         └─► Tích hợp 2 nguồn
     │        │        │
     │        └─────► Trả về dữ liệu đã tích hợp
     │
     ├─► Nhận dữ liệu
     │    ├─► tmdbData (metadata)
     │    ├─► streamData (episodes)
     │    └─► hasStream (boolean)
     │
     └─► Render UI
          ├─► Title, Poster, Overview
          └─► VideoPlayer (nếu có stream)
```

---

## 4. TỰ ĐỘNG ĐIỀN FORM TỪ TMDB

### 4.1. Mục đích

Giúp Admin nhanh chóng tạo phim mới bằng cách:

1. Tìm kiếm phim trên TMDB
2. Chọn phim từ kết quả
3. Hệ thống tự động điền thông tin vào form

### 4.2. Luồng xử lý

```
Admin vào trang Tạo phim
     │
     ▼
[MovieCreateEditPage Component]
     │
     ├─► Nhấn "Tìm kiếm TMDB"
     │        │
     │        ▼
     │   [Modal tìm kiếm mở]
     │        │
     │        ├─► Admin nhập tên phim
     │        ├─► Gọi API: movieApi.searchMovies(query)
     │        └─► Hiển thị kết quả
     │
     ├─► Admin chọn 1 phim
     │        │
     │        ▼
     │   handleSelectTmdbMovie(movie)
     │        │
     │        ├─► Xác định loại: movie hay tv?
     │        │
     │        ├─► Gọi API chi tiết:
     │        │    ├─► movieApi.getMovieDetails(id)  [nếu movie]
     │        │    └─► movieApi.getTVDetails(id)     [nếu tv]
     │        │
     │        ├─► Trích xuất dữ liệu:
     │        │    ├─► Title, Overview
     │        │    ├─► Genres (join thành string)
     │        │    ├─► Countries (join thành string)
     │        │    ├─► Actors (top 6, join)
     │        │    ├─► Directors (join)
     │        │    ├─► Vote Average
     │        │    ├─► Release Date
     │        │    └─► TMDB ID
     │        │
     │        └─► Cập nhật form: setFormData({...})
     │
     └─► Form được điền tự động
          ├─► Admin kiểm tra
          ├─► Bổ sung thủ công:
          │    ├─► Poster URL
          │    ├─► Backdrop URL
          │    └─► Trailer URL
          └─► Submit form
```

### 4.3. Code chi tiết

#### **File**: `src/admin/pages/MovieCreateEditPage.jsx`

```javascript
// 1. Tìm kiếm TMDB
const handleSearchTmdb = async () => {
  if (!tmdbSearchQuery.trim()) return;

  setSearchingTmdb(true);
  try {
    // Gọi API tìm kiếm
    const response = await movieApi.searchMovies(tmdbSearchQuery);
    const results = response?.data?.results || [];

    setTmdbResults(results);
  } catch (error) {
    console.error("TMDB search failed:", error);
    setTmdbResults([]);
  } finally {
    setSearchingTmdb(false);
  }
};

// 2. Chọn phim và tự động điền form
const handleSelectTmdbMovie = async (movie) => {
  try {
    // Xác định loại phim
    const isTV = movie.media_type === "tv" || (movie.name && !movie.title);

    // Gọi API chi tiết
    const detailRes = isTV
      ? await movieApi.getTVDetails(movie.id)
      : await movieApi.getMovieDetails(movie.id);

    const detail = detailRes?.data || detailRes || {};

    // Trích xuất thông tin
    const genres = (detail.genres || []).map((g) => g.name).join(", ");

    const countries = (detail.production_countries || [])
      .map((c) => c.name)
      .join(", ");

    const actors = (detail.credits?.cast || [])
      .slice(0, 6)
      .map((c) => c.name)
      .join(", ");

    const directors = (detail.credits?.crew || [])
      .filter((c) => c.job === "Director")
      .slice(0, 2)
      .map((c) => c.name)
      .join(", ");

    // Chuẩn hóa dữ liệu
    const title = detail.title || detail.name;
    const releaseDate = detail.release_date || detail.first_air_date;
    const movieType = isTV ? "series" : "single";

    // Cập nhật form
    setFormData((prev) => ({
      ...prev,
      title: title?.trim() || prev.title,
      overview: detail.overview?.trim() || prev.overview,
      voteAverage: detail.vote_average || prev.voteAverage,
      releaseDate: releaseDate || prev.releaseDate,
      type: movieType,
      genres: genres?.trim() || prev.genres,
      countries: countries?.trim() || prev.countries,
      actors: actors?.trim() || prev.actors,
      director: directors?.trim() || prev.director,
      language: detail.original_language || prev.language,
      tmdbId: detail.id || movie.id || prev.tmdbId,
      // Giữ nguyên các trường cần admin tự điền
      posterPath: prev.posterPath,
      backdropPath: prev.backdropPath,
      trailerUrl: prev.trailerUrl,
    }));

    setShowTmdbModal(false);
    alert("✓ Đã tự động điền thông tin từ TMDB");
  } catch (error) {
    console.error("Auto-fill failed:", error);
    // Có xử lý fallback nếu lỗi
  }
};
```

---

## 5. CHUẨN HÓA DỮ LIỆU

### 5.1. Vấn đề

- **Backend**: Sử dụng tên cột **Tiếng Việt** trong Database
  - Ví dụ: `MaPhim`, `TieuDe`, `TomTat`, `DuongDanPoster`...
- **Frontend**: Sử dụng tên **Tiếng Anh** theo chuẩn JavaScript
  - Ví dụ: `id`, `title`, `overview`, `posterPath`...

### 5.2. Giải pháp: Data Mapper

#### **5.2.1. Mapper: Backend → Frontend**

```javascript
// File: src/utils/dataMapper.js
export const mapMovieFromAPI = (apiMovie) => {
  return {
    // Tiếng Việt → Tiếng Anh
    id: apiMovie.MaPhim,
    tmdbId: apiMovie.MaTMDB,
    title: apiMovie.TieuDe,
    originalTitle: apiMovie.TieuDeGoc,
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
    // ... các trường khác
  };
};
```

#### **5.2.2. Mapper: Frontend → Backend**

```javascript
// File: src/utils/dataMapper.js
export const mapMovieToAPI = (movie) => {
  return {
    // Tiếng Anh → Tiếng Việt
    MaTMDB: movie.tmdbId,
    TieuDe: movie.title,
    TieuDeGoc: movie.originalTitle,
    TomTat: movie.overview,
    DuongDanPoster: movie.posterPath,
    DuongDanBackdrop: movie.backdropPath,
    DuongDanTrailer: movie.trailerUrl,
    NgayPhatHanh: movie.releaseDate,
    ThoiLuong: movie.runtime,
    DiemDanhGia: movie.voteAverage,
    SoLuotDanhGia: movie.voteCount,
    DoPhoBien: movie.popularity,
    SoLuotXem: movie.viewCount,
    LoaiPhim: movie.type,
    TrangThai: movie.status,
    NgonNgu: movie.language,
    TrangThaiHoatDong: movie.isActive,
    // ... các trường khác
  };
};
```

#### **5.2.3. Normalize: Hỗ trợ cả 2 định dạng**

```javascript
// File: src/utils/normalizeMovie.js
export const normalizeDatabaseMovie = (movie) => {
  // Tạo object với CẢ 2 định dạng
  // Giúp code hoạt động dù Backend trả về định dạng nào

  return {
    // Tiếng Anh (ưu tiên)
    id: movie.id || movie.MaPhim,
    title: movie.title || movie.TieuDe,
    overview: movie.overview || movie.TomTat,
    posterPath: movie.posterPath || movie.DuongDanPoster,

    // Tiếng Việt (backup)
    MaPhim: movie.MaPhim || movie.id,
    TieuDe: movie.TieuDe || movie.title,
    TomTat: movie.TomTat || movie.overview,
    DuongDanPoster: movie.DuongDanPoster || movie.posterPath,

    // ... tương tự cho tất cả các trường
  };
};
```

### 5.3. Bảng ánh xạ đầy đủ

| Backend (Tiếng Việt) | Frontend (Tiếng Anh) | Kiểu dữ liệu | Mô tả                |
| -------------------- | -------------------- | ------------ | -------------------- |
| `MaPhim`             | `id`, `dbId`         | number       | ID phim trong DB     |
| `MaTMDB`             | `tmdbId`             | number       | TMDB ID              |
| `TieuDe`             | `title`              | string       | Tiêu đề phim         |
| `TieuDeGoc`          | `originalTitle`      | string       | Tiêu đề gốc          |
| `TomTat`             | `overview`           | string       | Mô tả phim           |
| `DuongDanPoster`     | `posterPath`         | string       | URL poster           |
| `DuongDanBackdrop`   | `backdropPath`       | string       | URL backdrop         |
| `DuongDanTrailer`    | `trailerUrl`         | string       | URL trailer          |
| `NgayPhatHanh`       | `releaseDate`        | date         | Ngày phát hành       |
| `ThoiLuong`          | `runtime`            | number       | Thời lượng (phút)    |
| `DiemDanhGia`        | `voteAverage`        | number       | Điểm đánh giá        |
| `SoLuotDanhGia`      | `voteCount`          | number       | Số lượt đánh giá     |
| `DoPhoBien`          | `popularity`         | number       | Độ phổ biến          |
| `SoLuotXem`          | `viewCount`          | number       | Số lượt xem          |
| `LoaiPhim`           | `type`               | string       | Loại (single/series) |
| `TrangThai`          | `status`             | string       | Trạng thái           |
| `NgonNgu`            | `language`           | string       | Ngôn ngữ             |
| `TrangThaiHoatDong`  | `isActive`           | boolean      | Đang hoạt động?      |
| `LinkEmbed`          | `embedUrl`           | string       | Link embed video     |
| `NgayTao`            | `createdAt`          | datetime     | Ngày tạo             |
| `NgayCapNhat`        | `updatedAt`          | datetime     | Ngày cập nhật        |

---

## 6. CÁC FILE QUAN TRỌNG

### 6.1. API Layer

#### **`src/api/tmdbApi.js`**

- Gọi TMDB API để lấy metadata phim
- Các hàm: `getTrending()`, `getPopular()`, `getMovieDetail()`, `searchMovies()`...

#### **`src/api/movieApi.js`**

- Tích hợp gọi nhiều API: TMDB + KKPhim + Backend
- Các hàm: `getMovieDetails()`, `searchMovies()`, `getMovieByTmdbId()`...

#### **`src/api/axiosClient.js`**

- Cấu hình Axios instances
- Xử lý interceptors (token, error handling)
- Tự động chuẩn hóa response

---

### 6.2. Data Processing Layer

#### **`src/utils/movieIntegration.js`**

- **Hàm chính**: `getMovieStreamingData()`
- Tích hợp dữ liệu từ 3 nguồn: TMDB + KKPhim + Database
- Quyết định ưu tiên nguồn nào
- Trả về dữ liệu đã tích hợp sẵn sàng hiển thị

#### **`src/utils/normalizeMovie.js`**

- **Hàm chính**: `normalizeDatabaseMovie()`
- Chuẩn hóa dữ liệu từ Database (Tiếng Việt → Tiếng Anh)
- Hỗ trợ cả 2 định dạng để code linh hoạt

#### **`src/utils/dataMapper.js`**

- **Các hàm**: `mapXxxFromAPI()`, `mapXxxToAPI()`
- Ánh xạ dữ liệu 2 chiều: Backend ↔ Frontend
- Hỗ trợ nhiều entity: User, Movie, Episode, Comment...

---

### 6.3. UI Layer

#### **`src/pages/Movie/MovieDetailPage.jsx`**

- Hiển thị chi tiết phim
- Gọi `getMovieStreamingData()` để lấy dữ liệu
- Render poster, overview, video player...

#### **`src/admin/pages/MovieCreateEditPage.jsx`**

- Trang Admin tạo/sửa phim
- **Tính năng nổi bật**: Tự động điền form từ TMDB
- Quản lý episodes cho phim bộ
- Đồng bộ episodes từ KKPhim

---

### 6.4. Components

#### **`src/components/movie/VideoPlayer/VideoPlayer.jsx`**

- Component phát video
- Hỗ trợ HLS streaming
- Chọn chất lượng, điều khiển phát

#### **`src/components/movie/MovieCard/MovieCard.jsx`**

- Hiển thị thẻ phim trong danh sách
- Hiển thị poster, title, rating

---

## 7. QUY TRÌNH ĐẦY ĐỦ: TỪ ADMIN TẠO PHIM ĐẾN USER XEM PHIM

```
┌─────────────────────────────────────────────────────────────────┐
│ BƯỚC 1: ADMIN TẠO PHIM MỚI                                       │
└─────────────────────────────────────────────────────────────────┘
Admin vào /admin/movies/create
    │
    ├─► Tìm kiếm phim trên TMDB
    │   └─► Chọn phim → Tự động điền form
    │
    ├─► Bổ sung thông tin:
    │   ├─► Poster URL (nếu cần)
    │   ├─► Backdrop URL (nếu cần)
    │   ├─► Trailer URL
    │   ├─► KKPhim Slug (để lấy streaming)
    │   └─► Link Embed (nếu có sẵn)
    │
    └─► Submit form
        └─► POST /api/admin/movies
            └─► Lưu vào Database (tên cột Tiếng Việt)

┌─────────────────────────────────────────────────────────────────┐
│ BƯỚC 2: ADMIN THÊM EPISODES (Nếu phim bộ)                        │
└─────────────────────────────────────────────────────────────────┘
    │
    ├─► Nhập KKPhim Slug
    ├─► Nhấn "Đồng bộ tập phim"
    └─► POST /api/admin/episodes/{movieId}/sync-kkphim1
        └─► Backend lấy episodes từ KKPhim
            └─► Lưu vào Database

┌─────────────────────────────────────────────────────────────────┐
│ BƯỚC 3: USER XEM PHIM                                            │
└─────────────────────────────────────────────────────────────────┘
User vào /movie/{movieId}
    │
    ├─► Component: MovieDetailPage
    │
    ├─► Gọi: getMovieStreamingData(movieId)
    │   │
    │   ├─► Kiểm tra Database nội bộ
    │   │   └─► Có? → Lấy data + episodes
    │   │       └─► normalizeDatabaseMovie() (Việt → Anh)
    │   │
    │   ├─► Không có? → Gọi TMDB + KKPhim
    │   │   ├─► TMDB: Metadata
    │   │   └─► KKPhim: Streaming
    │   │
    │   └─► Trả về: {tmdbData, streamData, hasStream}
    │
    └─► Hiển thị:
        ├─► Poster (từ tmdbData.posterPath)
        ├─► Title, Overview (từ tmdbData)
        └─► VideoPlayer (từ streamData.episodes)
```

---

## 8. LƯU Ý QUAN TRỌNG

### 8.1. Về API Response

- TMDB API: Response trực tiếp là object, không wrap trong `.data`
- Backend API: Response có cấu trúc `{success, data, message}`
- Cần xử lý unwrap response linh hoạt

### 8.2. Về Chuẩn hóa dữ liệu

- Luôn hỗ trợ CẢ 2 định dạng (Tiếng Việt + Tiếng Anh)
- Ưu tiên Tiếng Anh khi truy cập từ code
- Giữ Tiếng Việt để tương thích với Backend

### 8.3. Về Performance

- Cache dữ liệu từ TMDB (sử dụng Redux store)
- Ưu tiên Database nội bộ trước khi gọi external API
- Lazy load images, episodes

### 8.4. Về Error Handling

- Luôn có fallback khi API thất bại
- Hiển thị thông báo lỗi thân thiện cho user
- Log chi tiết trong console để debug

---

## 9. KẾT LUẬN

Hệ thống VaPhim sử dụng kiến trúc **phân tầng rõ ràng** và **tích hợp đa nguồn dữ liệu**:

1. **API Layer**: Giao tiếp với external APIs (TMDB, KKPhim) và Backend
2. **Data Processing Layer**: Chuẩn hóa, ánh xạ, tích hợp dữ liệu
3. **State Management**: Quản lý state với Redux
4. **UI Layer**: Components và Pages hiển thị dữ liệu

**Ưu điểm**:

- ✅ Dễ bảo trì: Mỗi layer có trách nhiệm riêng
- ✅ Linh hoạt: Hỗ trợ nhiều nguồn dữ liệu
- ✅ Tái sử dụng: Data mapper, normalizer dùng chung
- ✅ Mở rộng: Dễ thêm nguồn dữ liệu mới

**Lưu ý khi phát triển**:

- Luôn chuẩn hóa dữ liệu sau khi nhận từ API
- Comment rõ ràng về nguồn dữ liệu và format
- Test kỹ với nhiều trường hợp: có/không có trong DB, lỗi API...

---

**Tài liệu này được tạo tự động bởi GitHub Copilot**  
Cập nhật lần cuối: 15/01/2026
