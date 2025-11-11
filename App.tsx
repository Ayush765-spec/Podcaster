import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import DiscoverPage from './pages/DiscoverPage';
import GeneratePage from './pages/GeneratePage';
import MyPodcastsPage from './pages/MyPodcastsPage';
import AuthPage from './pages/AuthPage';
import SettingsPage from './pages/SettingsPage';
import { Page } from './types';
import { Mic, Compass, Clapperboard, Library, LogIn, Settings } from 'lucide-react';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
};

const MainApp: React.FC = () => {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>(Page.Home);

  const renderPage = () => {
    switch (currentPage) {
      case Page.Home:
        return <HomePage setCurrentPage={setCurrentPage} />;
      case Page.Discover:
        return <DiscoverPage />;
      case Page.Generate:
        if (!user) return <AuthPage onAuthSuccess={() => setCurrentPage(Page.Generate)} />;
        return <GeneratePage />;
      case Page.MyPodcasts:
        if (!user) return <AuthPage onAuthSuccess={() => setCurrentPage(Page.MyPodcasts)} />;
        return <MyPodcastsPage />;
      case Page.Auth:
         return <AuthPage onAuthSuccess={() => setCurrentPage(Page.Home)} />;
      case Page.Settings:
        if (!user) return <AuthPage onAuthSuccess={() => setCurrentPage(Page.Settings)} />;
        return <SettingsPage />;
      default:
        return <HomePage setCurrentPage={setCurrentPage} />;
    }
  };

  const navItems = [
    { page: Page.Home, icon: Mic, label: 'Home' },
    { page: Page.Discover, icon: Compass, label: 'Discover' },
    { page: Page.Generate, icon: Clapperboard, label: 'Generate' },
    { page: Page.MyPodcasts, icon: Library, label: 'My Podcasts' },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <main className="flex-1 p-4 sm:p-6 md:p-8 md:ml-20 lg:ml-64 transition-all duration-300">
        {renderPage()}
      </main>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-gray-700 flex justify-around p-2 z-50">
        {navItems.map(item => (
          <button
            key={item.page}
            onClick={() => setCurrentPage(item.page)}
            className={`flex flex-col items-center justify-center w-1/5 transition-colors duration-200 ${
              currentPage === item.page ? 'text-primary' : 'text-on-surface-secondary hover:text-on-surface'
            }`}
          >
            <item.icon className="w-6 h-6 mb-1" />
            <span className="text-xs font-medium">{item.label}</span>
          </button>
        ))}
        {user ? (
          <button
            onClick={() => setCurrentPage(Page.Settings)}
            className={`flex flex-col items-center justify-center w-1/5 transition-colors duration-200 ${
              currentPage === Page.Settings ? 'text-primary' : 'text-on-surface-secondary hover:text-on-surface'
            }`}
          >
            <Settings className="w-6 h-6 mb-1" />
            <span className="text-xs font-medium">Settings</span>
          </button>
        ) : (
          <button
            onClick={() => setCurrentPage(Page.Auth)}
            className="flex flex-col items-center justify-center w-1/5 text-on-surface-secondary hover:text-on-surface"
          >
            <LogIn className="w-6 h-6 mb-1" />
            <span className="text-xs font-medium">Login</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default App;