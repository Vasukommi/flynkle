import { create } from 'zustand';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isNewUser: boolean;
  setAuth: (data: { accessToken: string; refreshToken: string; isNewUser: boolean }) => void;
  clear: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isNewUser: false,
  setAuth: ({ accessToken, refreshToken, isNewUser }) => {
    document.cookie = `access_token=${accessToken}; path=/; secure`;
    document.cookie = `refresh_token=${refreshToken}; path=/; secure`;
    set({ accessToken, refreshToken, isAuthenticated: true, isNewUser });
  },
  clear: () => {
    document.cookie = 'access_token=; Max-Age=0; path=/; secure';
    document.cookie = 'refresh_token=; Max-Age=0; path=/; secure';
    set({ accessToken: null, refreshToken: null, isAuthenticated: false, isNewUser: false });
  },
}));

