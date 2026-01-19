# TÀI LIỆU CHỨC NĂNG CÁC FILE TRONG DỰ ÁN VAPHIM

## 📋 MỤC LỤC

1. [Cấu trúc thư mục tổng quan](#cấu-trúc-thư-mục-tổng-quan)
2. [API Layer - Giao tiếp với Backend](#api-layer)
3. [Utils Layer - Tiện ích xử lý dữ liệu](#utils-layer)
4. [Store Layer - Quản lý state](#store-layer)
5. [Components - Giao diện tái sử dụng](#components-layer)
6. [Pages - Các trang chính](#pages-layer)
7. [Admin - Quản trị hệ thống](#admin-layer)
8. [Hooks - Custom React Hooks](#hooks-layer)
9. [Context - React Context API](#context-layer)

---

## CẤU TRÚC THƯ MỤC TỔNG QUAN

```
src/
├── api/              # Tầng giao tiếp với API (Backend, TMDB, KKPhim)
├── utils/            # Tiện ích xử lý dữ liệu, chuẩn hóa
├── store/            # Redux store, slices, thunks
├── components/       # Components tái sử dụng
├── pages/            # Các trang chính của ứng dụng
├── admin/            # Trang quản trị
├── hooks/            # Custom React Hooks
├── context/          # React Context API
├── routes/           # Cấu hình routing
├── styles/           # CSS, Tailwind
└── assets/           # Hình ảnh, fonts, icons
```

---

## API LAYER

### 📄 `src/api/axiosClient.js`

**Chức năng chính**: Cấu hình Axios instances, xử lý interceptors, tự động chuẩn hóa response

**Các nhiệm vụ**:

#### 1. Tạo Axios instances cho các API khác nhau

```javascript
// Dòng 8-14: Tạo instance cho API chính (Backend)
const axiosClient = axios.create({
  baseURL: appConfig.api.baseURL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Dòng 270-275: Tạo instance cho TMDB API
export const tmdbClient = axios.create({
  baseURL: appConfig.api.tmdb.baseURL,
  timeout: 30000,
  params: {
    api_key: appConfig.api.tmdb.apiKey,
  },
});

// Dòng 288-291: Tạo instance cho KKPhim/OPhim API
export const ophimClient = axios.create({
  baseURL: appConfig.api.ophim.baseURL,
  timeout: 30000,
});
```

#### 2. Xử lý làm mới token tự động

```javascript
// Dòng 16-59: Quản lý refresh token queue
let isRefreshing = false;
let refreshQueue = [];

const refreshAccessToken = async () => {
  const refreshToken = storage.get(appConfig.storageKeys.refreshToken);
  // ... logic làm mới token
};
```

#### 3. Ánh xạ dữ liệu request từ English sang Vietnamese

```javascript
// Dòng 62-112: Hàm ánh xạ trường dữ liệu
const mapRequestBodyToVietnamese = (data, endpoint) => {
  // Ánh xạ các trường:
  // userId -> MaNguoiDung
  // movieId -> PhimId
  // title -> TieuDe
  // ...
};
```

#### 4. Request Interceptor - Thêm token vào header

```javascript
// Dòng 115-132: Interceptor cho mọi request
axiosClient.interceptors.request.use((config) => {
  // Lấy token và thêm vào Authorization header
  const token = storage.get(appConfig.storageKeys.token);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Ánh xạ tên trường sang Tiếng Việt
  if (config.data) {
    config.data = mapRequestBodyToVietnamese(config.data, config.url);
  }
  return config;
});
```

#### 5. Response Interceptor - Tự động chuẩn hóa dữ liệu

```javascript
// Dòng 135-179: Interceptor cho response
axiosClient.interceptors.response.use((response) => {
  // Tự động chuẩn hóa phim
  if (endpoint.includes("/movies")) {
    data.data.movies = normalizeArray(data.data.movies, normalizeDatabaseMovie);
  }

  // Tự động chuẩn hóa user
  if (endpoint.includes("/user") || endpoint.includes("/auth")) {
    data.data = normalizeUser(data.data);
  }
});
```

#### 6. Xử lý lỗi 401 và làm mới token

```javascript
// Dòng 180-252: Error interceptor xử lý 401
axiosClient.interceptors.response.use(
  null,
  async (error) => {
    if (error.response?.status === 401) {
      // Thử làm mới token
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const newToken = await refreshAccessToken();
          // Retry request với token mới
        }
      }
    }
  }
);
```

---

### 📄 `src/api/movieApi.js`

**Chức năng chính**: API endpoints cho phim - tích hợp TMDB, KKPhim, và Backend

**Các nhiệm vụ**:

#### 1. Gọi TMDB API

```javascript
// Dòng 11-46: Các hàm gọi TMDB
getTrending: (timeWindow = 'week', page = 1) => {
  return tmdbClient.get(`/trending/movie/${timeWindow}`, { params: { page } });
},

getMovieDetails: (MaPhim) => {
  return tmdbClient.get(`/movie/${MaPhim}`, {
    params: {
      append_to_response: 'videos,credits,similar,recommendations',
    },
  });
},
```

#### 2. Gọi Backend API cho phim

```javascript
// Dòng 102-157: Các hàm gọi Backend
getMoviesFromBackend: (params = {}) => {
  return axiosClient.get('/movies', { params });
},

getMovieDetail: (movieId) => {
  return axiosClient.get(`/movies/${movieId}`);
},

getMovieByTmdbId: (tmdbId) => {
  return axiosClient.get(`/movies/tmdb/${tmdbId}`);
},
```

#### 3. Tìm kiếm phim trên KKPhim

```javascript
// Dòng 239-268: Tìm kiếm và lấy phim từ KKPhim
searchByTmdbId: async (tmdbId, type = 'movie') => {
  const endpoint = `/tmdb/${type}/${tmdbId}`;
  const response = await ophimClient.get(endpoint);
  return response.data;
},

getMovieBySlug: async (slug) => {
  const endpoint = `/phim/${slug}`;
  const response = await ophimClient.get(endpoint);
  return response.data;
},
```

#### 4. Quản lý yêu thích, xem sau

```javascript
// Dòng 158-202: Favorites và Watch Later
getFavorites: (params = {}) => {
  return axiosClient.get('/favorites', { params });
},

addToFavorites: (movieData) => {
  return axiosClient.post('/favorites', movieData);
},

removeFromFavorites: (favoriteId) => {
  return axiosClient.delete(`/favorites/${favoriteId}`);
},
```

---

### 📄 `src/api/tmdbApi.js`

**Chức năng chính**: Wrapper chuyên biệt cho TMDB API với các endpoints được định nghĩa rõ ràng

**Các nhiệm vụ**:

#### 1. API cho phim lẻ (Movies)

```javascript
// Dòng 6-66: Các endpoint cho movies
getTrending: (page = 1) => {
  return tmdbClient.get(TMDB_ENDPOINTS.TRENDING, { params: { page } });
},

getMovieDetail: (id) => {
  return tmdbClient.get(TMDB_ENDPOINTS.MOVIE_DETAIL(id), {
    params: {
      append_to_response: 'credits,videos,similar,recommendations,images',
    }
  });
},
```

#### 2. API cho phim bộ (TV Shows)

```javascript
// Dòng 69-118: Các endpoint cho TV shows
getTVDetail: (id) => {
  return tmdbClient.get(TMDB_ENDPOINTS.TV_DETAIL(id), {
    params: {
      append_to_response: 'credits,videos,similar,recommendations,images',
    }
  });
},

getTVSeason: (id, season) => {
  return tmdbClient.get(TMDB_ENDPOINTS.TV_SEASON(id, season));
},
```

#### 3. Tìm kiếm

```javascript
// Dòng 120-140: Search endpoints
searchMovie: (query, page = 1) => {
  return tmdbClient.get(TMDB_ENDPOINTS.SEARCH_MOVIE, {
    params: { query, page }
  });
},

searchMulti: (query, page = 1) => {
  return tmdbClient.get(TMDB_ENDPOINTS.SEARCH_MULTI, {
    params: { query, page }
  });
},
```

---

### 📄 `src/api/authApi.js`

**Chức năng chính**: Xử lý authentication - đăng nhập, đăng ký, quên mật khẩu

```javascript
// Dòng 4-48: Các API auth
const authApi = {
  // Đăng nhập
  login: (credentials) => {
    return axiosClient.post("/auth/login", credentials);
  },

  // Đăng ký
  register: (userData) => {
    return axiosClient.post("/auth/register", userData);
  },

  // Làm mới token
  refreshToken: (refreshToken) => {
    return axiosClient.post("/auth/refresh-token", { refreshToken });
  },

  // Quên mật khẩu
  forgotPassword: (email) => {
    return axiosClient.post("/auth/forgot-password", { email });
  },

  // Reset mật khẩu
  resetPassword: (token, newPassword) => {
    return axiosClient.post("/auth/reset-password", { token, newPassword });
  },
};
```

---

## UTILS LAYER

### 📄 `src/utils/movieIntegration.js`

**Chức năng chính**: Tích hợp dữ liệu từ 3 nguồn: Database, TMDB, KKPhim

**Các nhiệm vụ**:

#### 1. Hàm tích hợp chính

```javascript
// Dòng 32-134: Hàm getMovieStreamingData - tích hợp đa nguồn
export const getMovieStreamingData = async (
  movieId,
  mediaTypeHint,
  options = {}
) => {
  // Bước 1: Kiểm tra Database nội bộ trước
  let dbMovie = await resolveDbMovieById(dbId || movieId);

  // Bước 2: Nếu không có, tìm theo TMDB ID
  if (!dbMovie) {
    dbMovie = await resolveDbMovieByTmdb(tmdbId);
  }

  // Bước 3: Lấy episodes từ Database
  if (dbMovie?.id) {
    dbEpisodes = await resolveDbEpisodes(dbMovie.id);
  }

  // Bước 4: Nếu có trong DB, trả về dữ liệu DB
  if (dbMovie && dbEpisodes.length > 0) {
    return {
      tmdbData: normalizeDatabaseMovie(dbMovie),
      streamData: { episodes: dbEpisodes },
      hasStream: true,
      isDbMovie: true,
    };
  }

  // Bước 5: Nếu không có trong DB, lấy từ TMDB + KKPhim
  const tmdbData = await movieApi.getMovieDetails(movieId);
  const streamData = await movieApi.searchByTmdbId(movieId);

  return {
    tmdbData,
    streamData,
    hasStream: !!streamData,
  };
};
```

---

### 📄 `src/utils/normalizeMovie.js`

**Chức năng chính**: Chuẩn hóa dữ liệu phim từ Database (Tiếng Việt → Tiếng Anh)

**Các nhiệm vụ**:

#### 1. Parse JSON fields

```javascript
// Dòng 14-26: Hàm parse JSON
const parseJsonField = (value, fallback = []) => {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim()) {
    try {
      return JSON.parse(value);
    } catch (error) {
      return fallback;
    }
  }
  return fallback;
};
```

#### 2. Chuẩn hóa toàn bộ object phim

```javascript
// Dòng 53-145: Hàm normalizeDatabaseMovie
export const normalizeDatabaseMovie = (movie) => {
  // Ánh xạ ID
  id: movie.id || movie.MaPhim || movie.dbId,
  dbId: movie.dbId || movie.id || movie.MaPhim,
  tmdbId: movie.tmdbId || movie.MaTMDB,

  // Ánh xạ tiêu đề
  title: movie.title || movie.TieuDe,
  TieuDe: movie.TieuDe || movie.title,

  // Ánh xạ mô tả
  overview: movie.overview || movie.TomTat,
  TomTat: movie.TomTat || movie.overview,

  // Parse genres và countries
  genres: parseJsonField(movie.genres || movie.DanhSachTheLoai),
  countries: parseJsonField(movie.countries || movie.DanhSachQuocGia),

  // ... tất cả các trường khác
};
```

---

### 📄 `src/utils/dataMapper.js`

**Chức năng chính**: Ánh xạ dữ liệu 2 chiều giữa Backend và Frontend

**Các nhiệm vụ**:

#### 1. User Mapper

```javascript
// Dòng 26-45: Map User từ API
export const mapUserFromAPI = (apiUser) => {
  return {
    id: apiUser.id || apiUser.MaNguoiDung,
    email: apiUser.email || apiUser.Email,
    fullName: apiUser.fullName || apiUser.HoTen,
    avatar: apiUser.avatar || apiUser.AnhDaiDien,
    role: apiUser.role || apiUser.VaiTro,
    // ... các trường khác
  };
};

// Dòng 47-63: Map User sang API
export const mapUserToAPI = (user) => {
  return {
    Email: user.email,
    MatKhau: user.password,
    HoTen: user.fullName,
    // ... các trường khác
  };
};
```

#### 2. Movie Mapper

```javascript
// Dòng 66-99: Map Movie từ API
export const mapMovieFromAPI = (apiMovie) => {
  return {
    id: apiMovie.MaPhim,
    tmdbId: apiMovie.MaTMDB,
    title: apiMovie.TieuDe,
    originalTitle: apiMovie.TieuDeGoc,
    posterPath: apiMovie.DuongDanPoster,
    // ... các trường khác
    genres: apiMovie.TheLoai?.map(mapGenreFromAPI),
    actors: apiMovie.DienVien?.map(mapActorFromAPI),
  };
};
```

#### 3. Các mapper khác

```javascript
// Dòng 143-180: Episode Mapper
export const mapEpisodeFromAPI = (apiEpisode) => {
  /* ... */
};

// Dòng 224-245: Comment Mapper
export const mapCommentFromAPI = (apiComment) => {
  /* ... */
};

// Dòng 289-315: Subscription Mapper
export const mapSubscriptionFromAPI = (apiSub) => {
  /* ... */
};

// Dòng 368-390: Genre, Country, Actor, Director Mappers
export const mapGenreFromAPI = (apiGenre) => {
  /* ... */
};
export const mapCountryFromAPI = (apiCountry) => {
  /* ... */
};
```

---

### 📄 `src/utils/activityLogger.js`

**Chức năng chính**: Ghi lại hoạt động người dùng, đồng bộ lên Backend

**Các nhiệm vụ**:

#### 1. Ghi log hoạt động

```javascript
// Dòng 27-65: Hàm logActivityEvent
export const logActivityEvent = (eventData, syncToBackend = false) => {
  const event = {
    id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    url: window.location.pathname,
    ...eventData,
    synced: false,
  };

  // Lưu vào localStorage
  localStorage.setItem(ACTIVITY_LOG_KEY, JSON.stringify(logsToStore));

  // Đồng bộ lên Backend nếu cần
  if (syncToBackend) {
    syncActivityToBackend([event]);
  }
};
```

#### 2. Đồng bộ logs lên Backend

```javascript
// Dòng 99-142: Hàm syncActivityToBackend
export const syncActivityToBackend = async (logsToSync = null) => {
  const logs = logsToSync || getUnsyncedActivityLogs();

  if (logs.length === 0) return;

  try {
    await fetch(`${baseUrl}${ACTIVITY_SYNC_ENDPOINT}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ events: logs }),
    });

    // Đánh dấu logs đã sync
    markLogsAsSynced(logs.map((l) => l.id));
  } catch (error) {
    console.error("Failed to sync activity logs:", error);
  }
};
```

---

### 📄 `src/utils/constants.js`

**Chức năng chính**: Định nghĩa các hằng số toàn cục

```javascript
// Dòng 1-48: API Routes
export const API_ROUTES = {
  AUTH: { LOGIN: "/auth/login", REGISTER: "/auth/register" /* ... */ },
  MOVIES: { LIST: "/movies", DETAIL: (id) => `/movies/${id}` /* ... */ },
  // ...
};

// Dòng 50-88: App Routes
export const ROUTES = {
  HOME: "/",
  MOVIES: "/movies",
  MOVIE_DETAIL: (id) => `/movie/${id}`,
  // ...
};

// Dòng 90-120: Movie Genres
export const GENRES = {
  ACTION: 28,
  COMEDY: 35,
  // ...
};

// Dòng 122-130: Sort Options
export const SORT_OPTIONS = [
  { value: "popularity.desc", label: "Phổ biến nhất" },
  // ...
];
```

---

## STORE LAYER

### 📄 `src/store/slices/authSlice.js`

**Chức năng chính**: Quản lý state authentication (Redux slice)

**Các nhiệm vụ**:

#### 1. Khởi tạo state từ storage

```javascript
// Dòng 16-51: Hàm initializeAuth
const initializeAuth = () => {
  const token = storage.get(config.storageKeys.token);
  const user = storage.get(config.storageKeys.user);

  // Kiểm tra token còn hợp lệ
  if (token && !isTokenExpired(token) && user) {
    return {
      isAuthenticated: true,
      user,
      token,
      // ...
    };
  }

  // Xóa dữ liệu không hợp lệ
  storage.remove(config.storageKeys.token);
  return { isAuthenticated: false /* ... */ };
};
```

#### 2. Reducers xử lý login/logout

```javascript
// Dòng 59-91: Login reducer
loginSuccess: (state, action) => {
  const { user, token, refreshToken } = action.payload;
  state.isAuthenticated = true;
  state.user = user;
  state.token = token;

  // Lưu vào sessionStorage
  storage.set(config.storageKeys.token, token);
  storage.set(config.storageKeys.user, user);
},

// Dòng 112-128: Logout reducer
logout: (state) => {
  state.isAuthenticated = false;
  state.user = null;
  state.token = null;

  // Xóa session
  storage.remove(config.storageKeys.token);
  storage.remove(config.storageKeys.user);
},
```

#### 3. Selectors

```javascript
// Dòng 172-202: Các selector functions
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectCurrentUser = (state) => state.auth.user;
export const selectUserRole = (state) => state.auth.user?.role || "guest";

export const selectHasSubscription = (state) => {
  const user = state.auth.user;
  const status = user.subscriptionStatus;
  const expiryDate = user.subscriptionEndDate;

  // Kiểm tra gói đăng ký còn hợp lệ
  return status === "premium" && new Date(expiryDate) > new Date();
};
```

---

### 📄 `src/store/slices/movieSlice.js`

**Chức năng chính**: Quản lý state movies (Redux slice)

**Các nhiệm vụ**:

#### 1. Khởi tạo state cho các loại phim

```javascript
// Dòng 4-103: Initial state
initialState: {
  trending: { data: [], loading: false, error: null },
  popular: { data: [], loading: false, error: null },
  topRated: { data: [], loading: false, error: null },
  nowPlaying: { data: [], loading: false, error: null },
  currentMovie: { data: null, loading: false, error: null },
  searchResults: { data: [], loading: false, error: null, query: '' },
  favorites: { data: [], loading: false, error: null },
  watchLater: { data: [], loading: false, error: null },
  watchHistory: { data: [], loading: false, error: null },
},
```

#### 2. Reducers cho từng loại phim

```javascript
// Dòng 105-258: Reducers
setTrendingLoading: (state, action) => {
  state.trending.loading = action.payload;
},
setTrendingData: (state, action) => {
  state.trending.data = action.payload;
  state.trending.loading = false;
},
// ... tương tự cho popular, topRated, nowPlaying, etc.
```

#### 3. Xử lý watch history

```javascript
// Dòng 310-329: Add to watch history
addToWatchHistoryLocal: (state, action) => {
  const movie = action.payload;
  const existing = state.watchHistory.data.findIndex(
    (m) => m.id === movie.id
  );

  if (existing !== -1) {
    // Cập nhật thời gian xem
    state.watchHistory.data[existing] = {
      ...movie,
      watchedAt: new Date().toISOString()
    };
  } else {
    // Thêm mới vào đầu danh sách
    state.watchHistory.data.unshift(movie);
  }

  // Giới hạn 50 items
  state.watchHistory.data = state.watchHistory.data.slice(0, 50);
},
```

---

### 📄 `src/store/thunks/movieThunks.js`

**Chức năng chính**: Async actions cho movies (Redux thunks)

**Các nhiệm vụ**:

#### 1. Fetch trending movies

```javascript
// Dòng 131-142: fetchTrendingMovies
export const fetchTrendingMovies =
  (timeWindow = "week") =>
  async (dispatch) => {
    dispatch(setTrendingLoading(true));
    try {
      const response = await movieApi.getTrending(timeWindow);
      dispatch(setTrendingData(response.results));
    } catch (error) {
      dispatch(setTrendingError(error.message));
      dispatch(
        showToast({ message: "Không thể tải phim xu hướng", type: "error" })
      );
    }
  };
```

#### 2. Fetch movie details với tích hợp đa nguồn

```javascript
// Dòng 227-292: fetchMovieDetails
export const fetchMovieDetails = (movieId) => async (dispatch) => {
  dispatch(setCurrentMovieLoading(true));
  try {
    // Bước 1: Kiểm tra Database nội bộ
    let dbMovie = null;
    try {
      const dbResponse = await movieApi.getMovieByTmdbId(movieId);
      dbMovie = dbResponse?.data;
    } catch (dbError) {
      console.log("Movie not in database, fetching from TMDB");
    }

    // Bước 2: Lấy từ TMDB
    const tmdbResponse = await movieApi.getMovieDetails(movieId);
    const tmdbData = tmdbResponse?.data || tmdbResponse;

    // Bước 3: Merge dữ liệu
    const mergedData = dbMovie
      ? { ...normalizeDatabaseMovie(dbMovie), ...tmdbData }
      : tmdbData;

    dispatch(setCurrentMovieData(mergedData));
  } catch (error) {
    dispatch(setCurrentMovieError(error.message));
  }
};
```

#### 3. Search movies

```javascript
// Dòng 313-326: searchMovies
export const searchMovies = (query) => async (dispatch) => {
  dispatch(setSearchLoading(true));
  dispatch(setSearchQuery(query));
  try {
    const response = await movieApi.searchMovies(query);
    dispatch(setSearchResults(response.results || []));
  } catch (error) {
    dispatch(setSearchError(error.message));
  }
};
```

---

### 📄 `src/store/thunks/authThunks.js`

**Chức năng chính**: Async actions cho authentication

**Các nhiệm vụ**:

#### 1. Login thunk

```javascript
// Dòng 14-47: login thunk
export const login = (credentials) => async (dispatch) => {
  dispatch(loginStart());
  try {
    const response = await authApi.login(credentials);
    const { user, token, refreshToken, accessToken } = response.data;

    // Chuẩn hóa token
    const finalToken = token || accessToken;

    // Dispatch login success
    dispatch(
      loginSuccess({
        user,
        token: finalToken,
        refreshToken,
      })
    );

    // Log activity
    logActivityEvent({
      action: "LOGIN",
      module: "AUTH",
      details: { email: user.email },
    });

    return { success: true, user };
  } catch (error) {
    dispatch(loginFailure(error.message));
    return { success: false, error: error.message };
  }
};
```

#### 2. Register thunk

```javascript
// Dòng 48-70: register thunk
export const register = (userData) => async (dispatch) => {
  dispatch(registerStart());
  try {
    const response = await authApi.register(userData);
    dispatch(registerSuccess());

    // Log activity
    logActivityEvent({
      action: "REGISTER",
      module: "AUTH",
      details: { email: userData.email },
    });

    return { success: true };
  } catch (error) {
    dispatch(registerFailure(error.message));
    return { success: false, error: error.message };
  }
};
```

---

## COMPONENTS LAYER

### 📄 `src/components/movie/VideoPlayer/VideoPlayer.jsx`

**Chức năng chính**: Component phát video với HLS, hỗ trợ chọn chất lượng

**Các nhiệm vụ**:

#### 1. Khởi tạo HLS player

```javascript
// Dòng 194-246: Setup HLS
useEffect(() => {
  const videoEl = videoRef.current;
  if (!videoEl || !src) return;

  const isHls = typeof src === "string" && src.includes(".m3u8");

  if (isHls) {
    // Safari hỗ trợ HLS tự nhiên
    if (videoEl.canPlayType("application/vnd.apple.mpegurl")) {
      videoEl.src = src;
    } else if (Hls.isSupported()) {
      // Sử dụng hls.js cho các browser khác
      const hls = new Hls({
        enableWorker: true,
        debug: false,
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) {
          // Xử lý lỗi HLS
        }
      });

      hls.loadSource(src);
      hls.attachMedia(videoEl);
      hlsRef.current = hls;
    }
  } else {
    videoEl.src = src;
  }
}, [src, initialTime]);
```

#### 2. Chọn chất lượng video

```javascript
// Dòng 157-167: Handle quality change
const handleQualityChange = (quality) => {
  setSelectedQuality(quality);
  setShowQualityMenu(false);

  // Thông báo về component cha
  if (onQualityChange) {
    onQualityChange(quality);
  }

  console.log(`📊 Đã chuyển chất lượng sang: ${quality}`);
};
```

#### 3. Điều khiển phát/tạm dừng

```javascript
// Dòng 50-60: Toggle play
const togglePlay = () => {
  if (!videoRef.current) return;

  if (isPlaying) {
    videoRef.current.pause();
  } else {
    videoRef.current.play();
  }
  setIsPlaying(!isPlaying);
};
```

---

### 📄 `src/components/movie/MovieCard/MovieCard.jsx`

**Chức năng chính**: Thẻ hiển thị thông tin phim trong danh sách

**Các nhiệm vụ**:

#### 1. Hiển thị poster và thông tin cơ bản

```javascript
// Dòng 15-60: Render movie card
return (
  <div className="movie-card group relative overflow-hidden rounded-lg">
    {/* Poster */}
    <Link to={`/movie/${movie.id}`}>
      <img
        src={getTMDBImageURL(movie.poster_path, "medium")}
        alt={movie.title}
        loading="lazy"
      />
    </Link>

    {/* Overlay với thông tin */}
    <div className="absolute inset-0 bg-gradient opacity-0 group-hover:opacity-100">
      <h3>{movie.title}</h3>
      <p>{movie.release_date}</p>
      <div className="rating">
        <Star /> {movie.vote_average}
      </div>
    </div>

    {/* Quick actions */}
    <div className="absolute top-2 right-2">
      <button onClick={handleAddToFavorites}>
        <Heart />
      </button>
    </div>
  </div>
);
```

---

### 📄 `src/components/common/Modal/Modal.jsx`

**Chức năng chính**: Component modal tái sử dụng

```javascript
// Dòng 8-45: Modal component
const Modal = ({ isOpen, onClose, title, children, size = "md" }) => {
  // Đóng modal khi nhấn ESC
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
    }

    return () => document.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button onClick={onClose}>×</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
};
```

---

## PAGES LAYER

### 📄 `src/pages/Home/HomePage.jsx`

**Chức năng chính**: Trang chủ hiển thị danh sách phim theo nhiều category

**Các nhiệm vụ**:

#### 1. Fetch nhiều loại phim khi mount

```javascript
// Dòng 24-88: useEffect fetch data
useEffect(() => {
  const fetchData = async () => {
    try {
      // Fetch trending
      dispatch(fetchTrendingMovies());

      // Fetch popular
      dispatch(fetchPopularMovies());

      // Fetch top rated
      dispatch(fetchTopRatedMovies());

      // Fetch by region
      dispatch(fetchUSMovies());
      dispatch(fetchKoreanMovies());
      dispatch(fetchJapaneseMovies());

      // Fetch latest from database
      const response = await movieApi.getMoviesFromBackend({
        limit: 20,
        sort: "-createdAt",
      });
      setLatestMovies(response.data.movies);
    } catch (error) {
      console.error("Failed to fetch home data:", error);
    }
  };

  fetchData();
}, [dispatch]);
```

#### 2. Render các slider

```javascript
// Dòng 100-150: Render sliders
return (
  <div className="home-page">
    {/* Hero Banner */}
    <HeroBanner movies={trending.slice(0, 5)} />

    {/* Movie Sliders */}
    <MovieSlider
      title="Phim đang thịnh hành"
      movies={trending}
      loading={trendingLoading}
    />

    <MovieSlider
      title="Phim phổ biến"
      movies={popular}
      loading={popularLoading}
    />

    <MovieSlider
      title="Phim đánh giá cao"
      movies={topRated}
      loading={topRatedLoading}
    />

    <MovieSlider title="Phim Mỹ" movies={usMovies} />
  </div>
);
```

---

### 📄 `src/pages/Movie/MovieDetailPage.jsx`

**Chức năng chính**: Trang chi tiết phim với player, thông tin, comments

**Các nhiệm vụ**:

#### 1. Fetch chi tiết phim và streaming data

```javascript
// Dòng 35-65: Fetch movie data
useEffect(() => {
  const fetchMovie = async () => {
    setLoading(true);
    try {
      // Fetch chi tiết từ TMDB + Database
      await dispatch(fetchMovieDetails(movieId));

      // Fetch streaming data (episodes)
      const streamData = await getMovieStreamingData(movieId, "movie", {
        source: "db",
        tmdbId: movieId,
      });

      setStreamingData(streamData);
    } catch (error) {
      console.error("Failed to fetch movie:", error);
    } finally {
      setLoading(false);
    }
  };

  fetchMovie();
}, [movieId, dispatch]);
```

#### 2. Xử lý thêm vào favorites

```javascript
// Dòng 80-95: Handle add to favorites
const handleAddToFavorites = async () => {
  if (!user) {
    navigate("/login");
    return;
  }

  try {
    await dispatch(addToFavorites(movie.id));
    toast.success("Đã thêm vào yêu thích");
  } catch (error) {
    toast.error("Không thể thêm vào yêu thích");
  }
};
```

#### 3. Render player và thông tin

```javascript
// Dòng 120-200: Render
return (
  <div className="movie-detail-page">
    {/* Video Player */}
    {streamingData.hasStream && (
      <VideoPlayer
        src={streamingData.streamData.episodes[0].server_data[0].link_embed}
        onProgressChange={handleProgressChange}
        hasSubscription={hasSubscription}
      />
    )}

    {/* Movie Info */}
    <MovieInfo
      movie={movie}
      onAddToFavorites={handleAddToFavorites}
      onAddToWatchLater={handleAddToWatchLater}
    />

    {/* Comments */}
    <CommentList movieId={movieId} />
  </div>
);
```

---

## ADMIN LAYER

### 📄 `src/admin/pages/MovieCreateEditPage.jsx`

**Chức năng chính**: Trang Admin tạo/sửa phim với auto-fill từ TMDB

**Các nhiệm vụ**:

#### 1. Tìm kiếm và auto-fill từ TMDB

```javascript
// Dòng 377-401: Handle search TMDB
const handleSearchTmdb = async () => {
  if (!tmdbSearchQuery.trim()) return;

  setSearchingTmdb(true);
  try {
    const response = await movieApi.searchMovies(tmdbSearchQuery);
    setTmdbResults(response.data.results || []);
  } catch (error) {
    console.error("TMDB search failed:", error);
  } finally {
    setSearchingTmdb(false);
  }
};

// Dòng 419-476: Auto-fill form từ TMDB
const handleSelectTmdbMovie = async (movie) => {
  try {
    // Fetch chi tiết
    const detailRes = isTV
      ? await movieApi.getTVDetails(movie.id)
      : await movieApi.getMovieDetails(movie.id);

    const detail = detailRes?.data || detailRes || {};

    // Trích xuất thông tin
    const genres = (detail.genres || []).map((g) => g.name).join(", ");
    const actors = (detail.credits?.cast || [])
      .slice(0, 6)
      .map((c) => c.name)
      .join(", ");

    // Cập nhật form
    setFormData((prev) => ({
      ...prev,
      title: detail.title || detail.name,
      overview: detail.overview,
      genres: genres,
      actors: actors,
      tmdbId: detail.id,
      // ...
    }));

    alert("✓ Đã tự động điền thông tin từ TMDB");
  } catch (error) {
    console.error("Auto-fill failed:", error);
  }
};
```

#### 2. Đồng bộ episodes từ KKPhim

```javascript
// Dòng 199-218: Sync episodes from KKPhim
const handleSyncEpisodes = async () => {
  if (!id || !formData.kkphimSlug) {
    alert("Vui lòng nhập kkphim1 Slug trước khi đồng bộ");
    return;
  }

  setEpisodesLoading(true);
  try {
    const res = await adminApi.syncEpisodesFromKkphim1(
      id,
      formData.kkphimSlug,
      "series",
      formData.tmdbId
    );

    await fetchEpisodes(); // Reload episodes
    alert("Đồng bộ tập phim thành công");
  } catch (error) {
    alert(error.message || "Đồng bộ thất bại");
  } finally {
    setEpisodesLoading(false);
  }
};
```

#### 3. Submit form tạo/sửa phim

```javascript
// Dòng 615-680: Handle submit
const handleSubmit = async (e) => {
  e.preventDefault();

  // Validate
  if (!formData.title || !formData.overview) {
    alert("Vui lòng điền đầy đủ thông tin");
    return;
  }

  setSaving(true);
  try {
    const payload = {
      title: formData.title,
      overview: formData.overview,
      type: formData.type,
      posterPath: formData.posterPath,
      genres: formData.genres.split(",").map((g) => g.trim()),
      countries: formData.countries.split(",").map((c) => c.trim()),
      tmdbId: formData.tmdbId,
      linkEmbed: formData.linkEmbed,
      // ...
    };

    if (id) {
      // Update
      await adminApi.updateMovie(id, payload);
      alert("Cập nhật phim thành công");
    } else {
      // Create
      const response = await adminApi.createMovie(payload);
      const newId = response.data.id;
      navigate(`/admin/movies/${newId}`);
      alert("Tạo phim thành công");
    }
  } catch (error) {
    alert(error.message || "Lưu phim thất bại");
  } finally {
    setSaving(false);
  }
};
```

---

### 📄 `src/admin/components/DataTable/DataTable.jsx`

**Chức năng chính**: Component bảng dữ liệu với search, sort, pagination

**Các nhiệm vụ**:

#### 1. Filter data theo search term

```javascript
// Dòng 37-46: Filter data
const filteredData = searchTerm
  ? data.filter((row) =>
      columns.some((col) =>
        String(row[col.key]).toLowerCase().includes(searchTerm.toLowerCase())
      )
    )
  : data;
```

#### 2. Sort data

```javascript
// Dòng 48-66: Sort data
const sortedData = sortColumn
  ? [...filteredData].sort((a, b) => {
      const aValue = a[sortColumn];
      const bValue = b[sortColumn];
      const modifier = sortDirection === "asc" ? 1 : -1;

      if (typeof aValue === "number" && typeof bValue === "number") {
        return (aValue - bValue) * modifier;
      }

      return String(aValue).localeCompare(String(bValue)) * modifier;
    })
  : filteredData;
```

#### 3. Pagination

```javascript
// Dòng 68-73: Paginate data
const paginatedData = pagination
  ? sortedData.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
    )
  : sortedData;
