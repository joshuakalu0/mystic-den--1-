import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { githubAPI, GitHubUser } from '@/lib/github';

interface AuthContextType {
  user: GitHubUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (accessToken: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    setIsLoading(true);
    try {
      const storedToken = localStorage.getItem('github_access_token');
      if (storedToken) {
        githubAPI.setAccessToken(storedToken);
        const userData = await githubAPI.getCurrentUser();
        setUser(userData);
      }
    } catch (error) {
      console.error('Failed to initialize auth:', error);
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (accessToken: string) => {
    setIsLoading(true);
    try {
      githubAPI.setAccessToken(accessToken);
      const userData = await githubAPI.getCurrentUser();
      
      localStorage.setItem('github_access_token', accessToken);
      setUser(userData);
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('github_access_token');
    setUser(null);
    githubAPI.setAccessToken('');
  };

  const refreshUser = async () => {
    if (!githubAPI.isAuthenticated()) {
      return;
    }

    try {
      const userData = await githubAPI.getCurrentUser();
      setUser(userData);
    } catch (error) {
      console.error('Failed to refresh user:', error);
      logout();
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
