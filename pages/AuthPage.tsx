
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import { User, Key } from 'lucide-react';

interface AuthPageProps {
  onAuthSuccess: () => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onAuthSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      login(username);
      onAuthSuccess();
    }
  };

  return (
    <div className="flex items-center justify-center h-full">
      <div className="w-full max-w-md bg-surface p-8 rounded-xl shadow-lg">
        <h2 className="text-3xl font-bold text-center mb-2 text-on-surface">Welcome Back</h2>
        <p className="text-center text-on-surface-secondary mb-8">Login to continue to Podcaster AI</p>
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-on-surface-secondary mb-2">
              Username
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                required
                className="w-full pl-10 pr-4 py-3 bg-background border border-gray-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition"
              />
            </div>
          </div>
          <div>
            <label htmlFor="password"className="block text-sm font-medium text-on-surface-secondary mb-2">
              Password (mock)
            </label>
            <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter any password"
                    required
                    className="w-full pl-10 pr-4 py-3 bg-background border border-gray-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition"
                />
            </div>
          </div>
          <Button type="submit" className="w-full text-lg">
            Login / Sign Up
          </Button>
        </form>
        <p className="text-xs text-center text-on-surface-secondary mt-6">
            This is a mock authentication. Enter any username and password to proceed.
        </p>
      </div>
    </div>
  );
};

export default AuthPage;
