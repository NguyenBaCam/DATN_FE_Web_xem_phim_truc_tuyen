import { createSlice } from '@reduxjs/toolkit';

const movieSlice = createSlice({
  name: 'movie',
  initialState: {
    // Phim đang thịnh hành
    trending: {
      data: [],
      loading: false,
      error: null,
    },
    
    // Phim phổ biến
    popular: {
      data: [],
      loading: false,
      error: null,
    },
    
    // Phim đánh giá cao
    topRated: {
      data: [],
      loading: false,
      error: null,
    },
    
    // Phim đang chiếu
    nowPlaying: {
      data: [],
      loading: false,
      error: null,
    },
    
    // Phim sắp chiếu
    upcoming: {
      data: [],
      loading: false,
      error: null,
    },
    
    // Phim Mỹ
    usMovies: {
      data: [],
      loading: false,
      error: null,
    },
    
    // Phim Hàn Quốc
    koreanMovies: {
      data: [],
      loading: false,
      error: null,
    },
    
    // Phim Nhật Bản
    japaneseMovies: {
      data: [],
      loading: false,
      error: null,
    },
    
    // Chi tiết phim
    currentMovie: {
      data: null,
      loading: false,
      error: null,
    },
    
    // Dữ liệu streaming (OPhim)
    streamingData: {
      data: null,
      loading: false,
      error: null,
    },
    
    // Kết quả tìm kiếm
    searchResults: {
      data: [],
      loading: false,
      error: null,
      query: '',
    },
    
    // Thể loại
    genres: {
      data: [],
      loading: false,
      error: null,
    },
    
    // Danh sách yêu thích của người dùng
    favorites: {
      data: [],
      loading: false,
      error: null,
    },
    
    // Xem sau
    watchLater: {
      data: [],
      loading: false,
      error: null,
    },
    
    // Watch history
    watchHistory: {
      data: [],
      loading: false,
      error: null,
    },
  },
  reducers: {
    // Trending movies
    setTrendingLoading: (state, action) => {
      state.trending.loading = action.payload;
    },
    setTrendingData: (state, action) => {
      state.trending.data = action.payload;
      state.trending.loading = false;
      state.trending.error = null;
    },
    setTrendingError: (state, action) => {
      state.trending.error = action.payload;
      state.trending.loading = false;
    },
    
    // Popular movies
    setPopularLoading: (state, action) => {
      state.popular.loading = action.payload;
    },
    setPopularData: (state, action) => {
      state.popular.data = action.payload;
      state.popular.loading = false;
      state.popular.error = null;
    },
    setPopularError: (state, action) => {
      state.popular.error = action.payload;
      state.popular.loading = false;
    },
    
    // Top rated movies
    setTopRatedLoading: (state, action) => {
      state.topRated.loading = action.payload;
    },
    setTopRatedData: (state, action) => {
      state.topRated.data = action.payload;
      state.topRated.loading = false;
      state.topRated.error = null;
    },
    setTopRatedError: (state, action) => {
      state.topRated.error = action.payload;
      state.topRated.loading = false;
    },
    
    // Now playing movies
    setNowPlayingLoading: (state, action) => {
      state.nowPlaying.loading = action.payload;
    },
    setNowPlayingData: (state, action) => {
      state.nowPlaying.data = action.payload;
      state.nowPlaying.loading = false;
      state.nowPlaying.error = null;
    },
    setNowPlayingError: (state, action) => {
      state.nowPlaying.error = action.payload;
      state.nowPlaying.loading = false;
    },
    
    // Upcoming movies
    setUpcomingLoading: (state, action) => {
      state.upcoming.loading = action.payload;
    },
    setUpcomingData: (state, action) => {
      state.upcoming.data = action.payload;
      state.upcoming.loading = false;
      state.upcoming.error = null;
    },
    setUpcomingError: (state, action) => {
      state.upcoming.error = action.payload;
      state.upcoming.loading = false;
    },
    
    // US Movies
    setUSMoviesLoading: (state, action) => {
      state.usMovies.loading = action.payload;
    },
    setUSMoviesData: (state, action) => {
      state.usMovies.data = action.payload;
      state.usMovies.loading = false;
      state.usMovies.error = null;
    },
    setUSMoviesError: (state, action) => {
      state.usMovies.error = action.payload;
      state.usMovies.loading = false;
    },
    
    // Korean Movies
    setKoreanMoviesLoading: (state, action) => {
      state.koreanMovies.loading = action.payload;
    },
    setKoreanMoviesData: (state, action) => {
      state.koreanMovies.data = action.payload;
      state.koreanMovies.loading = false;
      state.koreanMovies.error = null;
    },
    setKoreanMoviesError: (state, action) => {
      state.koreanMovies.error = action.payload;
      state.koreanMovies.loading = false;
    },
    
    // Japanese Movies
    setJapaneseMoviesLoading: (state, action) => {
      state.japaneseMovies.loading = action.payload;
    },
    setJapaneseMoviesData: (state, action) => {
      state.japaneseMovies.data = action.payload;
      state.japaneseMovies.loading = false;
      state.japaneseMovies.error = null;
    },
    setJapaneseMoviesError: (state, action) => {
      state.japaneseMovies.error = action.payload;
      state.japaneseMovies.loading = false;
    },
    
    // Current movie
    setCurrentMovieLoading: (state, action) => {
      state.currentMovie.loading = action.payload;
    },
    setCurrentMovieData: (state, action) => {
      state.currentMovie.data = action.payload;
      state.currentMovie.loading = false;
      state.currentMovie.error = null;
    },
    setCurrentMovieError: (state, action) => {
      state.currentMovie.error = action.payload;
      state.currentMovie.loading = false;
    },
    clearCurrentMovie: (state) => {
      state.currentMovie.data = null;
    },
    
    // Streaming data
    setStreamingDataLoading: (state, action) => {
      state.streamingData.loading = action.payload;
    },
    setStreamingData: (state, action) => {
      state.streamingData.data = action.payload;
      state.streamingData.loading = false;
      state.streamingData.error = null;
    },
    setStreamingDataError: (state, action) => {
      state.streamingData.error = action.payload;
      state.streamingData.loading = false;
    },
    clearStreamingData: (state) => {
      state.streamingData.data = null;
    },
    
    // Search
    setSearchLoading: (state, action) => {
      state.searchResults.loading = action.payload;
    },
    setSearchResults: (state, action) => {
      state.searchResults.data = action.payload.data;
      state.searchResults.query = action.payload.query;
      state.searchResults.loading = false;
      state.searchResults.error = null;
    },
    setSearchError: (state, action) => {
      state.searchResults.error = action.payload;
      state.searchResults.loading = false;
    },
    clearSearchResults: (state) => {
      state.searchResults.data = [];
      state.searchResults.query = '';
    },
    
    // Genres
    setGenresData: (state, action) => {
      state.genres.data = action.payload;
    },
    
    // Favorites
    setFavoritesLoading: (state, action) => {
      state.favorites.loading = action.payload;
    },
    setFavoritesData: (state, action) => {
      state.favorites.data = action.payload;
      state.favorites.loading = false;
    },
    addToFavorites: (state, action) => {
      state.favorites.data.push(action.payload);
    },
    removeFromFavorites: (state, action) => {
      state.favorites.data = state.favorites.data.filter(
        (movie) => movie.id !== action.payload
      );
    },
    
    // Watch Later
    setWatchLaterData: (state, action) => {
      state.watchLater.data = action.payload;
    },
    addToWatchLater: (state, action) => {
      state.watchLater.data.push(action.payload);
    },
    removeFromWatchLater: (state, action) => {
      state.watchLater.data = state.watchLater.data.filter(
        (movie) => movie.id !== action.payload
      );
    },
    
    // Watch History
    setWatchHistoryData: (state, action) => {
      state.watchHistory.data = action.payload;
    },
    addToWatchHistory: (state, action) => {
      // Add to beginning and limit to 50 items
      state.watchHistory.data = [
        action.payload,
        ...state.watchHistory.data.filter((m) => m.id !== action.payload.id),
      ].slice(0, 50);
    },
  },
});

