import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { User, UserRole, AuthState } from '@/types/auth';
import { authAPI } from '@/lib/api';

interface AuthContextType extends AuthState {
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => void;
  register: (email: string, password: string, name: string, role: UserRole) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Check for existing token on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Verify token and get user profile
      authAPI.getProfile()
        .then((data) => {
          setState({
            user: data.user,
            isAuthenticated: true,
            isLoading: false,
          });
        })
        .catch(() => {
          localStorage.removeItem('token');
          setState({
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
        });
    } else {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  const login = useCallback(async (email: string, password: string, role: UserRole) => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    try {
      const data = await authAPI.login(email, password, role);
      
      // Store token
      localStorage.setItem('token', data.token);
      
      setState({
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      setState(prev => ({ ...prev, isLoading: false }));
      const errorMessage = error?.response?.data?.message || error?.message || 'Login failed';
      console.error('Login error details:', {
        message: errorMessage,
        response: error?.response?.data,
        status: error?.response?.status,
        networkError: !error?.response
      });
      throw new Error(errorMessage);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  }, []);

  const register = useCallback(async (email: string, password: string, name: string, role: UserRole) => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    try {
      const data = await authAPI.register(email, password, name, role);
      
      // Store token
      localStorage.setItem('token', data.token);
      
      setState({
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      setState(prev => ({ ...prev, isLoading: false }));
      const errorMessage = error?.response?.data?.message || error?.message || 'Registration failed';
      console.error('Registration error details:', {
        message: errorMessage,
        response: error?.response?.data,
        status: error?.response?.status,
        networkError: !error?.response
      });
      throw new Error(errorMessage);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const data = await authAPI.getProfile();
      setState(prev => ({
        ...prev,
        user: data.user,
      }));
    } catch (error) {
      console.error('Failed to refresh user profile:', error);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, register, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
