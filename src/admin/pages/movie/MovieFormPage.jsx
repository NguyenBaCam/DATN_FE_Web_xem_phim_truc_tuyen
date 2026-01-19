import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Search, Film, Tv, Plus, Trash2, X, Upload } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout/AdminLayout';
import useDocumentTitle from '../../../hooks/useDocumentTitle';
import Button from '../../../components/common/Button/Button';
import Input from '../../../components/common/Input/Input';
import Modal from '../../../components/common/Modal/Modal';
import adminApi from '../../api/adminApi';
import movieApi from '../../../api/movieApi';
import axiosClient from '../../../api/axiosClient';
import { getTMDBImageURL } from '../../../config';
import { FALLBACK_THUMB } from '../../constants/placeholders';

// Trang quản trị biểu mẫu phim: tạo/chỉnh sửa phim lẻ & phim bộ,
// hỗ trợ tìm dữ liệu từ TMDB, upload video, và quản lý tập phim.
const MovieFormPage = () => {
  useDocumentTitle('Admin - Biểu mẫu phim');
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [genres, setGenres] = useState([]);
  
  // Tìm kiếm TMDB
  const [showTmdbModal, setShowTmdbModal] = useState(false);
  const [tmdbQuery, setTmdbQuery] = useState('');
  const [tmdbResults, setTmdbResults] = useState([]);
  const [searchingTmdb, setSearchingTmdb] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    originalTitle: '',
    overview: '',
    type: 'single', // 'single' (phim lẻ) | 'series' (phim bộ)
    posterPath: '',
    backdropPath: '',
    voteAverage: 0,
    voteCount: 0,
    releaseDate: '',
    runtime: 0,
    status: 'Released',
    language: 'vi',
    tmdbId: '',
    trailerUrl: '',
    isActive: true,
    // Cho phim lẻ
    linkEmbed: '',
    // Cho series
    numberOfSeasons: 1,
    numberOfEpisodes: 1,
    // Mối quan hệ (IDs)
    genreIds: [],
    // Các tập cho series (tùy chọn khi tạo)
    episodes: []
  });

  // Trạng thái tải lên
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState('');

  useEffect(() => {
    // Lấy danh sách thể loại và (nếu có id) lấy thông tin phim để chỉnh sửa
    fetchGenres();
    if (id) {
      fetchMovie();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Lấy danh sách thể loại từ backend và chuẩn hoá dữ liệu trả về
  const fetchGenres = async () => {
    try {
      const response = await axiosClient.get('/genres', { params: { limit: 100 } });
      const payload = response.data?.data || response.data || [];
      const list = payload.genres || payload.data || payload;
      setGenres(Array.isArray(list) ? list : []);
    } catch (error) {
      if (import.meta.env.DEV) console.error('Lỗi lấy danh sách thể loại:', error);
      setGenres([]);
    }
  };

  // Lấy chi tiết phim theo id, ánh xạ dữ liệu sang formData (bao gồm tập phim nếu có)
  const fetchMovie = async () => {
    setLoading(true);
    try {
      const response = await adminApi.getMovieDetail(id);
      const movie = response.data?.data || response.data || response;
      
      // Ánh xạ các tập từ backend (nếu có)
      const existingEpisodes = movie.episodes?.map(ep => ({
        seasonNumber: ep.seasonNumber || 1,
        episodeNumber: ep.episodeNumber || 1,
        linkEmbed: ep.linkEmbed || '',
        isActive: ep.isActive !== undefined ? ep.isActive : true
      })) || [];
      
      setFormData({
        title: movie.title || '',
        originalTitle: movie.originalTitle || '',
        overview: movie.overview || '',
        type: movie.type || 'single',
        posterPath: movie.posterPath || '',
        backdropPath: movie.backdropPath || '',
        voteAverage: movie.voteAverage || 0,
        voteCount: movie.voteCount || 0,
        releaseDate: movie.releaseDate ? movie.releaseDate.split('T')[0] : '',
        runtime: movie.runtime || 0,
        status: movie.status || 'Released',
        language: movie.language || 'vi',
        tmdbId: movie.tmdbId || '',
        trailerUrl: movie.trailerUrl || '',
        isActive: movie.isActive !== undefined ? movie.isActive : true,
        linkEmbed: movie.linkEmbed || '',
        numberOfSeasons: movie.numberOfSeasons ?? 1,
        numberOfEpisodes: movie.numberOfEpisodes ?? 1,
        genreIds: movie.Genres?.map(g => g.id) || movie.genres?.map(g => g.id) || [],
        episodes: existingEpisodes
      });
    } catch (error) {
      if (import.meta.env.DEV) console.error('Lỗi lấy thông tin phim:', error);
      alert('Không thể tải thông tin phim');
      navigate('/admin/movies');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleTypeChange = (type) => {
    setFormData(prev => ({
      ...prev,
      type,
      // Đổi loại phim sẽ đặt lại các trường liên quan để tránh dữ liệu sai
      linkEmbed: type === 'series' ? '' : prev.linkEmbed,
      numberOfSeasons: type === 'single' ? 1 : prev.numberOfSeasons,
      numberOfEpisodes: type === 'single' ? 1 : prev.numberOfEpisodes,
      episodes: type === 'single' ? [] : prev.episodes
    }));
  };

  const handleGenreToggle = (genreId) => {
    setFormData(prev => ({
      ...prev,
      genreIds: prev.genreIds.includes(genreId)
        ? prev.genreIds.filter(id => id !== genreId)
        : [...prev.genreIds, genreId]
    }));
  };

  // Tìm kiếm TMDB
  const handleSearchTmdb = async () => {
    if (!tmdbQuery.trim()) return;
    
    setSearchingTmdb(true);
    try {
      // Tìm đồng thời phim và TV show từ TMDB
      const [movieResults, tvResults] = await Promise.all([
        movieApi.searchMovies(tmdbQuery).catch(() => ({ results: [] })),
        movieApi.searchTV ? movieApi.searchTV(tmdbQuery).catch(() => ({ results: [] })) : { results: [] }
      ]);
      
      const movies = (movieResults.results || []).map(m => ({ ...m, media_type: 'movie' }));
      const tvShows = (tvResults.results || []).map(tv => ({ ...tv, media_type: 'tv' }));
      
      setTmdbResults([...movies, ...tvShows]);
    } catch (error) {
      if (import.meta.env.DEV) console.error('Lỗi tìm kiếm TMDB:', error);
    } finally {
      setSearchingTmdb(false);
    }
  };

  const handleSelectTmdb = async (item) => {
    try {
      const isTV = item.media_type === 'tv' || (item.name && !item.title);
      const detailRes = isTV 
        ? await movieApi.getTVDetails(item.id)
        : await movieApi.getMovieDetails(item.id);
      
      const detail = detailRes?.data || detailRes;
      
      // Ánh xạ thể loại từ TMDB sang hệ thống nội bộ
      const tmdbGenreIds = detail.genres?.map(g => g.id) || [];
      const matchedGenreIds = genres
        .filter(g => g.tmdbId && tmdbGenreIds.includes(parseInt(g.tmdbId)))
        .map(g => g.id);

      setFormData(prev => ({
        ...prev,
        title: detail.title || detail.name || prev.title,
        originalTitle: detail.original_title || detail.original_name || prev.originalTitle,
        overview: detail.overview || prev.overview,
        type: isTV ? 'series' : 'single',
        posterPath: detail.poster_path || prev.posterPath,
        backdropPath: detail.backdrop_path || prev.backdropPath,
        voteAverage: detail.vote_average || prev.voteAverage,
        voteCount: detail.vote_count || prev.voteCount,
        releaseDate: detail.release_date || detail.first_air_date || prev.releaseDate,
        runtime: detail.runtime || detail.episode_run_time?.[0] || prev.runtime,
        status: detail.status || prev.status,
        language: detail.original_language || prev.language,
        tmdbId: detail.id?.toString() || prev.tmdbId,
        // Tự động cập nhật số mùa và tập dựa trên dữ liệu TMDB (chỉ áp dụng cho phim bộ)
        numberOfSeasons: isTV ? (detail.number_of_seasons || 1) : prev.numberOfSeasons,
        numberOfEpisodes: isTV ? (detail.number_of_episodes || 1) : prev.numberOfEpisodes,
        genreIds: matchedGenreIds.length > 0 ? matchedGenreIds : prev.genreIds
      }));
      
      setShowTmdbModal(false);
      setTmdbQuery('');
      setTmdbResults([]);
    } catch (error) {
      if (import.meta.env.DEV) console.error('Lỗi lấy chi tiết TMDB:', error);
      alert('Không thể lấy thông tin từ TMDB');
    }
  };

  // Quản lý các tập phim cho Series
  // Thêm một tập phim mới vào danh sách tập (dùng cho phim bộ)
  const addEpisode = () => {
    setFormData(prev => ({
      ...prev,
      episodes: [
        ...prev.episodes,
        {
          seasonNumber: 1,
          episodeNumber: prev.episodes.length + 1,
          linkEmbed: '',
          isActive: true
        }
      ]
    }));
  };

  // Cập nhật thông tin một tập phim theo chỉ số
  const updateEpisode = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      episodes: prev.episodes.map((ep, i) => 
        i === index ? { ...ep, [field]: value } : ep
      )
    }));
  };

  // Xoá một tập phim khỏi danh sách
  const removeEpisode = (index) => {
    setFormData(prev => ({
      ...prev,
      episodes: prev.episodes.filter((_, i) => i !== index)
    }));
  };

  // Xử lý tải lên video
  const handleVideoUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Kiểm tra loại tệp (chỉ chấp nhận định dạng video phổ biến)
    const allowedTypes = ['video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska', 'video/webm'];
    if (!allowedTypes.includes(file.type)) {
      alert('Chỉ chấp nhận file video (mp4, mpeg, mov, avi, mkv, webm)');
      return;
    }

    // Kiểm tra kích thước tệp (giới hạn 500MB để đảm bảo hiệu năng)
    if (file.size > 500 * 1024 * 1024) {
      alert('File quá lớn. Kích thước tối đa là 500MB');
      return;
    }

    setUploadingVideo(true);
    setUploadProgress(0);

    try {
      const response = await adminApi.uploadMovieVideo(file, (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(percentCompleted);
      });

      const videoUrl = response.data?.data?.url || response.data?.url;
      setUploadedVideoUrl(videoUrl);
      setFormData(prev => ({
        ...prev,
        linkEmbed: `${window.location.origin}${videoUrl}`
      }));

      alert('Upload video thành công!');
    } catch (error) {
      if (import.meta.env.DEV) console.error('Lỗi tải lên video:', error);
      alert(error.response?.data?.message || 'Có lỗi xảy ra khi upload video');
    } finally {
      setUploadingVideo(false);
      setUploadProgress(0);
    }
  };

  // Xử lý tải lên video tập phim
  // Upload video cho từng tập phim và cập nhật link embed của tập tương ứng
  const handleEpisodeVideoUpload = async (event, episodeIndex) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska', 'video/webm'];
    if (!allowedTypes.includes(file.type)) {
      alert('Chỉ chấp nhận file video (mp4, mpeg, mov, avi, mkv, webm)');
      return;
    }

    if (file.size > 500 * 1024 * 1024) {
      alert('File quá lớn. Kích thước tối đa là 500MB');
      return;
    }

    try {
      const response = await adminApi.uploadEpisodeVideo(file, (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        if (import.meta.env.DEV) console.log(`Tiến độ tải lên: ${percentCompleted}%`);
      });

      const videoUrl = response.data?.data?.url || response.data?.url;
      updateEpisode(episodeIndex, 'linkEmbed', `${window.location.origin}${videoUrl}`);
      alert('Upload video tập phim thành công!');
    } catch (error) {
      if (import.meta.env.DEV) console.error('Lỗi tải lên video tập phim:', error);
      alert(error.response?.data?.message || 'Có lỗi xảy ra khi upload video');
    }
  };

  // Xử lý lưu phim: xác thực dữ liệu, chuẩn hoá số mùa/tập,
  // tạo/cập nhật phim và (nếu là phim bộ) lưu từng tập riêng
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Xác thực dữ liệu bắt buộc
    if (!formData.title.trim()) {
      alert('Vui lòng nhập tên phim');
      return;
    }

    if (formData.type === 'single' && !formData.linkEmbed?.trim()) {
      if (!confirm('Phim lẻ chưa có link embed. Bạn có muốn tiếp tục?')) {
        return;
      }
    }

    if (formData.type === 'series' && formData.episodes.length === 0) {
      if (!confirm('Phim bộ chưa có tập phim nào. Bạn có muốn tiếp tục?')) {
        return;
      }
    }

    setSaving(true);
    try {
      // Chuẩn hoá số mùa/tập: nếu là phim bộ, suy ra từ danh sách episodes
      let calculatedSeasons = parseInt(formData.numberOfSeasons) || 1;
      let calculatedEpisodes = parseInt(formData.numberOfEpisodes) || 1;
      
      if (formData.type === 'series' && formData.episodes.length > 0) {
        const seasons = [...new Set(formData.episodes.map(e => e.seasonNumber))];
        calculatedSeasons = seasons.length;
        calculatedEpisodes = formData.episodes.length;
      }
      
      const payload = {
        ...formData,
        voteAverage: parseFloat(formData.voteAverage) || 0,
        voteCount: parseInt(formData.voteCount) || 0,
        runtime: parseInt(formData.runtime) || 0,
        numberOfSeasons: calculatedSeasons,
        numberOfEpisodes: calculatedEpisodes,
      };
      
      // Loại bỏ trường 'episodes' khỏi payload phim — tập sẽ được lưu riêng
      const moviePayload = { ...payload };
      delete moviePayload.episodes;

      if (id) {
        // Cập nhật thông tin phim
        await adminApi.updateMovie(id, moviePayload);
        
        // Lưu danh sách tập riêng nếu là phim bộ
        if (formData.type === 'series' && formData.episodes.length > 0) {
          console.log('💾 Saving episodes:', formData.episodes);
          for (const ep of formData.episodes) {
            const episodeData = {
              movieId: id,
              movie_id: id,
              seasonNumber: ep.seasonNumber,
              season_number: ep.seasonNumber,
              episodeNumber: ep.episodeNumber,
              episode_number: ep.episodeNumber,
              linkEmbed: ep.linkEmbed?.trim() || undefined,
              link_embed: ep.linkEmbed?.trim() || undefined,
              active: ep.isActive !== undefined ? ep.isActive : true,
            };
            
            try {
              await adminApi.createEpisode(episodeData);
            } catch (err) {
              console.warn('Không thể lưu tập phim:', ep, err);
            }
          }
        }
        
        alert('Cập nhật phim thành công!');
        // Tải lại dữ liệu từ backend để hiển thị chính xác
        await fetchMovie();
      } else {
        await adminApi.createMovie(moviePayload);
        alert('Thêm phim thành công!');
        navigate('/admin/movies');
      }

    } catch (error) {
      if (import.meta.env.DEV) console.error('Error saving movie:', error);
      alert(error.response?.data?.message || 'Có lỗi xảy ra khi lưu phim');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-white">Đang tải...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Tiêu đề */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/admin/movies')}
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-white">
                {id ? 'Chỉnh sửa phim' : 'Thêm phim mới'}
              </h1>
              <p className="text-gray-netflix-light mt-1">
                {id ? 'Cập nhật thông tin phim' : 'Tạo phim mới trong hệ thống'}
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowTmdbModal(true)}
          >
            <Search className="w-4 h-4 mr-2" />
            Tìm từ TMDB
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Chọn loại phim */}
          <div className="bg-dark-lighter p-6 rounded-lg border border-dark">
            <h3 className="text-lg font-semibold text-white mb-4">Loại phim</h3>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => handleTypeChange('single')}
                className={`flex-1 p-4 rounded-lg border-2 transition-all ${
                  formData.type === 'single'
                    ? 'border-primary bg-primary/10'
                    : 'border-dark hover:border-gray-netflix'
                }`}
              >
                <Film className={`w-8 h-8 mx-auto mb-2 ${
                  formData.type === 'single' ? 'text-primary' : 'text-gray-netflix'
                }`} />
                <p className="text-white font-medium">Phim lẻ</p>
                <p className="text-xs text-gray-netflix mt-1">Single movie với 1 link embed</p>
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('series')}
                className={`flex-1 p-4 rounded-lg border-2 transition-all ${
                  formData.type === 'series'
                    ? 'border-primary bg-primary/10'
                    : 'border-dark hover:border-gray-netflix'
                }`}
              >
                <Tv className={`w-8 h-8 mx-auto mb-2 ${
                  formData.type === 'series' ? 'text-primary' : 'text-gray-netflix'
                }`} />
                <p className="text-white font-medium">Phim bộ</p>
                <p className="text-xs text-gray-netflix mt-1">TV series với nhiều mùa/tập</p>
              </button>
            </div>
          </div>

          {/* Thông tin cơ bản */}
          <div className="bg-dark-lighter p-6 rounded-lg border border-dark space-y-4">
            <h3 className="text-lg font-semibold text-white mb-4">Thông tin cơ bản</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-netflix-light mb-2">
                  Tên phim <span className="text-red-500">*</span>
                </label>
                <Input
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="VD: Avengers: Endgame"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-netflix-light mb-2">
                  Tên gốc
                </label>
                <Input
                  name="originalTitle"
                  value={formData.originalTitle}
                  onChange={handleInputChange}
                  placeholder="VD: Avengers: Endgame"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-netflix-light mb-2">
                Mô tả
              </label>
              <textarea
                name="overview"
                value={formData.overview}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-4 py-2 bg-dark border border-dark rounded-lg text-white focus:border-primary focus:outline-none"
                placeholder="Mô tả nội dung phim..."
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-gray-netflix-light mb-2">
                  Ngày phát hành
                </label>
                <Input
                  type="date"
                  name="releaseDate"
                  value={formData.releaseDate}
                  onChange={handleInputChange}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-netflix-light mb-2">
                  Thời lượng (phút)
                </label>
                <Input
                  type="number"
                  name="runtime"
                  value={formData.runtime}
                  onChange={handleInputChange}
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-netflix-light mb-2">
                  Trạng thái
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-dark border border-dark rounded-lg text-white focus:border-primary focus:outline-none"
                >
                  <option value="Released">Đã phát hành</option>
                  <option value="Post Production">Hậu kỳ</option>
                  <option value="In Production">Đang sản xuất</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-gray-netflix-light mb-2">
                  Đánh giá (0-10)
                </label>
                <Input
                  type="number"
                  name="voteAverage"
                  value={formData.voteAverage}
                  onChange={handleInputChange}
                  min="0"
                  max="10"
                  step="0.1"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-netflix-light mb-2">
                  Số lượt đánh giá
                </label>
                <Input
                  type="number"
                  name="voteCount"
                  value={formData.voteCount}
                  onChange={handleInputChange}
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-netflix-light mb-2">
                  Ngôn ngữ
                </label>
                <Input
                  name="language"
                  value={formData.language}
                  onChange={handleInputChange}
                  placeholder="vi, en, ko..."
                />
              </div>
            </div>
          </div>

          {/* Hình ảnh & Video */}
          <div className="bg-dark-lighter p-6 rounded-lg border border-dark space-y-4">
            <h3 className="text-lg font-semibold text-white mb-4">Hình ảnh & Video</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-netflix-light mb-2">
                  Poster Path (TMDB)
                </label>
                <Input
                  name="posterPath"
                  value={formData.posterPath}
                  onChange={handleInputChange}
                  placeholder="/abc123.jpg"
                />
                {formData.posterPath && (
                  <img
                    src={getTMDBImageURL(formData.posterPath, 'small', 'poster')}
                    alt="Poster"
                    className="mt-2 w-32 h-48 object-cover rounded"
                  />
                )}
              </div>
              <div>
                <label className="block text-sm text-gray-netflix-light mb-2">
                  Backdrop Path (TMDB)
                </label>
                <Input
                  name="backdropPath"
                  value={formData.backdropPath}
                  onChange={handleInputChange}
                  placeholder="/xyz789.jpg"
                />
                {formData.backdropPath && (
                  <img
                    src={getTMDBImageURL(formData.backdropPath, 'small', 'backdrop')}
                    alt="Backdrop"
                    className="mt-2 w-full h-32 object-cover rounded"
                  />
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-netflix-light mb-2">
                  Trailer URL (YouTube)
                </label>
                <Input
                  name="trailerUrl"
                  value={formData.trailerUrl}
                  onChange={handleInputChange}
                  placeholder="https://www.youtube.com/watch?v=..."
                />
              </div>
              <div>
                <label className="block text-sm text-gray-netflix-light mb-2">
                  TMDB ID
                </label>
                <Input
                  name="tmdbId"
                  value={formData.tmdbId}
                  onChange={handleInputChange}
                  placeholder="299536"
                />
              </div>
            </div>
          </div>

          {/* Chọn thể loại */}
          <div className="bg-dark-lighter p-6 rounded-lg border border-dark">
            <h3 className="text-lg font-semibold text-white mb-4">Thể loại</h3>
            <div className="flex flex-wrap gap-2">
              {genres.map(genre => (
                <button
                  key={genre.id}
                  type="button"
                  onClick={() => handleGenreToggle(genre.id)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    formData.genreIds.includes(genre.id)
                      ? 'bg-primary text-white'
                      : 'bg-dark text-gray-netflix-light hover:bg-dark-light'
                  }`}
                >
                  {genre.name}
                </button>
              ))}
            </div>
            {genres.length === 0 && (
              <p className="text-gray-netflix text-sm">
                Chưa có thể loại. Vui lòng thêm thể loại trong tab "Thể loại".
              </p>
            )}
          </div>

          {/* Phim lẻ - Link Embed */}
          {formData.type === 'single' && (
            <div className="bg-dark-lighter p-6 rounded-lg border border-dark">
              <h3 className="text-lg font-semibold text-white mb-4">
                Link phim <span className="text-xs text-gray-netflix">(Phim lẻ)</span>
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-netflix-light mb-2">
                    Link Embed
                  </label>
                  <Input
                    name="linkEmbed"
                    value={formData.linkEmbed}
                    onChange={handleInputChange}
                    placeholder="https://player.phimapi.com/player/?url=..."
                  />
                  <p className="text-xs text-gray-netflix mt-2">
                    Link iframe để xem phim trực tiếp
                  </p>
                </div>

                <div className="border-t border-dark pt-4">
                  <label className="block text-sm text-gray-netflix-light mb-2">
                    Hoặc tải video lên <span className="text-xs text-gray-netflix">(mp4, mpeg, mov, avi, mkv, webm - tối đa 500MB)</span>
                  </label>
                  <div className="flex items-center gap-4">
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleVideoUpload}
                        disabled={uploadingVideo}
                        className="hidden"
                      />
                      <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-dashed transition-all ${
                        uploadingVideo 
                          ? 'border-gray-600 bg-gray-800 cursor-not-allowed' 
                          : 'border-primary hover:border-primary/80 hover:bg-primary/10'
                      }`}>
                        <Upload className="w-5 h-5 text-primary" />
                        <span className="text-white">
                          {uploadingVideo ? 'Đang tải...' : 'Chọn file video'}
                        </span>
                      </div>
                    </label>
                    {uploadingVideo && (
                      <div className="flex-1">
                        <div className="w-full bg-dark-light rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                        <p className="text-xs text-gray-netflix mt-1">{uploadProgress}%</p>
                      </div>
                    )}
                  </div>
                  {uploadedVideoUrl && (
                    <p className="text-xs text-green-500 mt-2">
                      ✓ Video đã được tải lên thành công
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Phim bộ - Mùa & Tập phim */}
          {formData.type === 'series' && (
            <div className="bg-dark-lighter p-6 rounded-lg border border-dark space-y-4">
              <h3 className="text-lg font-semibold text-white mb-4">
                Mùa & Tập phim <span className="text-xs text-gray-netflix">(Phim bộ)</span>
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-netflix-light mb-2">
                    Số mùa
                  </label>
                  <Input
                    type="number"
                    name="numberOfSeasons"
                    value={formData.numberOfSeasons}
                    onChange={handleInputChange}
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-netflix-light mb-2">
                    Tổng số tập
                  </label>
                  <Input
                    type="number"
                    name="numberOfEpisodes"
                    value={formData.numberOfEpisodes}
                    onChange={handleInputChange}
                    min="1"
                  />
                </div>
              </div>

              {/* Danh sách tập phim */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm text-gray-netflix-light">
                    Danh sách tập phim (tùy chọn)
                  </label>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={addEpisode}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Thêm tập
                  </Button>
                </div>

                {formData.episodes.length === 0 && (
                  <p className="text-gray-netflix text-sm p-4 bg-dark rounded-lg">
                    Chưa có tập phim. Bạn có thể thêm sau khi tạo phim.
                  </p>
                )}

                {formData.episodes.map((episode, index) => (
                  <div key={index} className="bg-dark p-4 rounded-lg mb-3 space-y-3">
                    <div className="flex items-start gap-4">
                      <div className="flex-1 grid grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs text-gray-netflix-light mb-1">Mùa</label>
                          <Input
                            type="number"
                            value={episode.seasonNumber}
                            onChange={(e) => updateEpisode(index, 'seasonNumber', parseInt(e.target.value))}
                            min="1"
                            size="sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-netflix-light mb-1">Tập</label>
                          <Input
                            type="number"
                            value={episode.episodeNumber}
                            onChange={(e) => updateEpisode(index, 'episodeNumber', parseInt(e.target.value))}
                            min="1"
                            size="sm"
                          />
                        </div>
                        <div className="col-span-3">
                          <label className="block text-xs text-gray-netflix-light mb-1">Link Embed</label>
                          <Input
                            value={episode.linkEmbed}
                            onChange={(e) => updateEpisode(index, 'linkEmbed', e.target.value)}
                            placeholder="https://player.phimapi.com/..."
                            size="sm"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeEpisode(index)}
                        className="p-2 text-red-400 hover:bg-red-500/10 rounded transition mt-5"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    {/* Tải video cho từng tập */}
                    <div className="pt-2 border-t border-dark-light">
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          accept="video/*"
                          onChange={(e) => handleEpisodeVideoUpload(e, index)}
                          className="hidden"
                        />
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded border border-primary/50 hover:bg-primary/10 transition-all w-fit">
                          <Upload className="w-4 h-4 text-primary" />
                          <span className="text-sm text-white">Tải video tập phim</span>
                        </div>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Trạng thái hiển thị */}
          <div className="bg-dark-lighter p-6 rounded-lg border border-dark">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleInputChange}
                className="w-5 h-5 rounded border-gray-400 text-primary focus:ring-primary"
              />
              <div>
                <p className="text-white font-medium">Kích hoạt phim</p>
                <p className="text-sm text-gray-netflix">
                  Phim sẽ hiển thị công khai cho người dùng
                </p>
              </div>
            </label>
          </div>

          {/* Hành động */}
          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Đang lưu...' : (id ? 'Cập nhật' : 'Tạo phim')}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/admin/movies')}
            >
              Hủy
            </Button>
          </div>
        </form>

        {/* Modal tìm kiếm TMDB */}
        <Modal
          isOpen={showTmdbModal}
          onClose={() => setShowTmdbModal(false)}
          title="Tìm kiếm từ TMDB"
        >
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={tmdbQuery}
                onChange={(e) => setTmdbQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearchTmdb()}
                placeholder="Tìm phim hoặc TV show..."
              />
              <Button onClick={handleSearchTmdb} disabled={searchingTmdb}>
                <Search className="w-4 h-4" />
              </Button>
            </div>

            {searchingTmdb && (
              <p className="text-center text-gray-netflix">Đang tìm kiếm...</p>
            )}

            <div className="max-h-96 overflow-y-auto space-y-2">
              {tmdbResults.map((item) => (
                <button
                  key={`${item.media_type}-${item.id}`}
                  type="button"
                  onClick={() => handleSelectTmdb(item)}
                  className="w-full flex items-center gap-3 p-3 bg-dark hover:bg-dark-light rounded-lg transition text-left"
                >
                  <img
                    src={getTMDBImageURL(item.poster_path, 'small', 'poster')}
                    alt={item.title || item.name}
                    className="w-12 h-16 object-cover rounded"
                    onError={(e) => { e.target.src = FALLBACK_THUMB; }}
                  />
                  <div className="flex-1">
                    <p className="text-white font-medium">{item.title || item.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-netflix">
                        {item.release_date || item.first_air_date}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        item.media_type === 'tv' 
                          ? 'bg-blue-500/20 text-blue-400' 
                          : 'bg-purple-500/20 text-purple-400'
                      }`}>
                        {item.media_type === 'tv' ? 'TV' : 'Movie'}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {tmdbResults.length === 0 && !searchingTmdb && tmdbQuery && (
              <p className="text-center text-gray-netflix">Không tìm thấy kết quả</p>
            )}
          </div>
        </Modal>
      </div>
    </AdminLayout>
  );
};

export default MovieFormPage;
