# 🎬 VaPhim Frontend

**React + Vite + Tailwind CSS Frontend cho nền tảng xem phim trực tuyến**

---

## ✨ Tính Năng

### 👤 Người Dùng

- ✅ Đăng ký / Đăng nhập
- ✅ Quản lý profile
- ✅ Xem phim trực tuyến
- ✅ Danh sách yêu thích
- ✅ Danh sách xem sau
- ✅ Lịch sử xem phim
- ✅ Bình luận & đánh giá

### 🎬 Tìm Kiếm & Duyệt Phim

- ✅ Danh sách phim (bộ, lẻ, mới, hot)
- ✅ Tìm kiếm theo tên, thể loại, năm
- ✅ Lọc nâng cao
- ✅ Sắp xếp (trending, popular, rating)
- ✅ Chi tiết phim (trailer, thông tin, tập)

### 💳 Thanh Toán

- ✅ Gói đăng ký Premium
- ✅ Thanh toán VNPay
- ✅ Lịch sử đơn hàng
- ✅ Quản lý gói đang dùng

### 🛠️ Admin Dashboard

- ✅ Thống kê hệ thống
- ✅ Quản lý người dùng
- ✅ Quản lý phim
- ✅ Duyệt bình luận
- ✅ Báo cáo doanh thu
- ✅ Báo cáo lượt xem

---

## 🚀 Stack Công Nghệ

| Công Nghệ     | Phiên Bản | Mục Đích                 |
| ------------- | --------- | ------------------------ |
| React         | 19        | UI Library               |
| Vite          | 5         | Build tool               |
| React Router  | 7         | Routing                  |
| Redux Toolkit | -         | State management         |
| Tailwind CSS  | 3.4       | Styling                  |
| Axios         | -         | HTTP client              |
| Lucide React  | -         | Icons                    |
| React Query   | -         | Data fetching (optional) |

---

## 📋 Yêu Cầu Hệ Thống

```
Node.js >= 18.0.0
npm >= 9.x
```

---

## 🚀 Cài Đặt & Chạy

### 1. Cài đặt Dependencies

```bash
cd frontend-vaphim
npm install
```

### 2. Tạo file .env

```env
VITE_API_URL=http://localhost:5000/api/v1
```

### 3. Chạy Development Server

```bash
npm run dev
```

Frontend chạy tại: http://localhost:5173

### 4. Build Production

```bash
npm run build
npm run preview
```

---

## 📁 Cấu Trúc Thư Mục

```
frontend-vaphim/
├── src/
│   ├── pages/                   # Page components
│   │   ├── HomePage.jsx
│   │   ├── MovieDetailPage.jsx
│   │   ├── SearchPage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx
│   │   └── ProfilePage.jsx
│   │
│   ├── components/              # Reusable components
│   │   ├── common/             # Common UI
│   │   │   ├── Header.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Button.jsx
│   │   │   ├── Modal.jsx
│   │   │   └── ...
│   │   ├── movie/              # Movie components
│   │   │   ├── MovieCard.jsx
│   │   │   ├── MoviePlayer.jsx
│   │   │   ├── MovieInfo.jsx
│   │   │   └── ...
│   │   ├── comment/            # Comment components
│   │   ├── auth/               # Auth forms
│   │   └── layout/             # Layout components
│   │
│   ├── admin/                   # Admin dashboard
│   │   ├── pages/              # Admin pages
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── UsersPage.jsx
│   │   │   ├── MoviesPage.jsx
│   │   │   └── ...
│   │   ├── components/         # Admin components
│   │   └── api/                # Admin API
│   │
│   ├── api/                     # API integration
│   │   ├── axiosClient.js      # Axios instance
│   │   └── endpoints/          # API endpoints
│   │
│   ├── store/                   # Redux store
│   │   ├── slices/             # Redux slices
│   │   │   ├── authSlice.js
│   │   │   ├── movieSlice.js
│   │   │   ├── userSlice.js
│   │   │   └── ...
│   │   ├── store.js            # Store config
│   │   └── hooks.js            # Custom hooks
│   │
│   ├── hooks/                   # Custom React hooks
│   │   ├── useAuth.js
│   │   ├── useMovie.js
│   │   └── ...
│   │
│   ├── utils/                   # Helper functions
│   │   ├── formatters.js
│   │   ├── validators.js
│   │   └── ...
│   │
│   ├── styles/                  # Global styles
│   │   ├── index.css
│   │   ├── tailwind.css
│   │   └── ...
│   │
│   ├── routes/                  # Route configuration
│   │   ├── index.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── ...
│   │
│   ├── config.js                # App config
│   ├── App.jsx                  # Root component
│   └── main.jsx                 # Entry point
│
├── public/                      # Static assets
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

---

## 📚 Component Hierarchy

```
App
├── Header
├── Routes
│   ├── HomePage
│   │   ├── HeroSection
│   │   ├── MovieList
│   │   │   └── MovieCard (x n)
│   │   └── Footer
│   ├── MovieDetailPage
│   │   ├── MoviePlayer
│   │   ├── MovieInfo
│   │   ├── Comments
│   │   └── RelatedMovies
│   ├── SearchPage
│   │   ├── SearchBar
│   │   ├── FilterPanel
│   │   └── MovieList
│   ├── LoginPage
│   │   └── LoginForm
│   ├── RegisterPage
│   │   └── RegisterForm
│   ├── ProfilePage
│   │   ├── UserInfo
│   │   ├── Favorites
│   │   ├── WatchHistory
│   │   └── Settings
│   └── Admin (ProtectedRoute)
│       ├── Dashboard
│       ├── UserManagement
│       ├── MovieManagement
│       ├── CommentModeration
│       └── Reports
└── Footer
```

---

## 🔌 API Integration

### Axios Client

```javascript
// src/api/axiosClient.js
import axios from "axios";

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - attach token
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - handle errors
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized - redirect to login
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
```

### Example API Call

```javascript
// src/pages/MovieDetailPage.jsx
import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

