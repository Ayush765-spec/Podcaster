import React from 'react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import { User, LogOut, Hash } from 'lucide-react';

const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();

  if (!user) {
    return (
      <div className="text-center">
        <p>You must be logged in to view settings.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pb-20">
      <h1 className="text-3xl font-bold mb-6 text-on-surface">Settings</h1>
      <div className="bg-surface p-8 rounded-xl shadow-lg space-y-6">
        <h2 className="text-2xl font-bold text-primary">User Profile</h2>
        <div className="space-y-4">
          <div className="flex items-center">
            <User className="w-6 h-6 mr-4 text-on-surface-secondary" />
            <div>
              <p className="text-sm text-on-surface-secondary">Username</p>
              <p className="text-lg font-semibold text-on-surface">{user.username}</p>
            </div>
          </div>
          <div className="flex items-center">
            <Hash className="w-6 h-6 mr-4 text-on-surface-secondary" />
            <div>
              <p className="text-sm text-on-surface-secondary">User ID</p>
              <p className="text-lg font-mono text-on-surface">{user.id}</p>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-700 pt-6">
          <Button onClick={logout} className="w-full sm:w-auto">
            <LogOut className="w-5 h-5 mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;