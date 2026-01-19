import { useState } from 'react';
import { Film } from 'lucide-react';
import AdminLayout from '../components/AdminLayout/AdminLayout';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import AllMoviesTab from './movie/AllMoviesTab';
import SingleMoviesTab from './movie/SingleMoviesTab';
import SeriesMoviesTab from './movie/SeriesMoviesTab';
import GenresTab from './movie/GenresTab';

const MovieManagementPage = () => {
  useDocumentTitle('Admin - Quản lý phim');
  const [activeTab, setActiveTab] = useState('all');

  const tabs = [
    { id: 'all', label: 'Tất cả phim', icon: Film },
    { id: 'single', label: 'Phim lẻ' },
    { id: 'series', label: 'Phim bộ' },
    { id: 'genres', label: 'Thể loại' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'all':
        return <AllMoviesTab />;
      case 'single':
        return <SingleMoviesTab />;
      case 'series':
        return <SeriesMoviesTab />;
      case 'genres':
        return <GenresTab />;
      default:
        return <AllMoviesTab />;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Quản lý phim</h1>
          <p className="text-gray-netflix-light">Quản lý phim, phim bộ, thể loại và nội dung liên quan</p>
        </div>

        {/* Tabs Navigation */}
        <div className="border-b border-gray-netflix">
          <div className="flex gap-8 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap border-b-2 -mb-px ${
                  activeTab === tab.id
                    ? 'border-primary text-white'
                    : 'border-transparent text-gray-netflix-light hover:text-white'
                }`}
              >
                {tab.icon && <tab.icon className="w-4 h-4 inline mr-2" />}
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="animate-fadeIn">
          {renderTabContent()}
        </div>
      </div>
    </AdminLayout>
  );
};

export default MovieManagementPage;