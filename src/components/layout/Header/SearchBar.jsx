import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Loader2 } from 'lucide-react';
import { useDebounce } from '../../../hooks/useDebounce';
import { useClickOutside } from '../../../hooks/useClickOutside';
import movieApi from '../../../api/movieApi';
import { getTMDBImageURL } from '../../../config';

const SearchBar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const debouncedQuery = useDebounce(query, 500);
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const searchRef = useClickOutside(() => setIsOpen(false));

  // Search movies
  useEffect(() => {
    const searchMovies = async () => {
      if (debouncedQuery.trim().length < 2) {
        setResults([]);
        return;
      }

      setLoading(true);
      try {
        const response = await movieApi.searchMovies(debouncedQuery, 1);
        setResults(response.results.slice(0, 5));
      } catch (error) {
        console.error('Search error:', error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    searchMovies();
  }, [debouncedQuery]);

  // Handle search submit
  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setIsOpen(false);
      setQuery('');
    }
  };

  // Handle result click
  const handleResultClick = (movieId) => {
    navigate(`/movie/${movieId}`);
    setIsOpen(false);
    setQuery('');
  };

  return (
    <div ref={searchRef} className="relative">
      {/* Search Button/Input */}
      {!isOpen ? (
        <button
          onClick={() => {
            setIsOpen(true);
            setTimeout(() => inputRef.current?.focus(), 100);
          }}
          className="p-2 text-white hover:text-primary transition-colors"
          aria-label="Tìm kiếm"
        >
          <Search className="w-6 h-6" />
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="flex items-center">
          <div className="relative">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm kiếm phim..."
              className="w-64 px-4 py-2 pl-10 bg-dark-lighter text-white rounded-md border-2 border-transparent focus:border-primary focus:outline-none"
              autoComplete="off"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-netflix" />
            
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-netflix hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </form>
      )}

      {/* Search Results Dropdown */}
      {isOpen && (query.length >= 2 || loading) && (
        <div className="absolute top-full right-0 mt-2 w-96 max-w-[calc(100vw-2rem)] bg-dark-lighter rounded-lg shadow-2xl border border-dark overflow-hidden z-50">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 text-primary animate-spin" />
            </div>
          ) : results.length > 0 ? (
            <>
              <div className="max-h-96 overflow-y-auto">
                {results.map((movie) => (
                  <button
                    key={movie.id}
                    onClick={() => handleResultClick(movie.id)}
                    className="flex items-start gap-3 p-3 w-full hover:bg-dark transition-colors"
                  >
                    {/* Poster */}
                    <img
                      src={getTMDBImageURL(movie.poster_path, 'small', 'poster')}
                      alt={movie.title}
                      className="w-12 h-16 object-cover rounded flex-shrink-0"
                      onError={(e) => {
                        e.target.src = '/placeholder-movie.jpg';
                      }}
                    />

                    {/* Info */}
                    <div className="flex-1 text-left">
                      <h4 className="text-white font-medium line-clamp-1">
                        {movie.title}
                      </h4>
                      <p className="text-xs text-gray-netflix-light mt-1">
                        {movie.release_date?.split('-')[0] || 'N/A'}
                      </p>
                      {Number.isFinite(parseFloat(movie.vote_average)) && parseFloat(movie.vote_average) > 0 && (
                        <div className="flex items-center gap-1 mt-1">
                          <span className="text-xs text-yellow-500">★</span>
                          <span className="text-xs text-gray-netflix-light">
                            {parseFloat(movie.vote_average).toFixed(1)}
                          </span>
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {/* View All Results */}
              <button
                onClick={() => {
                  navigate(`/search?q=${encodeURIComponent(query)}`);
                  setIsOpen(false);
                  setQuery('');
                }}
                className="w-full p-3 bg-dark hover:bg-dark-lighter text-primary text-sm font-medium border-t border-dark-lighter transition-colors"
              >
                Xem tất cả kết quả
              </button>
            </>
          ) : (
            <div className="py-8 text-center text-gray-netflix">
              Không tìm thấy kết quả
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;