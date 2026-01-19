import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import tmdbApi from '../../api/tmdbApi';
import MovieList from '../../components/movie/MovieList/MovieList';
import Loading from '../../components/common/Loading/Loading';
import Button from '../../components/common/Button/Button';

const SearchResultPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  useEffect(() => {
    if (query) {
      searchMovies();
    }
    // eslint-disable-next-line
  }, [query, page]);

  const searchMovies = async () => {
    try {
      setLoading(true);
      const data = await tmdbApi.searchMovies(query, page);
      setMovies(data.results || []);
      setTotalPages(data.total_pages || 1);
      setTotalResults(data.total_results || 0);
    } catch (error) {
      console.error('Error searching movies:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!query) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Search className="w-24 h-24 mx-auto mb-4 text-gray-600" />
          <h2 className="text-2xl font-bold mb-2">Tìm kiếm phim</h2>
          <p className="text-gray-400">Nhập từ khóa để tìm kiếm phim yêu thích</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">
            Kết quả tìm kiếm: "{query}"
          </h1>
          {!loading && (
            <p className="text-gray-400">
              Tìm thấy {totalResults.toLocaleString()} kết quả
            </p>
          )}
        </div>

        {/* Results */}
        {loading ? (
          <Loading />
        ) : movies.length > 0 ? (
          <>
            <MovieList movies={movies} />

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex justify-center items-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Trước
                </Button>

                <div className="flex gap-2">
                  {[...Array(Math.min(5, totalPages))].map((_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (page <= 3) {
                      pageNum = i + 1;
                    } else if (page >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = page - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPage(pageNum)}
                        className={`w-10 h-10 rounded-lg font-medium transition ${
                          page === pageNum
                            ? 'bg-primary text-white'
                            : 'bg-gray-800 hover:bg-gray-700'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <Button
                  variant="outline"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Sau
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-2xl font-bold mb-2">Không tìm thấy kết quả</h2>
            <p className="text-gray-400 mb-4">
              Không tìm thấy phim nào với từ khóa "{query}"
            </p>
            <p className="text-gray-500 text-sm">
              Thử tìm kiếm với từ khóa khác hoặc kiểm tra lỗi chính tả
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResultPage;