export default function MovieDetailPage({ movieId }) {
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient
      .get(`/movies/${movieId}`)
      .then((response) => setMovie(response.data.data))
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, [movieId]);

  if (loading) return <div>Loading...</div>;
  return <div>{/* Movie content */}</div>;
}
```

---

## 🎨 Styling

### Tailwind CSS

```jsx
// Example: Movie Card
<div className="bg-gray-900 rounded-lg overflow-hidden hover:shadow-lg transition">
  <img src={posterUrl} className="w-full h-80 object-cover" />
  <div className="p-4">
    <h3 className="text-white font-bold">{title}</h3>
    <p className="text-gray-400 text-sm">{releaseDate}</p>
  </div>
</div>
```

---

## 🔐 Authentication Flow

```
1. User enters email/password on LoginPage
2. LoginForm POSTs to /auth/login
3. Backend returns accessToken & user data
4. Frontend stores token in localStorage
5. Redux authSlice updates with user
6. Protected routes check auth state
7. axios interceptor attaches token to all requests
8. If token expires, redirect to login
```

---

## 📊 State Management (Redux)

### Redux Slices

```javascript
// src/store/slices/authSlice.js
import { createSlice } from "@reduxjs/toolkit";

export const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    token: null,
    loading: false,
  },
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
    },
    setToken: (state, action) => {
      state.token = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
    },
  },
});

export default authSlice.reducer;
```

### Custom Hooks

```javascript
// src/store/hooks.js
import { useDispatch, useSelector } from "react-redux";

export const useAuth = () => {
  const user = useSelector((state) => state.auth.user);
  const isAdmin = user?.role === "admin";
  const isLoggedIn = !!user;
  return { user, isAdmin, isLoggedIn };
};
```

---

## 🛡️ Protected Routes

```javascript
// src/routes/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../store/hooks";

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { isLoggedIn, isAdmin } = useAuth();

  if (!isLoggedIn) {
    return <Navigate to="/login" />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" />;
  }

  return children;
}
```

---

## 🛠️ Useful Scripts

```bash
npm run dev              # Development server
npm run build            # Production build
npm run preview          # Preview build
npm run lint             # Lint code
npm run format           # Format code
```

---

## 🐛 Troubleshooting

### Port already in use

```bash
npm run dev -- --port 3000
```

### API not connecting

```bash
# Check VITE_API_URL in .env
# Check backend running on :5000
# Check CORS in backend
```

### Redux not working

```bash
# Check Redux DevTools
# Verify slices imported in store
# Check dispatch calls syntax
```

---

## 📚 Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Redux Toolkit](https://redux-toolkit.js.org)
- [React Router](https://reactrouter.com)

---

**Version**: 1.0.0  
**Last Updated**: 2026-01-03  
**Status**: ✅ Production Ready
