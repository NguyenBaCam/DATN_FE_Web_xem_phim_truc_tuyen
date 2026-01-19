import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Helmet } from 'react-helmet-async';
import HeroBanner from './HeroBanner';
import MovieSlider from '../../components/movie/MovieSlider/MovieSlider';
import movieApi from '../../api/movieApi';
import {
  fetchTrendingMovies,
  fetchPopularMovies,
  fetchTopRatedMovies,
  fetchNowPlayingMovies,
  fetchUpcomingMovies,
  fetchUSMovies,
  fetchKoreanMovies,
  fetchJapaneseMovies,
  addToFavorites,
  addToWatchLater,
} from '../../store/thunks/movieThunks';
import {
  selectTrending,
  selectPopular,
  selectTopRated,
  selectNowPlaying,
  selectUpcoming,
  selectUSMovies,
  selectKoreanMovies,
  selectJapaneseMovies,
  selectFavorites,
  selectWatchLater,
} from '../../store/slices/movieSlice';
import { PAGE_META, getOpenGraphTags, getTwitterCardTags, getCanonicalURL } from '../../utils/seo';
import useDocumentTitle from '../../hooks/useDocumentTitle';

const HomePage = () => {
  useDocumentTitle('Trang chủ');
  const dispatch = useDispatch();
  
  const trending = useSelector(selectTrending);
  const popular = useSelector(selectPopular);
  const topRated = useSelector(selectTopRated);
  const nowPlaying = useSelector(selectNowPlaying);
  const upcoming = useSelector(selectUpcoming);
  const usMovies = useSelector(selectUSMovies);
  const koreanMovies = useSelector(selectKoreanMovies);
  const japaneseMovies = useSelector(selectJapaneseMovies);
  const favorites = useSelector(selectFavorites);
  const watchLater = useSelector(selectWatchLater);

  // Backend database movies (latest)
  const [newDatabaseMovies, setNewDatabaseMovies] = useState([]);
  const [newMoviesLoading, setNewMoviesLoading] = useState(false);

  useEffect(() => {
    // Fetch all movie categories
    dispatch(fetchTrendingMovies('week'));
    dispatch(fetchNowPlayingMovies());
    dispatch(fetchPopularMovies());
    dispatch(fetchTopRatedMovies());
    dispatch(fetchUpcomingMovies());
    dispatch(fetchUSMovies());
    dispatch(fetchKoreanMovies());
    dispatch(fetchJapaneseMovies());

    // Fetch latest movies from database (newly added)
    fetchNewDatabaseMovies();
  }, [dispatch]);

  const fetchNewDatabaseMovies = async () => {
    setNewMoviesLoading(true);
    try {
      // Fetch latest movies added to database
      const response = await movieApi.getLatestDatabaseMovies({ limit: 20 });
      const data = response.data;
      const movies = (data?.movies || data?.data || []).map((movie) => ({
        ...movie,
        source: movie?.source || 'db',
      }));
      setNewDatabaseMovies(movies);
    } catch (error) {
      console.error('Failed to fetch new database movies:', error);
      setNewDatabaseMovies([]);
    } finally {
      setNewMoviesLoading(false);
    }
  };

  const handleAddToFavorites = (movie) => {
    dispatch(addToFavorites(movie));
  };

  const handleAddToWatchLater = (movie) => {
    dispatch(addToWatchLater(movie));
  };

  const homeMeta = PAGE_META.home;
  const ogTags = getOpenGraphTags({
    title: homeMeta.title,
    description: homeMeta.description,
    type: 'website',
  });
  const twitterTags = getTwitterCardTags({
    title: homeMeta.title,
    description: homeMeta.description,
  });

  return (
    <div className="min-h-screen">
      <Helmet>
        <title>{homeMeta.title}</title>
        <meta name="description" content={homeMeta.description} />
        <meta name="keywords" content="xem phim online, phim hd, phim vietsub, phim chiếu rạp, phim hay" />
        {ogTags.map((tag, i) => (
          <meta key={`og-${i}`} property={tag.property} content={tag.content} />
        ))}
        {twitterTags.map((tag, i) => (
          <meta key={`tw-${i}`} name={tag.name} content={tag.content} />
        ))}
        <link rel="canonical" href={getCanonicalURL(homeMeta.path)} />
      </Helmet>
      {/* Hero Banner - Pure TMDB */}
      {trending.data && trending.data.length > 0 ? (
        <HeroBanner movies={trending.data.slice(0, 5)} loading={trending.loading} />
      ) : (
        <HeroBanner movies={[]} loading={trending.loading} />
      )}

      {/* Content Section */}
      <div className="container mx-auto px-4 py-10 space-y-12">
        {/* New Database Movies - Shows if there are newly added database movies */}
        {newDatabaseMovies.length > 0 && (
          <MovieSlider
            title="✨ Phim Mới Thêm Vào"
            movies={newDatabaseMovies}
            loading={newMoviesLoading}
            onAddToFavorites={handleAddToFavorites}
            onAddToWatchLater={handleAddToWatchLater}
            favorites={favorites.data}
            watchLater={watchLater.data}
            viewAllLink="/movies"
          />
        )}

        {/* Trending Movies */}
        <MovieSlider
          title="Xu hướng trong tuần"
          movies={trending.data}
          loading={trending.loading}
          onAddToFavorites={handleAddToFavorites}
          onAddToWatchLater={handleAddToWatchLater}
          favorites={favorites.data}
          watchLater={watchLater.data}
          viewAllLink="/trending"
        />

        {/* Now Playing Movies */}
        <MovieSlider
          title="Phim đang chiếu"
          movies={nowPlaying.data}
          loading={nowPlaying.loading}
          onAddToFavorites={handleAddToFavorites}
          onAddToWatchLater={handleAddToWatchLater}
          favorites={favorites.data}
          watchLater={watchLater.data}
          viewAllLink="/movies/now-playing"
        />

        {/* Popular Movies */}
        <MovieSlider
          title="Phim phổ biến"
          movies={popular.data}
          loading={popular.loading}
          onAddToFavorites={handleAddToFavorites}
          onAddToWatchLater={handleAddToWatchLater}
          favorites={favorites.data}
          watchLater={watchLater.data}
          viewAllLink="/movies/popular"
        />

        {/* Top Rated Movies */}
        <MovieSlider
          title="Đánh giá cao"
          movies={topRated.data}
          loading={topRated.loading}
          onAddToFavorites={handleAddToFavorites}
          onAddToWatchLater={handleAddToWatchLater}
          favorites={favorites.data}
          watchLater={watchLater.data}
          viewAllLink="/movies/top-rated"
        />

        {/* Upcoming Movies */}
        <MovieSlider
          title="Phim sắp chiếu"
          movies={upcoming.data}
          loading={upcoming.loading}
          onAddToFavorites={handleAddToFavorites}
          onAddToWatchLater={handleAddToWatchLater}
          favorites={favorites.data}
          watchLater={watchLater.data}
          viewAllLink="/movies/upcoming"
        />

        {/* US Movies */}
        <MovieSlider
          title="🇺🇸 Phim Mỹ"
          movies={usMovies.data}
          loading={usMovies.loading}
          onAddToFavorites={handleAddToFavorites}
          onAddToWatchLater={handleAddToWatchLater}
          favorites={favorites.data}
          watchLater={watchLater.data}
          viewAllLink="/movies/country/US"
        />

        {/* Korean Movies */}
        <MovieSlider
          title="🇰🇷 Phim Hàn Quốc"
          movies={koreanMovies.data}
          loading={koreanMovies.loading}
          onAddToFavorites={handleAddToFavorites}
          onAddToWatchLater={handleAddToWatchLater}
          favorites={favorites.data}
          watchLater={watchLater.data}
          viewAllLink="/movies/country/KR"
        />

        {/* Japanese Movies */}
        <MovieSlider
          title="🇯🇵 Phim Nhật Bản"
          movies={japaneseMovies.data}
          loading={japaneseMovies.loading}
          onAddToFavorites={handleAddToFavorites}
          onAddToWatchLater={handleAddToWatchLater}
          favorites={favorites.data}
          watchLater={watchLater.data}
          viewAllLink="/movies/country/JP"
        />
      </div>
    </div>
  );
};

export default HomePage;