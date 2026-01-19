import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Search, ArrowLeft, Save, Film, Edit, Trash } from 'lucide-react';
import AdminLayout from '../components/AdminLayout/AdminLayout';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Button from '../../components/common/Button/Button';
import Input from '../../components/common/Input/Input';
import Modal from '../../components/common/Modal/Modal';
import adminApi from '../api/adminApi';
import movieApi from '../../api/movieApi';
import { getTMDBImageURL } from '../../config';

const MovieCreateEditPage = () => {
  useDocumentTitle('Admin - Tạo/Sửa phim');
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [, setCategories] = useState([]);
  const [, setMovie] = useState(null);
  
  // TMDB Search Modal
  const [showTmdbModal, setShowTmdbModal] = useState(false);
  const [tmdbSearchQuery, setTmdbSearchQuery] = useState('');
  const [tmdbResults, setTmdbResults] = useState([]);
  const [searchingTmdb, setSearchingTmdb] = useState(false);

  // kkphim1 Search Modal
  const [showKkphimModal, setShowKkphimModal] = useState(false);
  const [kkphimSearchQuery, setKkphimSearchQuery] = useState('');
  const [kkphimResults, setKkphimResults] = useState([]);
  const [searchingKkphim, setSearchingKkphim] = useState(false);

  // Episodes state (for series)
  const [episodes, setEpisodes] = useState([]);
  const [episodesLoading, setEpisodesLoading] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState('all');
  const [showEpisodeModal, setShowEpisodeModal] = useState(false);
  const [episodeForm, setEpisodeForm] = useState({
    seasonNumber: 1,
    episodeNumber: 1,
    title: '',
    linkEmbed: '',
    streamUrl: '',
    m3u8Url: '',
    active: true,
  });

  const [formData, setFormData] = useState({
    title: '',
    overview: '',
    type: 'single', // 'single' or 'series'
    posterPath: '',
    backdropPath: '',
    genres: '',
    countries: '',
    actors: '',
    director: '',
    voteAverage: 0,
    releaseDate: '',
    trailerUrl: '',
    language: 'vi',
    kkphimSlug: '',
    tmdbId: '',
    // New fields for single movies streaming
    linkEmbed: '',
    // For series
    numberOfEpisodes: 0,
    numberOfSeasons: 0,
  });

  /**
   * LẤY DANH SÁCH THỂ LOẠI TỮ BACKEND
   * Sử dụng để hiển thị dropdown thể loại khi tạo/sửa phim
   */
  // Fetch categories
  const fetchCategories = async () => {
    try {
      const response = await adminApi.getCategories({ limit: 1000 });
      const payload = response.data?.data || response.data || {};
      const list = payload.categories || payload.data || payload;
      setCategories(Array.isArray(list) ? list : []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      // Silent fail - categories are optional for movie form
      setCategories([]);
    }
  };

  /**
   * LẤY CHI TIẾT PHIM TỮ DATABASE KHI CHỈNH SỬA
   * - Gọi API để lấy thông tin phim theo ID
   * - Điền dữ liệu vào form để chỉnh sửa
   * - Nếu là phim bộ (series), tự động lấy danh sách tập phim
   */
  // Fetch movie if editing
  const fetchMovie = async (skipNavigateOnError = false) => {
    if (!id) return;
    
    setLoading(true);
    try {
      console.log('🔍 Fetching movie with ID:', id);
      const response = await adminApi.getMovieDetail(id);
      console.log('✅ Movie detail response:', response);
      
      const payload = response.data?.data || response.data || response;
      const isSuccess = response.success ?? response.data?.success ?? true;
      const movieData = payload;

      if (isSuccess && movieData) {
        console.log('📦 Movie data:', movieData);
        setMovie(movieData);
        setFormData({
          title: movieData.title || '',
          overview: movieData.overview || '',
          type: movieData.type || 'single',
          posterPath: movieData.posterPath || '',
          backdropPath: movieData.backdropPath || '',
          genres: Array.isArray(movieData.genres) ? movieData.genres.join(', ') : movieData.genres || '',
          countries: Array.isArray(movieData.countries) ? movieData.countries.join(', ') : movieData.countries || '',
          actors: Array.isArray(movieData.actors) ? movieData.actors.join(', ') : movieData.actors || '',
          director: Array.isArray(movieData.director) ? movieData.director.join(', ') : movieData.director || '',
          voteAverage: movieData.voteAverage || 0,
          releaseDate: movieData.releaseDate ? movieData.releaseDate.split('T')[0] : '',
          trailerUrl: movieData.trailerUrl || '',
          language: movieData.language || 'vi',
          kkphimSlug: movieData.kkphimSlug || '',
          tmdbId: movieData.tmdbId || '',
          // Streaming fields for single movies
          linkEmbed: movieData.linkEmbed || '',
          // Series fields
          numberOfEpisodes: movieData.numberOfEpisodes || 0,
          numberOfSeasons: movieData.numberOfSeasons || 0,
        });
        
        // Fetch episodes after movie data is loaded (for series)
        if (movieData.type === 'series') {
          console.log('🎬 Movie is series, fetching episodes...');
          setTimeout(() => fetchEpisodes(), 100);
        }
      } else {
        console.error('❌ Response success=false or no data:', response);
        if (!skipNavigateOnError) {
          navigate('/admin/movies');
          alert('Phim không tồn tại');
        } else {
          console.warn('⚠️ Không thể tải lại dữ liệu phim nhưng vẫn ở lại trang');
        }
      }
    } catch (error) {
      console.error('❌ Failed to fetch movie:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      if (!skipNavigateOnError) {
        navigate('/admin/movies');
        alert(`Không thể tải phim: ${error.response?.data?.message || error.message}`);
      } else {
        console.warn('⚠️ Fetch movie lỗi khi refresh sau update, nhưng vẫn ở lại trang:', error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    if (id) {
      fetchMovie();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // tập cho phim bộ
  const fetchEpisodes = async () => {
    if (!id) return;
    console.log('🔍 Fetching episodes for movie ID:', id);
    setEpisodesLoading(true);
    try {
      const res = await adminApi.getEpisodesByMovie(id, { limit: 500 });
      console.log('📦 Episodes API response:', res);
      const payload = res?.data?.data || res?.data || res || {};
      const list = payload.episodes || payload.data || payload;
      console.log('✅ Episodes parsed:', list);
      const parsed = Array.isArray(list) ? list : [];
      setEpisodes(parsed);

      // tự động cập nhật số mùa và số tập trong formData
      if (parsed.length > 0) {
        const seasons = Array.from(new Set(parsed.map((ep) => ep.seasonNumber).filter((n) => n !== undefined && n !== null)));
        const totalEpisodes = parsed.length;
        setFormData((prev) => ({
          ...prev,
          numberOfSeasons: seasons.length || prev.numberOfSeasons,
          numberOfEpisodes: totalEpisodes || prev.numberOfEpisodes,
        }));
      }
    } catch (e) {
      console.error('❌ Failed to fetch episodes:', e);
      setEpisodes([]);
    } finally {
      setEpisodesLoading(false);
    }
  };

  const handleSyncEpisodes = async () => {
    if (!id) {
      alert('Chưa có ID phim để đồng bộ');
      return;
    }
    if (!formData.kkphimSlug || !formData.kkphimSlug.trim()) {
      alert('Vui lòng nhập kkphim1 Slug trước khi đồng bộ');
      return;
    }
    console.log('🔄 Syncing episodes from kkphim1...');
    setEpisodesLoading(true);
    try {
      const res = await adminApi.syncEpisodesFromKkphim1(id, formData.kkphimSlug, 'series', formData.tmdbId);
      console.log('✅ Sync result:', res);
      console.log('🔄 Refetching episodes after sync...');
      await fetchEpisodes();
      alert('Đồng bộ tập phim thành công');
    } catch (e) {
      console.error('❌ Sync kkphim1 failed:', e);
      alert(e?.response?.data?.message || e.message || 'Đồng bộ thất bại');
    } finally {
      setEpisodesLoading(false);
    }
  };

  const openCreateEpisode = () => {
    // Auto-calculate next episode number based on existing episodes
    let nextSeasonNumber = 1;
    let nextEpisodeNumber = 1;
    
    if (episodes && episodes.length > 0) {
      // Get the last episode (highest season and episode number)
      const sortedEpisodes = [...episodes].sort((a, b) => {
        if (a.seasonNumber !== b.seasonNumber) {
          return b.seasonNumber - a.seasonNumber;
        }
        return b.episodeNumber - a.episodeNumber;
      });
      
      const lastEpisode = sortedEpisodes[0];
      nextSeasonNumber = lastEpisode.seasonNumber || 1;
      nextEpisodeNumber = (lastEpisode.episodeNumber || 0) + 1;
    }
    
    setEpisodeForm({
      seasonNumber: nextSeasonNumber,
      episodeNumber: nextEpisodeNumber,
      title: '',
      linkEmbed: '',
      streamUrl: '',
      m3u8Url: '',
      active: true,
    });
    setShowEpisodeModal(true);
  };

  const openEditEpisode = (ep) => {
    setEpisodeForm({
      id: ep.id,
      seasonNumber: ep.seasonNumber ?? 1,
      episodeNumber: ep.episodeNumber ?? 1,
      title: ep.title || ep.name || '',
      linkEm
      bed: ep.linkEmbed || '',
      streamUrl: ep.streamUrl || '',
      m3u8Url: ep.m3u8Url || '',
      active: Boolean(ep.active),
    });
    setShowEpisodeModal(true);
  };

  const handleEpisodeFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEpisodeForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : ['seasonNumber', 'episodeNumber'].includes(name) ? Number(value) : value,
    }));
  };

  const submitEpisode = async () => {
    if (!id) return;
    
    // Validate: must have at least one link
    if (!episodeForm.linkEmbed?.trim() && !episodeForm.streamUrl?.trim() && !episodeForm.m3u8Url?.trim()) {
      alert('⚠️ Phải nhập ít nhất 1 link (Link Embed hoặc Stream URL hoặc M3U8)');
      return;
    }
    
    const payload = {
      // CamelCase (frontend convention)
      movieId: id,
      seasonNumber: episodeForm.seasonNumber,
      episodeNumber: episodeForm.episodeNumber,
      title: episodeForm.title?.trim() || undefined,
      linkEmbed: episodeForm.linkEmbed?.trim() || undefined,
      streamUrl: episodeForm.streamUrl?.trim() || undefined,
      m3u8Url: episodeForm.m3u8Url?.trim() || undefined,
      active: episodeForm.active,
      tmdbId: formData.tmdbId || undefined,
      kkphimSlug: formData.kkphimSlug || undefined,
      // Snake_case (phòng trường hợp backend expect snake_case)
      movie_id: id,
      season_number: episodeForm.seasonNumber,
      episode_number: episodeForm.episodeNumber,
      link_embed: episodeForm.linkEmbed?.trim() || undefined,
      stream_url: episodeForm.streamUrl?.trim() || undefined,
      m3u8_url: episodeForm.m3u8Url?.trim() || undefined,
      tmdb_id: formData.tmdbId || undefined,
      kkphim_slug: formData.kkphimSlug || undefined,
    };
    console.log('💾 Submitting episode payload (camel + snake):', JSON.stringify(payload, null, 2));
    try {
      let res;
      if (episodeForm.id) {
        console.log(`🔄 UPDATING episode ID: ${episodeForm.id}`);
        res = await adminApi.updateEpisode(episodeForm.id, payload);
        console.log('✅ Episode updated response:', {
          status: res?.status,
          statusText: res?.statusText,
          data: res?.data
        });
      } else {
        console.log('🆕 CREATING new episode');
        res = await adminApi.createEpisode(payload);
        console.log('✅ Episode created response:', {
          status: res?.status,
          statusText: res?.statusText,
          data: res?.data
        });
      }
      
      // Verify response has data
      if (res?.data?.success === false) {
        throw new Error(res?.data?.message || 'API returned success=false');
      }
      
      setShowEpisodeModal(false);
      console.log('🔄 Refetching episodes...');
      await fetchEpisodes();
      alert('✅ Đã lưu tập phim vào database');
    } catch (e) {
      console.error('❌ Save episode failed:', {
        message: e?.message,
        response: e?.response?.data,
        status: e?.response?.status
      });
      alert(e?.response?.data?.message || e.message || 'Lưu tập phim thất bại');
    }
  };

  const handleDeleteEpisode = async (epId) => {
    if (!epId) return;
    if (!confirm('Bạn chắc chắn muốn xóa tập này?')) return;
    console.log('🗑️ Deleting episode:', epId);
    try {
      await adminApi.deleteEpisode(epId);
      console.log('✅ Episode deleted, refetching...');
      await fetchEpisodes();
      alert('Đã xóa tập phim');
    } catch (e) {
      console.error('❌ Delete episode failed:', e);
      alert(e?.response?.data?.message || e.message || 'Xóa tập thất bại');
    }
  };

  // Handle form input change
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: ['voteAverage'].includes(name) ? parseFloat(value) : value
    }));
  };

  // Search TMDB (movies and TV shows)
  const handleSearchTmdb = async () => {
    if (!tmdbSearchQuery.trim()) return;
    
    setSearchingTmdb(true);
    try {
      // Search both movies and TV shows
      const [movieResults, tvResults] = await Promise.all([
        movieApi.searchMovies(tmdbSearchQuery).catch(() => ({ results: [] })),
        movieApi.searchTV ? movieApi.searchTV(tmdbSearchQuery).catch(() => ({ results: [] })) : Promise.resolve({ results: [] })
      ]);
      
      // Combine and mark media type
      const movies = (movieResults.results || []).map(m => ({ ...m, media_type: 'movie' }));
      const tvShows = (tvResults.results || []).map(tv => ({ ...tv, media_type: 'tv' }));
      
      setTmdbResults([...movies, ...tvShows]);
    } catch (error) {
      console.error('Error searching TMDB:', error);
      setTmdbResults([]);
    } finally {
      setSearchingTmdb(false);
    }
  };

  /**
   * TỰ ĐỘNG ĐIỀN FORM TỪ TMDB
   * ===========================
   * LUỒNG XỬ LÝ:
   * 1. Admin tìm kiếm phim trên TMDB bằng tên phim
   * 2. Chọn 1 kết quả từ danh sách
   * 3. Hệ thống tự động:
   *    - Gọi API TMDB để lấy chi tiết đầy đủ (getMovieDetails hoặc getTVDetails)
   *    - Trích xuất thông tin: title, overview, genres, countries, actors, directors
   *    - Điền tự động vào form
   *    - Xác định loại phim: single (movie) hoặc series (tv)
   * 4. Admin cần bổ sung thủ công: Poster URL, Backdrop URL, Trailer URL
   * 
   * LƯU Ý: 
   * - Response từ TMDB không được wrap trong .data, trực tiếp là object
   * - Có xử lý fallback nếu gọi API chi tiết thất bại
   */
  // Auto-fill from TMDB
  const handleSelectTmdbMovie = async (movie) => {
    try {
      // Fetch details based on media type
      const isTV = movie.media_type === 'tv' || (movie.name && !movie.title);
      const detailRes = isTV 
        ? await movieApi.getTVDetails(movie.id)
        : await movieApi.getMovieDetails(movie.id);
      
      // TMDB response không wrap trong .data, response trực tiếp là object
      const detail = detailRes?.data || detailRes || {};

      // Extract chi tiết từ response
      const genres = (detail.genres || []).map((g) => g.name).join(', ');
      const countries = (detail.production_countries || []).map((c) => c.name).join(', ');
      const actors = (detail.credits?.cast || []).slice(0, 6).map((c) => c.name).join(', ');
      const directors = (detail.credits?.crew || []).filter((c) => c.job === 'Director').slice(0, 2).map((c) => c.name).join(', ');

      // Normalize TV show data
      const title = detail.title || detail.name;
      const releaseDate = detail.release_date || detail.first_air_date;
      const movieType = isTV ? 'series' : 'single';
      
      // Update form với dữ liệu chi tiết (bỏ poster, backdrop, trailer - để admin tự điền)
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
        // Giữ nguyên poster, backdrop, trailer - admin tự điền
        posterPath: prev.posterPath,
        backdropPath: prev.backdropPath,
        trailerUrl: prev.trailerUrl,
      }));

      setShowTmdbModal(false);
      alert('✓ Đã tự động điền thông tin từ TMDB.\n\nVui lòng tự điền: Poster URL, Backdrop URL, Trailer URL');
    } catch (error) {
      console.error('Lỗi auto-fill TMDB:', error);
      
      // Fallback: điền thông tin cơ bản từ kết quả search nếu gọi chi tiết lỗi
      const isTV = movie.media_type === 'tv' || (movie.name && !movie.title);
      const title = movie.title || movie.name;
      const releaseDate = movie.release_date || movie.first_air_date;
      
      setFormData((prev) => ({
        ...prev,
        title: title?.trim() || prev.title,
        overview: movie.overview?.trim() || prev.overview,
        voteAverage: movie.vote_average || prev.voteAverage,
        releaseDate: releaseDate || prev.releaseDate,
        type: isTV ? 'series' : 'single',
        tmdbId: movie.id || prev.tmdbId,
      }));
      
      setShowTmdbModal(false);
      alert('⚠ Không lấy được chi tiết TMDB, chỉ điền thông tin cơ bản. Vui lòng bổ sung thêm.');
    }
  };

  // Search kkphim1
  const handleSearchKkphim = async () => {
    if (!kkphimSearchQuery.trim()) {
      alert('Vui lòng nhập tên phim');
      return;
    }
    
    setSearchingKkphim(true);
    try {
      const response = await fetch(`https://phim.nguonc.com/api/films/search?keyword=${encodeURIComponent(kkphimSearchQuery)}`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.status && data.data && data.data.items) {
        setKkphimResults(data.data.items);
      } else {
        setKkphimResults([]);
        alert('Không tìm thấy phim trên kkphim1');
      }
    } catch (error) {
      console.error('Lỗi tìm kiếm kkphim1:', error);
      setKkphimResults([]);
      alert(`⚠ Không thể kết nối đến kkphim1.\n\nNếu bạn biết slug của phim, hãy nhập trực tiếp vào trường "kkphim1 Slug".`);
    } finally {
      setSearchingKkphim(false);
    }
  };

  const handleSelectKkphimSlug = (slug) => {
    setFormData({ ...formData, kkphimSlug: slug });
    setShowKkphimModal(false);
  };

  // Handle form submission
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      alert('Vui lòng nhập tên phim');
      return;
    }

    setLoading(true);
    try {
      const submitData = {
        ...formData,
        genres: formData.genres.split(',').map(g => g.trim()).filter(g => g),
        countries: formData.countries.split(',').map(c => c.trim()).filter(c => c),
        actors: formData.actors.split(',').map(a => a.trim()).filter(a => a),
        director: formData.director.split(',').map(d => d.trim()).filter(d => d)
      };

      console.log('📤 Submitting movie data:', submitData);

      if (id) {
        // Update
        console.log('🔄 Updating movie ID:', id);
        const response = await adminApi.updateMovie(id, submitData);
        console.log('✅ Update response:', response);
        alert('✅ Cập nhật phim thành công!');
        // Ở lại trang, refresh dữ liệu episodes
        if (formData.type === 'series') {
          console.log('📂 Refreshing episodes table...');
          await fetchEpisodes();
        }
      } else {
        // Create
        console.log('➕ Creating new movie');
        const response = await adminApi.createMovie(submitData);
        console.log('✅ Create response:', response);
        if (response.data?.success ?? true) {
          const payload = response.data?.data || response.data || {};
          const newMovieId = payload.id;
          alert(`Tạo phim thành công! ID: ${newMovieId}`);
          console.log('🆕 New movie ID:', newMovieId);
          navigate('/admin/movies');
        }
      }
    } catch (error) {
      console.error('❌ Failed to save movie:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      alert(error.response?.data?.message || 'Lỗi khi lưu phim');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              {id ? 'Chỉnh sửa phim' : 'Tạo phim mới'}
            </h1>
            <p className="text-gray-netflix-light">
              {id ? 'Cập nhật thông tin phim' : 'Thêm một bộ phim mới vào hệ thống'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              leftIcon={<Search className="w-4 h-4" />}
              onClick={() => {
                setTmdbSearchQuery(formData.title || '');
                setShowTmdbModal(true);
              }}
            >
              Tìm trên TMDB
            </Button>
            <Button
              variant="outline"
              leftIcon={<ArrowLeft className="w-4 h-4" />}
              onClick={() => navigate('/admin/movies')}
            >
              Quay lại
            </Button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleFormSubmit} className="bg-gray-netflix-dark rounded-lg p-6 space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white">Thông tin cơ bản</h2>

            <Input
              label="Tên phim *"
              name="title"
              value={formData.title}
              onChange={handleFormChange}
              placeholder="Nhập tên phim"
              fullWidth
              required
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Movie Type Selection with Radio Buttons */}
              <div>
                <label className="text-white text-sm mb-3 block font-semibold">Loại phim *</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="type"
                      value="single"
                      checked={formData.type === 'single'}
                      onChange={handleFormChange}
                      className="w-4 h-4 text-primary bg-gray-netflix-light border-gray-netflix focus:ring-primary focus:ring-2"
                    />
                    <span className="text-white">Phim lẻ</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="type"
                      value="series"
                      checked={formData.type === 'series'}
                      onChange={handleFormChange}
                      className="w-4 h-4 text-primary bg-gray-netflix-light border-gray-netflix focus:ring-primary focus:ring-2"
                    />
                    <span className="text-white">Phim bộ</span>
                  </label>
                </div>
                <p className="text-xs text-gray-netflix-light mt-1">
                  {formData.type === 'single' ? 'Phim lẻ: 1 tập, nhập link embed trực tiếp' : 'Phim bộ: Nhiều tập, cần quản lý episodes riêng'}
                </p>
              </div>
              
              <Input
                label="TMDB ID"
                name="tmdbId"
                value={formData.tmdbId}
                onChange={handleFormChange}
                placeholder="ID từ TMDB"
                type="number"
              />
            </div>

            <div>
              <label className="text-white text-sm mb-2 block">Mô tả</label>
              <textarea
                name='overview'
                value={formData.overview}
                onChange={handleFormChange}
                placeholder='Nhập mô tả chi tiết về phim'
                rows={4}
                className="w-full bg-gray-netflix-light border border-gray-netflix text-white rounded px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Media */}
          <div className="space-y-4 pt-4 border-t border-gray-netflix">
            <h2 className="text-xl font-bold text-white">Hình ảnh và video</h2>

            {/* Poster */}
            <div className="bg-dark rounded-lg p-4 border border-gray-netflix">
              <label className="text-white text-sm mb-2 block">Poster URL / Upload *</label>
              <div className="flex gap-2">
                <Input
                  name="posterPath"
                  value={formData.posterPath}
                  onChange={handleFormChange}
                  placeholder="Ví dụ: https://image.tmdb.org/t/p/w500/..."
                  fullWidth
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        setFormData(prev => ({ ...prev, posterPath: ev.target?.result || prev.posterPath }));
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="hidden"
                  id="poster-upload"
                />
                <label htmlFor="poster-upload" className="px-4 py-2 bg-gray-netflix hover:bg-gray-netflix-light text-white rounded cursor-pointer text-sm font-medium transition-colors whitespace-nowrap">
                  Chọn file
                </label>
              </div>
              <p className="text-xs text-gray-netflix-light mt-2">
                Nhập URL hoặc upload file từ máy. Recommend dùng TMDB auto-fill.
              </p>
            </div>

            {/* Backdrop */}
            <div className="bg-dark rounded-lg p-4 border border-gray-netflix">
              <label className="text-white text-sm mb-2 block">Backdrop URL / Upload (hình nền)</label>
              <div className="flex gap-2">
                <Input
                  name="backdropPath"
                  value={formData.backdropPath}
                  onChange={handleFormChange}
                  placeholder="Ví dụ: https://image.tmdb.org/t/p/w1280/..."
                  fullWidth
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        setFormData(prev => ({ ...prev, backdropPath: ev.target?.result || prev.backdropPath }));
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="hidden"
                  id="backdrop-upload"
                />
                <label htmlFor="backdrop-upload" className="px-4 py-2 bg-gray-netflix hover:bg-gray-netflix-light text-white rounded cursor-pointer text-sm font-medium transition-colors whitespace-nowrap">
                  Chọn file
                </label>
              </div>
              <p className="text-xs text-gray-netflix-light mt-2">
                Ảnh nền hiển thị ở trang chi tiết phim. Để trống để dùng mặc định.
              </p>
            </div>

            {/* Trailer */}
            <div className="bg-dark rounded-lg p-4 border border-gray-netflix">
              <label className="text-white text-sm mb-2 block">Trailer URL / Upload</label>
              <div className="flex gap-2">
                <Input
                  name="trailerUrl"
                  value={formData.trailerUrl}
                  onChange={handleFormChange}
                  placeholder="Ví dụ: https://www.youtube.com/watch?v=... hoặc file mp4"
                  fullWidth
                />
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        setFormData(prev => ({ ...prev, trailerUrl: ev.target?.result || prev.trailerUrl }));
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="hidden"
                  id="trailer-upload"
                />
                <label htmlFor="trailer-upload" className="px-4 py-2 bg-gray-netflix hover:bg-gray-netflix-light text-white rounded cursor-pointer text-sm font-medium transition-colors whitespace-nowrap">
                  Chọn file
                </label>
              </div>
              <p className="text-xs text-gray-netflix-light mt-2">
                Link YouTube hoặc upload file video. Auto-fill YouTube khi tìm TMDB.
              </p>
            </div>

            {/* Stream URLs Note */}
            <div className="bg-blue-500/10 border border-blue-500 rounded-lg p-4">
              <p className="text-sm text-blue-400 mb-2">
                <strong>💾 Cách lưu trữ & lấy dữ liệu:</strong>
              </p>
              <ul className="text-xs text-blue-300 space-y-1">
                <li>• <strong>Hình ảnh (Poster/Backdrop) & Trailer</strong>: Nhập URL hoặc upload file (hiển thị trực tiếp trên website)</li>
                <li>• <strong>kkphim1 Slug</strong>: Nhập slug để sau này đồng bộ tập ở bước <strong>Quản lý tập</strong></li>
                <li>• <strong>Link Stream/M3U8</strong>: Lấy từ kkphim1 API (<span className="font-mono">link_embed</span>) hoặc nhập manual ở bước <strong>Quản lý tập</strong></li>
              </ul>
            </div>
          </div>

          {/* Details */}
          <div className="space-y-4 pt-4 border-t border-gray-netflix">
            <h2 className="text-xl font-bold text-white">Chi tiết</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Diễn viên (cách nhau bằng dấu phẩy)"
                name="actors"
                value={formData.actors}
                onChange={handleFormChange}
                placeholder="Ví dụ: Tran Anh Hung, Pham Duc Bang"
              />

              <Input
                label="Đạo diễn (cách nhau bằng dấu phẩy)"
                name="director"
                value={formData.director}
                onChange={handleFormChange}
                placeholder="Ví dụ: Victor Vu"
              />
            </div>

            <Input
              label="Thể loại (cách nhau bằng dấu phẩy)"
              name="genres"
              value={formData.genres}
              onChange={handleFormChange}
              placeholder="Ví dụ: Hành động, Tình cảm, Kỳ ảo"
              fullWidth
            />

            <Input
              label="Quốc gia (cách nhau bằng dấu phẩy)"
              name="countries"
              value={formData.countries}
              onChange={handleFormChange}
              placeholder="Ví dụ: Việt Nam, Mỹ"
              fullWidth
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Điểm đánh giá (0-10)"
                name="voteAverage"
                type="number"
                value={formData.voteAverage}
                onChange={handleFormChange}
                min={0}
                max={10}
                step={0.1}
                placeholder="Ví dụ: 8.5"
              />

              <Input
                label="Ngày phát hành"
                name="releaseDate"
                type="date"
                value={formData.releaseDate}
                onChange={handleFormChange}
              />
            </div>

            <div className="flex gap-2">
              <Input
                label={formData.type === 'series' ? "kkphim1 Slug (Khuyên dùng cho tự động đồng bộ)" : "kkphim1 Slug (Tùy chọn)"}
                name="kkphimSlug"
                value={formData.kkphimSlug}
                onChange={handleFormChange}
                placeholder="Ví dụ: tua-tha-va-trai-tim"
                fullWidth
              />
              <div className="pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setKkphimSearchQuery(formData.title || '');
                    setShowKkphimModal(true);
                  }}
                  leftIcon={<Search className="w-4 h-4" />}
                >
                  Tìm
                </Button>
              </div>
            </div>
            {formData.type === 'series' && (
              <>
                <Input
                  label="Số mùa (cho phim bộ)"
                  name="numberOfSeasons"
                  type="number"
                  value={formData.numberOfSeasons}
                  onChange={handleFormChange}
                  placeholder="Ví dụ: 1"
                  min={0}
                />
                <Input
                  label="Số tập (cho phim bộ)"
                  name="numberOfEpisodes"
                  type="number"
                  value={formData.numberOfEpisodes}
                  onChange={handleFormChange}
                  placeholder="Ví dụ: 12"
                  min={0}
                />
                <p className="text-xs text-gray-netflix-light">
                  <strong>Quan trọng:</strong> Nhập slug kkphim1 để hệ thống tự động lấy <span className="font-mono bg-primary/20 px-1 rounded">link_embed</span> cho từng tập phim. 
                  Sau khi tạo phim, bạn có thể đồng bộ hoặc thêm tập ngay trong phần <strong>Tập phim</strong> của trang chỉnh sửa này.
                </p>
              </>
            )}
          </div>

          {/* Streaming Info - Only for Single Movies */}
          {formData.type === 'single' && (
            <div className="space-y-4 pt-4 border-t border-gray-netflix">
              <div className="flex items-center gap-2 mb-4">
                <Film className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-bold text-white">Thông tin Streaming (Phim lẻ)</h2>
              </div>
              
              <div className="bg-yellow-500/10 border border-yellow-500 rounded-lg p-4 mb-4">
                <p className="text-sm text-yellow-300">
                  <strong>Lưu ý:</strong> Với phim lẻ, bạn cần nhập ít nhất 1 trong các link sau để người dùng có thể xem phim.
                </p>
              </div>

              <Input
                label="Link Embed (YouTube, iframe embed, ...)"
                name="linkEmbed"
                value={formData.linkEmbed}
                onChange={handleFormChange}
                placeholder="https://www.youtube.com/embed/... hoặc https://player.phim.com/..."
                fullWidth
              />
              <p className="text-xs text-gray-netflix-light -mt-2">
                Link embed sẽ được nhúng trực tiếp vào iframe để phát video
              </p>


            </div>
          )}

          {/* Notes based on movie type */}
          <div className={`${formData.type === 'series' ? 'bg-blue-500/10 border-blue-500' : 'bg-green-500/10 border-green-500'} border rounded-lg p-4`}>
            <h3 className={`${formData.type === 'series' ? 'text-blue-400' : 'text-green-400'} font-semibold mb-2`}>
              📌 Quy trình thêm {formData.type === 'series' ? 'phim bộ' : 'phim lẻ'}:
            </h3>
            {formData.type === 'series' ? (
              <ol className="text-sm text-blue-300 space-y-1 list-decimal list-inside">
                <li>Tìm kiếm phim trên TMDB để tự động điền metadata</li>
                <li>Nhập <strong>kkphim1 Slug</strong> (khuyên dùng) để lấy link xem phim</li>
                <li>Nhập <strong>Số tập</strong> của phim bộ</li>
                <li>Lưu phim</li>
                <li>Trong phần <strong>Tập phim</strong> bên dưới, nhấn <strong>"Đồng bộ Episodes từ kkphim1"</strong> để tự động lấy link_embed</li>
                <li>Có thể thêm/chỉnh sửa từng tập thủ công ngay tại đây khi cần</li>
              </ol>
            ) : (
              <ol className="text-sm text-green-300 space-y-1 list-decimal list-inside">
                <li>Tìm kiếm phim trên TMDB để tự động điền metadata</li>
                <li>Nhập thông tin cơ bản (tiêu đề, mô tả, thể loại...)</li>
                <li>Nhập <strong>ít nhất 1 link streaming</strong> (Link Embed, Stream URL hoặc M3U8)</li>
                <li>Lưu phim → Người dùng có thể xem ngay</li>
              </ol>
            )}
          </div>

          {formData.type === 'series' && id && (
            <div className="bg-dark-lighter rounded-lg p-4 border border-gray-netflix">
              <p className="text-gray-netflix-light text-sm">
                <strong>ℹ️ Quản lý tập:</strong> Sử dụng ngay phần <strong>Tập phim</strong> trong trang chỉnh sửa để đồng bộ từ kkphim1 hoặc thêm/sửa từng tập thủ công. Không cần chuyển sang trang khác.
              </p>
            </div>
          )}

          {/* Old note - removed */}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-netflix">
            <Button
              type="button"
              variant="ghost"
              onClick={() => navigate('/admin/movies')}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              variant="primary"
              leftIcon={<Save className="w-4 h-4" />}
              disabled={loading}
            >
              {loading ? 'Đang lưu...' : id ? 'Cập nhật' : 'Tạo mới'}
            </Button>
          </div>
        </form>

        {/* Episodes Management - for Series */}
        {formData.type === 'series' && id && (
          <div className="mt-8 border-t border-gray-netflix pt-6">
            <div className="flex items-center gap-2 mb-4">
              <Film className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold text-white">Tập phim (Phim bộ)</h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 mb-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleSyncEpisodes}
                disabled={episodesLoading}
              >
                {episodesLoading ? 'Đang đồng bộ...' : 'Đồng bộ Episodes từ kkphim1'}
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={openCreateEpisode}
              >
                + Thêm tập
              </Button>
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-netflix">Mùa:</label>
                <select
                  className="bg-dark-lighter border border-gray-netflix rounded px-2 py-1 text-sm text-white"
                  value={selectedSeason}
                  onChange={(e) => setSelectedSeason(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                >
                  <option value="all">Tất cả</option>
                  {Array.from(new Set(episodes.map(ep => ep.seasonNumber).filter(n => n !== undefined && n !== null)))
                    .sort((a, b) => a - b)
                    .map((season) => (
                      <option key={season} value={season}>Mùa {season}</option>
                    ))}
                </select>
              </div>
            </div>

            <div className="bg-dark-lighter rounded-lg border border-gray-netflix overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-gray-netflix-light">
                    <th className="text-left px-4 py-2">Mùa</th>
                    <th className="text-left px-4 py-2">Tập</th>
                    <th className="text-left px-4 py-2">Tiêu đề</th>
                    <th className="text-left px-4 py-2">Link Embed</th>
                    <th className="text-left px-4 py-2">Trạng thái</th>
                    <th className="text-left px-4 py-2">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {episodesLoading && (
                    <tr>
                      <td colSpan="5" className="px-4 py-6 text-center text-gray-netflix">Đang tải tập phim...</td>
                    </tr>
                  )}
                  {!episodesLoading && (selectedSeason === 'all' ? episodes : episodes.filter(ep => ep.seasonNumber === selectedSeason)).length === 0 && (
                    <tr>
                      <td colSpan="5" className="px-4 py-6 text-center text-gray-netflix">Chưa có tập phim</td>
                    </tr>
                  )}
                  {!episodesLoading && (selectedSeason === 'all' ? episodes : episodes.filter(ep => ep.seasonNumber === selectedSeason)).map((ep) => (
                    <tr key={ep.id} className="border-t border-gray-netflix/40">
                      <td className="px-4 py-2 text-white">{ep.seasonNumber ?? '-'}</td>
                      <td className="px-4 py-2 text-white">{ep.episodeNumber ?? '-'}</td>
                      <td className="px-4 py-2 text-white">{ep.title || ep.name || `Tập ${ep.episodeNumber}`}</td>
                      <td className="px-4 py-2 text-gray-netflix-light truncate max-w-[280px]">
                        {ep.linkEmbed || ep.streamUrl || ep.m3u8Url ? (
                          <span title={ep.linkEmbed || ep.streamUrl || ep.m3u8Url}>
                            {(ep.linkEmbed || ep.streamUrl || ep.m3u8Url).slice(0, 60)}
                          </span>
                        ) : (
                          <span className="text-gray-netflix">(Chưa có)</span>
                        )}
                      </td>
                      <td className="px-4 py-2">
                        <span className={`text-xs px-2 py-1 rounded ${ep.active ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-300'}`}>
                          {ep.active ? 'Hoạt động' : 'Tạm ẩn'}
                        </span>
                      </td>
                      <td className="px-4 py-2 flex items-center gap-2">
                        <Button type="button" variant="outline" onClick={() => openEditEpisode(ep)}>
                          <Edit className="w-4 h-4" /> Sửa
                        </Button>
                        <Button type="button" variant="ghost" onClick={() => handleDeleteEpisode(ep.id)}>
                          <Trash className="w-4 h-4" /> Xóa
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TMDB Search Modal */}
        <Modal
          isOpen={showTmdbModal}
          onClose={() => setShowTmdbModal(false)}
          title="Tìm phim trên TMDB"
          isDark={true}
        >
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Nhập tên phim..."
                value={tmdbSearchQuery}
                onChange={(e) => setTmdbSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearchTmdb()}
                fullWidth
              />
              <Button
                leftIcon={<Search className="w-4 h-4" />}
                onClick={handleSearchTmdb}
                disabled={searchingTmdb}
              >
                {searchingTmdb ? 'Đang tìm...' : 'Tìm'}
              </Button>
            </div>

            {tmdbResults.length > 0 && (
              <div className="max-h-96 overflow-y-auto space-y-2">
                {tmdbResults.map((movie) => {
                  const title = movie.title || movie.name;
                  const originalTitle = movie.original_title || movie.original_name;
                  const releaseDate = movie.release_date || movie.first_air_date;
                  const isTV = movie.media_type === 'tv';
                  
                  return (
                    <div
                      key={`${movie.media_type}-${movie.id}`}
                      className="bg-dark-lighter p-4 rounded-lg border border-dark hover:border-primary cursor-pointer transition-colors"
                      onClick={() => handleSelectTmdbMovie(movie)}
                    >
                      <div className="flex gap-3">
                        <img
                          src={getTMDBImageURL(movie.poster_path, 'small', 'poster')}
                          alt={title}
                          className="w-16 h-24 object-cover rounded"
                          onError={(e) => { e.target.src = '/no-poster.png'; }}
                        />
                        <div className="flex-1">
                          <div className="flex items-start gap-2 mb-1">
                            <h3 className="text-white font-semibold flex-1">{title}</h3>
                            {isTV && (
                              <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded">TV</span>
                            )}
                          </div>
                          <p className="text-sm text-gray-netflix-light mb-1">
                            {originalTitle !== title && originalTitle}
                          </p>
                          <p className="text-xs text-gray-netflix mb-2">
                            {releaseDate?.split('-')[0]} • ⭐ {movie.vote_average?.toFixed(1)}
                          </p>
                          <p className="text-xs text-gray-netflix-light line-clamp-2">
                            {movie.overview}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Modal>

        {/* kkphim1 Search Modal */}
        <Modal
          isOpen={showKkphimModal}
          onClose={() => setShowKkphimModal(false)}
          title="Tìm phim trên kkphim1"
          isDark={true}
        >
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Nhập tên phim..."
                value={kkphimSearchQuery}
                onChange={(e) => setKkphimSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearchKkphim()}
                fullWidth
              />
              <Button
                leftIcon={<Search className="w-4 h-4" />}
                onClick={handleSearchKkphim}
                disabled={searchingKkphim}
              >
                {searchingKkphim ? 'Đang tìm...' : 'Tìm'}
              </Button>
            </div>

            {kkphimResults.length > 0 && (
              <div className="max-h-96 overflow-y-auto space-y-2">
                {kkphimResults.map((item, index) => (
                  <div
                    key={index}
                    className="bg-dark-lighter p-4 rounded-lg border border-dark hover:border-primary cursor-pointer transition-colors"
                    onClick={() => handleSelectKkphimSlug(item.slug)}
                  >
                    <div className="flex gap-3">
                      <img
                        src={item.poster_url || item.thumb_url}
                        alt={item.name}
                        className="w-16 h-24 object-cover rounded"
                        onError={(e) => { e.target.src = '/no-poster.png'; }}
                      />
                      <div className="flex-1">
                        <h3 className="text-white font-semibold mb-1">{item.name}</h3>
                        <p className="text-sm text-gray-netflix-light mb-1">{item.origin_name}</p>
                        <p className="text-xs text-gray-netflix">
                          {item.year} • {item.type}
                        </p>
                        <p className="text-xs text-primary mt-2 font-mono">
                          slug: {item.slug}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!searchingKkphim && kkphimResults.length === 0 && kkphimSearchQuery.trim() && (
              <div className="bg-gray-netflix/20 border border-gray-netflix rounded-lg p-4 text-center">
                <p className="text-gray-netflix-light text-sm">
                  Không tìm thấy kết quả. Hãy thử lại hoặc nhập slug trực tiếp.
                </p>
              </div>
            )}
          </div>
        </Modal>

        {/* Episode Create/Edit Modal */}
        <Modal
          isOpen={showEpisodeModal}
          onClose={() => setShowEpisodeModal(false)}
          title={episodeForm?.id ? 'Chỉnh sửa tập phim' : 'Thêm tập phim'}
          isDark={true}
        >
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Input
                label="Mùa"
                name="seasonNumber"
                type="number"
                value={episodeForm.seasonNumber}
                onChange={handleEpisodeFormChange}
                min={1}
              />
              <Input
                label="Tập"
                name="episodeNumber"
                type="number"
                value={episodeForm.episodeNumber}
                onChange={handleEpisodeFormChange}
                min={1}
              />
              <div className="flex items-end">
                <label className="flex items-center gap-2 text-sm text-white">
                  <input
                    type="checkbox"
                    name="active"
                    checked={episodeForm.active}
                    onChange={handleEpisodeFormChange}
                  />
                  Kích hoạt
                </label>
              </div>
            </div>
            <Input
              label="Tiêu đề tập"
              name="title"
              value={episodeForm.title}
              onChange={handleEpisodeFormChange}
              placeholder="Ví dụ: Tập 1"
              fullWidth
            />
            <Input
              label="Link Embed"
              name="linkEmbed"
              value={episodeForm.linkEmbed}
              onChange={handleEpisodeFormChange}
              placeholder="https://player..."
              fullWidth
            />
            <Input
              label="Stream URL"
              name="streamUrl"
              value={episodeForm.streamUrl}
              onChange={handleEpisodeFormChange}
              placeholder="https://cdn.../video.mp4"
              fullWidth
            />
            <Input
              label="M3U8 URL"
              name="m3u8Url"
              value={episodeForm.m3u8Url}
              onChange={handleEpisodeFormChange}
              placeholder="https://.../index.m3u8"
              fullWidth
            />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowEpisodeModal(false)}>Hủy</Button>
              <Button variant="primary" onClick={submitEpisode}>
                {episodeForm?.id ? 'Lưu' : 'Thêm'}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AdminLayout>
  );
};

export default MovieCreateEditPage;