export const {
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
  clearCurrentMovie,
  setStreamingDataLoading,
  setStreamingData,
  setStreamingDataError,
  clearStreamingData,
  setSearchLoading,
  setSearchResults,
  setSearchError,
  clearSearchResults,
  setGenresData,
  setFavoritesLoading,
  setFavoritesData,
  addToFavorites,
  removeFromFavorites,
  setWatchLaterData,
  addToWatchLater,
  removeFromWatchLater,
  setWatchHistoryData,
  addToWatchHistory,
} = movieSlice.actions;

// Selectors
export const selectTrending = (state) => state.movie.trending;
export const selectPopular = (state) => state.movie.popular;
export const selectTopRated = (state) => state.movie.topRated;
export const selectNowPlaying = (state) => state.movie.nowPlaying;
export const selectUpcoming = (state) => state.movie.upcoming;
export const selectUSMovies = (state) => state.movie.usMovies;
export const selectKoreanMovies = (state) => state.movie.koreanMovies;
export const selectJapaneseMovies = (state) => state.movie.japaneseMovies;
export const selectCurrentMovie = (state) => state.movie.currentMovie;
export const selectStreamingData = (state) => state.movie.streamingData;
export const selectSearchResults = (state) => state.movie.searchResults;
export const selectGenres = (state) => state.movie.genres;
export const selectFavorites = (state) => state.movie.favorites;
export const selectWatchLater = (state) => state.movie.watchLater;
export const selectWatchHistory = (state) => state.movie.watchHistory;

export default movieSlice.reducer;