```

---

## HOOKS LAYER

### 📄 `src/hooks/useAuth.js`

**Chức năng chính**: Custom hook để xử lý authentication logic

**Các nhiệm vụ**:

#### 1. Login function

```javascript
// Dòng 15-48: Login
const login = async (credentials) => {
  try {
    const result = await dispatch(loginThunk(credentials));

    if (result.success) {
      // Log activity
      logActivityEvent({
        action: "LOGIN_SUCCESS",
        module: "AUTH",
        details: { email: credentials.email },
      });

      return { success: true };
    } else {
      return { success: false, error: result.error };
    }
  } catch (error) {
    console.error("Login error:", error);
    return { success: false, error: error.message };
  }
};
```

#### 2. Check permission

```javascript
// Dòng 75-85: Check permission
const hasPermission = (requiredRole) => {
  const roleHierarchy = { guest: 0, user: 1, admin: 2 };
  const userRoleLevel = roleHierarchy[user?.role] || 0;
  const requiredLevel = roleHierarchy[requiredRole] || 0;

  return userRoleLevel >= requiredLevel;
};
```

#### 3. Return hook interface

```javascript
// Dòng 95-110: Return
return {
  user,
  isAuthenticated,
  loading,
  error,
  login,
  register,
  logout,
  hasPermission,
  isAdmin: user?.role === "admin",
  hasSubscription: selectHasSubscription(state),
};
```

---

### 📄 `src/hooks/useDebounce.js`

**Chức năng chính**: Debounce giá trị để tối ưu performance

```javascript
// Dòng 3-15: useDebounce hook
const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};
```

---

### 📄 `src/hooks/useInfiniteScroll.js`

**Chức năng chính**: Infinite scroll cho danh sách phim

```javascript
// Dòng 4-35: useInfiniteScroll
const useInfiniteScroll = (callback, hasMore) => {
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = window.innerHeight;

      // Khi scroll gần đến cuối trang (còn 300px)
      if (
        scrollTop + clientHeight >= scrollHeight - 300 &&
        hasMore &&
        !isFetching
      ) {
        setIsFetching(true);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [hasMore, isFetching]);

  useEffect(() => {
    if (!isFetching) return;

    callback().then(() => {
      setIsFetching(false);
    });
  }, [isFetching, callback]);

  return [isFetching, setIsFetching];
};
```

---

## CONTEXT LAYER

### 📄 `src/context/PaymentContext.jsx`

**Chức năng chính**: Context để chia sẻ thông tin payment giữa các components

```javascript
// Dòng 5-45: PaymentContext
const PaymentContext = createContext();

