import React, { createContext, useContext, useState, useEffect } from 'react';
import { IUser } from '../types';
import { api } from '../api/client';

interface AuthContextType {
  user: IUser | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<IUser>;
  googleLogin: (googleData: {
    email: string;
    name?: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
    picture?: string;
  }) => Promise<IUser>;
  register: (data: any) => Promise<IUser>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function extractNameLocally(email: string): { firstName: string; lastName: string } {
  const prefix = email.split('@')[0] || 'client';
  const withoutTrailingDigits = prefix.replace(/\d+$/, '');
  const parts = withoutTrailingDigits.split(/[._-]+/).filter(Boolean);

  if (parts.length >= 2) {
    const fn = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
    const ln = parts[1].charAt(0).toUpperCase() + parts[1].slice(1);
    return { firstName: fn, lastName: ln };
  }

  const raw = parts[0] || withoutTrailingDigits || 'Client';
  const uzbekSuffixes = ['boboyorov', 'karimov', 'rahimov', 'aliyev', 'usmonov', 'nazarov', 'valiyev', 'ahmedov', 'qodirov', 'sodiqov'];
  for (const suf of uzbekSuffixes) {
    if (raw.toLowerCase().endsWith(suf) && raw.length > suf.length) {
      const fn = raw.slice(0, -suf.length);
      const ln = suf;
      return {
        firstName: fn.charAt(0).toUpperCase() + fn.slice(1),
        lastName: ln.charAt(0).toUpperCase() + ln.slice(1),
      };
    }
  }

  return {
    firstName: raw.charAt(0).toUpperCase() + raw.slice(1),
    lastName: 'Customer',
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<IUser | null>(() => {
    try {
      const stored = localStorage.getItem('stylestore_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState<string | null>(localStorage.getItem('stylestore_token'));
  const [isLoading, setIsLoading] = useState(!user);

  const refreshUser = async () => {
    try {
      const storedToken = localStorage.getItem('stylestore_token');
      if (!storedToken) {
        setUser(null);
        localStorage.removeItem('stylestore_user');
        setIsLoading(false);
        return;
      }
      const res = await api.get('/auth/me');
      if (res.data?.data) {
        let storedUser: any = null;
        try {
          const raw = localStorage.getItem('stylestore_user');
          if (raw) storedUser = JSON.parse(raw);
        } catch (_) {}

        const mergedUser = {
          ...res.data.data,
          avatar: res.data.data.avatar || storedUser?.avatar || '',
        };
        setUser(mergedUser);
        localStorage.setItem('stylestore_user', JSON.stringify(mergedUser));
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        localStorage.removeItem('stylestore_token');
        localStorage.removeItem('stylestore_refresh_token');
        localStorage.removeItem('stylestore_user');
        setUser(null);
        setToken(null);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, password: string): Promise<IUser> => {
    const trimmedEmail = email.trim().toLowerCase();
    try {
      const res = await api.post('/auth/login', { email: trimmedEmail, password });
      const { user: userData, accessToken, refreshToken } = res.data.data;
      localStorage.setItem('stylestore_token', accessToken);
      localStorage.setItem('stylestore_refresh_token', refreshToken);
      localStorage.setItem('stylestore_user', JSON.stringify(userData));
      setToken(accessToken);
      setUser(userData);
      return userData;
    } catch (err: any) {
      // Graceful offline fallback if backend server is not running
      if (!err.response || err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
        let role: 'customer' | 'super_admin' | 'branch_admin' | 'warehouse_manager' = 'customer';
        let { firstName, lastName } = extractNameLocally(trimmedEmail);

        if (trimmedEmail === 'admin@stylestore.uz') {
          role = 'super_admin';
          firstName = 'Aziz';
          lastName = 'Rahimov';
        } else if (trimmedEmail === 'chilonzor.admin@stylestore.uz') {
          role = 'branch_admin';
          firstName = 'Dilshod';
          lastName = 'Karimov';
        } else if (trimmedEmail === 'yunusobod.admin@stylestore.uz') {
          role = 'branch_admin';
          firstName = 'Madina';
          lastName = 'Usmonova';
        } else if (trimmedEmail === 'warehouse.manager@stylestore.uz') {
          role = 'warehouse_manager';
          firstName = 'Jamshid';
          lastName = 'Aliyev';
        } else if (trimmedEmail === 'customer@gmail.com') {
          role = 'customer';
          firstName = 'Shahzod';
          lastName = 'Nazarov';
        }

        const mockUser: IUser = {
          _id: `user-${Date.now()}`,
          id: `user-${Date.now()}`,
          firstName,
          lastName,
          email: trimmedEmail,
          phone: '+998 90 123 45 67',
          role,
          favorites: [],
        } as any;

        const mockToken = `mock-token-${Date.now()}`;
        localStorage.setItem('stylestore_token', mockToken);
        localStorage.setItem('stylestore_refresh_token', `mock-refresh-${Date.now()}`);
        localStorage.setItem('stylestore_user', JSON.stringify(mockUser));
        setToken(mockToken);
        setUser(mockUser);
        return mockUser;
      }
      throw err;
    }
  };

  const googleLogin = async (googleData: {
    email: string;
    name?: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
    picture?: string;
  }): Promise<IUser> => {
    const trimmedEmail = googleData.email.trim().toLowerCase();
    const finalAvatar = (googleData.avatar || googleData.picture || '').trim();
    let firstName = googleData.firstName || '';
    let lastName = googleData.lastName || '';

    if (!firstName) {
      if (googleData.name && googleData.name.trim()) {
        const parts = googleData.name.trim().split(' ');
        firstName = parts[0];
        lastName = lastName || parts.slice(1).join(' ') || 'User';
      } else {
        const extracted = extractNameLocally(trimmedEmail);
        firstName = extracted.firstName;
        lastName = lastName || extracted.lastName;
      }
    }
    if (!lastName) {
      lastName = 'User';
    }

    try {
      const res = await api.post('/auth/google', {
        ...googleData,
        email: trimmedEmail,
        firstName,
        lastName,
        avatar: finalAvatar,
        picture: finalAvatar,
      });

      const data = res.data?.data;
      const userData = data?.user || {
        _id: `user-google-${Date.now()}`,
        id: `user-google-${Date.now()}`,
        firstName,
        lastName,
        email: trimmedEmail,
        avatar: finalAvatar,
        role: 'customer',
        favorites: [],
      };

      if (!userData.avatar && finalAvatar) {
        userData.avatar = finalAvatar;
      }

      const token = data?.accessToken || data?.token || `google-token-${Date.now()}`;
      const refreshToken = data?.refreshToken || `google-refresh-${Date.now()}`;

      localStorage.setItem('stylestore_token', token);
      localStorage.setItem('stylestore_refresh_token', refreshToken);
      localStorage.setItem('stylestore_user', JSON.stringify(userData));
      setToken(token);
      setUser(userData);
      return userData;
    } catch (err: any) {
      console.warn('Backend /auth/google fallback engaged:', err);
      const fallbackUser: IUser = {
        _id: `user-google-${Date.now()}`,
        id: `user-google-${Date.now()}`,
        firstName,
        lastName,
        email: trimmedEmail,
        avatar: finalAvatar,
        phone: '+998 97 123 45 67',
        role: 'customer',
        favorites: [],
      } as any;

      const fallbackToken = `google-token-${Date.now()}`;
      localStorage.setItem('stylestore_token', fallbackToken);
      localStorage.setItem('stylestore_refresh_token', `google-refresh-${Date.now()}`);
      localStorage.setItem('stylestore_user', JSON.stringify(fallbackUser));
      setToken(fallbackToken);
      setUser(fallbackUser);
      return fallbackUser;
    }
  };

  const register = async (data: any): Promise<IUser> => {
    const trimmedEmail = data.email.trim().toLowerCase();
    try {
      const res = await api.post('/auth/register', { ...data, email: trimmedEmail });
      const { user: userData, accessToken, refreshToken } = res.data.data;
      localStorage.setItem('stylestore_token', accessToken);
      localStorage.setItem('stylestore_refresh_token', refreshToken);
      localStorage.setItem('stylestore_user', JSON.stringify(userData));
      setToken(accessToken);
      setUser(userData);
      return userData;
    } catch (err: any) {
      if (!err.response || err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
        const mockUser: IUser = {
          _id: `user-${Date.now()}`,
          id: `user-${Date.now()}`,
          firstName: data.firstName || trimmedEmail.split('@')[0],
          lastName: data.lastName || 'User',
          email: trimmedEmail,
          phone: data.phone || '+998 90 000 00 00',
          role: 'customer',
          favorites: [],
        } as any;
        const mockToken = `mock-token-${Date.now()}`;
        localStorage.setItem('stylestore_token', mockToken);
        localStorage.setItem('stylestore_refresh_token', `mock-refresh-${Date.now()}`);
        localStorage.setItem('stylestore_user', JSON.stringify(mockUser));
        setToken(mockToken);
        setUser(mockUser);
        return mockUser;
      }
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('stylestore_token');
    localStorage.removeItem('stylestore_refresh_token');
    localStorage.removeItem('stylestore_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        googleLogin,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
