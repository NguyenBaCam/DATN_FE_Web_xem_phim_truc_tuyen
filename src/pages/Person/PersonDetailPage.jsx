import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, MapPin, ExternalLink, Film } from 'lucide-react';
import Loading from '../../components/common/Loading/Loading';
import Button from '../../components/common/Button/Button';
import tmdbApi from '../../api/tmdbApi';
import { getTMDBImageURL } from '../../config';
import { formatDate } from '../../utils/formatDate';

const PersonDetailPage = () => {
  const { id } = useParams();
  const [person, setPerson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('movies'); // 'movies' or 'tv'

  useEffect(() => {
    fetchPersonDetails();
    window.scrollTo(0, 0);
    // eslint-disable-next-line
  }, [id]);

  const fetchPersonDetails = async () => {
    setLoading(true);
    try {
      const response = await tmdbApi.getPersonDetail(id);
      console.log('✅ Person API response:', response);
      // tmdbClient interceptor already returns response.data, so response IS the data
      setPerson(response);
    } catch (error) {
      console.error('❌ Failed to fetch person details:', error);
      // Show error message
      alert('Không thể tải thông tin diễn viên. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  if (!person) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-white mb-4">Không tìm thấy thông tin</h2>
        <Link to="/">
          <Button>Về trang chủ</Button>
        </Link>
      </div>
    );
  }

  const movieCredits = person.movie_credits?.cast || [];
  const tvCredits = person.tv_credits?.cast || [];
  const knownFor = selectedTab === 'movies' 
    ? movieCredits.sort((a, b) => b.popularity - a.popularity).slice(0, 20)
    : tvCredits.sort((a, b) => b.popularity - a.popularity).slice(0, 20);

  return (
    <div>
      {/* Hero Section */}
      <div className="relative bg-gradient-to-b from-dark to-dark-lighter">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Profile Image */}
            <div className="md:col-span-1">
              <img
                src={getTMDBImageURL(person.profile_path, 'medium', 'poster')}
                alt={person.name}
                className="w-full rounded-lg shadow-2xl"
              />
            </div>

            {/* Info */}
            <div className="md:col-span-2 space-y-6">
              <div>
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                  {person.name}
                </h1>
                
                {/* Metadata */}
                <div className="flex flex-wrap gap-4 text-gray-netflix-light">
                  {person.birthday && (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5" />
                      <span>
                        {formatDate(person.birthday, 'dd/MM/yyyy')}
                        {person.deathday && ` - ${formatDate(person.deathday, 'dd/MM/yyyy')}`}
                      </span>
                    </div>
                  )}
                  {person.place_of_birth && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-5 h-5" />
                      <span>{person.place_of_birth}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Known For */}
              {person.known_for_department && (
                <div>
                  <p className="text-gray-netflix-light">Nghề nghiệp</p>
                  <p className="text-white text-xl font-semibold">{person.known_for_department}</p>
                </div>
              )}

              {/* External Links */}
              {person.external_ids && (
                <div className="flex gap-3">
                  {person.external_ids.imdb_id && (
                    <a
                      href={`https://www.imdb.com/name/${person.external_ids.imdb_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                      IMDb <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                  {person.homepage && (
                    <a
                      href={person.homepage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-gray-netflix hover:bg-gray-netflix-dark text-white px-4 py-2 rounded-lg transition-colors"
                    >
                      Website <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              )}

              {/* Biography */}
              {person.biography && (
                <div>
                  <h2 className="text-2xl font-bold text-white mb-3">Tiểu sử</h2>
                  <p className="text-gray-netflix-light leading-relaxed whitespace-pre-line">
                    {person.biography}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Credits Section */}
      <div className="container mx-auto px-4 py-12">
        {/* Tabs */}
        <div className="flex gap-4 border-b border-gray-netflix mb-8">
          <button
            onClick={() => setSelectedTab('movies')}
            className={`px-4 py-3 font-semibold transition-colors ${
              selectedTab === 'movies'
                ? 'text-primary border-b-2 border-primary'
                : 'text-gray-netflix-light hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2">
              <Film className="w-5 h-5" />
              Phim ({movieCredits.length})
            </div>
          </button>
          <button
            onClick={() => setSelectedTab('tv')}
            className={`px-4 py-3 font-semibold transition-colors ${
              selectedTab === 'tv'
                ? 'text-primary border-b-2 border-primary'
                : 'text-gray-netflix-light hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2">
              <Film className="w-5 h-5" />
              TV Shows ({tvCredits.length})
            </div>
          </button>
        </div>

        {/* Credits Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {knownFor.map((credit) => (
            <Link
              key={credit.id}
              to={`/movie/${credit.id}`}
              className="group"
            >
              <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-dark-lighter">
                <img
                  src={getTMDBImageURL(credit.poster_path, 'small', 'poster')}
                  alt={credit.title || credit.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <p className="text-white text-sm font-medium line-clamp-2">
                      {credit.title || credit.name}
                    </p>
                    {credit.character && (
                      <p className="text-gray-netflix-light text-xs mt-1 line-clamp-1">
                        vai {credit.character}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-2">
                <p className="text-white text-sm font-medium line-clamp-1">
                  {credit.title || credit.name}
                </p>
                {credit.release_date || credit.first_air_date ? (
                  <p className="text-gray-netflix-light text-xs">
                    {formatDate(credit.release_date || credit.first_air_date, 'yyyy')}
                  </p>
                ) : null}
              </div>
            </Link>
          ))}
        </div>

        {knownFor.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-netflix-light">Không có dữ liệu</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PersonDetailPage;
