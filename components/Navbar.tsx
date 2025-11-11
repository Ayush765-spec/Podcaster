import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Page } from '../types';
import { Mic, Compass, Clapperboard, Library, LogIn, LogOut, User as UserIcon, Settings } from 'lucide-react';

interface NavbarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
}

const NavItem: React.FC<{
  page: Page;
  label: string;
  icon: React.ElementType;
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
}> = ({ page, label, icon: Icon, currentPage, setCurrentPage }) => (
  <button
    onClick={() => setCurrentPage(page)}
    className={`flex items-center w-full px-4 py-3 transition-colors duration-200 rounded-lg ${
      currentPage === page
        ? 'bg-primary text-black shadow-lg'
        : 'text-on-surface-secondary hover:bg-surface hover:text-on-surface'
    }`}
  >
    <Icon className="w-6 h-6" />
    <span className="ml-4 text-lg font-medium hidden lg:inline">{label}</span>
  </button>
);

const Navbar: React.FC<NavbarProps> = ({ currentPage, setCurrentPage }) => {
  const { user, logout } = useAuth();

  const navItems = [
    { page: Page.Home, icon: Mic, label: 'Home' },
    { page: Page.Discover, icon: Compass, label: 'Discover' },
    { page: Page.Generate, icon: Clapperboard, label: 'Generate' },
    { page: Page.MyPodcasts, icon: Library, label: 'My Podcasts' },
  ];

  return (
    <nav className="hidden md:flex flex-col justify-between w-20 lg:w-64 bg-surface p-4 border-r border-gray-700 fixed h-full transition-all duration-300">
      <div>
        <div className="flex items-center justify-center lg:justify-start mb-10">
          <Mic className="w-10 h-10 text-primary" />
          <h1 className="ml-3 text-2xl font-bold hidden lg:inline text-on-surface">Podcaster AI</h1>
        </div>
        <ul className="space-y-3">
          {navItems.map((item) => (
            <li key={item.page}>
              <NavItem {...item} currentPage={currentPage} setCurrentPage={setCurrentPage} />
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t border-gray-700 pt-4">
        {user ? (
          <div className="flex flex-col space-y-3">
            <div className="flex items-center px-4 py-3 text-on-surface-secondary">
               <UserIcon className="w-6 h-6" />
               <span className="ml-4 text-lg font-medium hidden lg:inline truncate">{user.username}</span>
            </div>
            <NavItem page={Page.Settings} label="Settings" icon={Settings} currentPage={currentPage} setCurrentPage={setCurrentPage} />
            <button
              onClick={logout}
              className="flex items-center w-full px-4 py-3 transition-colors duration-200 rounded-lg text-on-surface-secondary hover:bg-surface hover:text-on-surface"
            >
              <LogOut className="w-6 h-6" />
              <span className="ml-4 text-lg font-medium hidden lg:inline">Logout</span>
            </button>
          </div>
        ) : (
          <NavItem page={Page.Auth} label="Login" icon={LogIn} currentPage={currentPage} setCurrentPage={setCurrentPage} />
        )}
      </div>
    </nav>
  );
};

export default Navbar;