export const PaymentProvider = ({ children }) => {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentInProgress, setPaymentInProgress] = useState(false);
  const [transactionId, setTransactionId] = useState(null);

  // Lưu plan vào sessionStorage để tránh mất dữ liệu khi refresh
  useEffect(() => {
    if (selectedPlan) {
      sessionStorage.setItem("selectedPlan", JSON.stringify(selectedPlan));
    }
  }, [selectedPlan]);

  // Restore plan từ sessionStorage khi mount
  useEffect(() => {
    const saved = sessionStorage.getItem("selectedPlan");
    if (saved) {
      setSelectedPlan(JSON.parse(saved));
    }
  }, []);

  const value = {
    selectedPlan,
    setSelectedPlan,
    paymentInProgress,
    setPaymentInProgress,
    transactionId,
    setTransactionId,
    clearPaymentData: () => {
      setSelectedPlan(null);
      setTransactionId(null);
      sessionStorage.removeItem("selectedPlan");
    },
  };

  return (
    <PaymentContext.Provider value={value}>{children}</PaymentContext.Provider>
  );
};
```

---

## TÓM TẮT CHỨC NĂNG THEO MODULE

### 🔵 Module Authentication

- **authApi.js**: Gọi API đăng nhập, đăng ký, refresh token
- **authSlice.js**: Quản lý state user, token, isAuthenticated
- **authThunks.js**: Async actions cho login, register, logout
- **useAuth.js**: Hook tổng hợp logic auth cho components

### 🔵 Module Movies

- **movieApi.js**: Gọi API TMDB, KKPhim, Backend
- **tmdbApi.js**: Wrapper chuyên biệt cho TMDB
- **movieSlice.js**: Quản lý state movies (trending, popular, favorites...)
- **movieThunks.js**: Async actions fetch movies
- **movieIntegration.js**: Tích hợp dữ liệu từ 3 nguồn
- **normalizeMovie.js**: Chuẩn hóa dữ liệu phim

### 🔵 Module Data Processing

- **dataMapper.js**: Ánh xạ Tiếng Việt ↔ Tiếng Anh
- **normalizeData.js**: Chuẩn hóa user, notification, comment
- **backendHelpers.js**: Helper functions cho Backend API

### 🔵 Module UI Components

- **VideoPlayer**: Phát video HLS với quality selector
- **MovieCard**: Thẻ hiển thị phim
- **Modal**: Component modal tái sử dụng
- **DataTable**: Bảng dữ liệu với search, sort, pagination

### 🔵 Module Admin

- **MovieCreateEditPage**: Tạo/sửa phim, auto-fill TMDB, sync episodes
- **DashboardPage**: Trang tổng quan thống kê
- **adminApi.js**: API cho admin (users, movies, comments, reports)

---

**Tài liệu này được tạo tự động**  
Cập nhật lần cuối: 15/01/2026
