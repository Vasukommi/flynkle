import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import Cookies from 'js-cookie';

// Define the shape of the user profile
interface UserProfile {
  id: string | null;
  email: string | null;
  fullName: string | null;
}

// Define the shape of the auth state
interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  user: UserProfile; // Add user profile to the store
  setTokens: (access: string, refresh: string) => void;
  setUser: (user: UserProfile) => void; // Add a function to set the user
  logout: () => void;
}

// Custom storage object that uses js-cookie (Your working version)
const cookieStorage = {
    getItem: (name: string) => {
        return Cookies.get(name) ?? null;
    },
    setItem: (name: string, value: string) => {
        Cookies.set(name, value, { expires: 7 });
    },
    removeItem: (name: string) => {
        Cookies.remove(name);
    },
};

// Create the Zustand store
export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
            user: { id: null, email: null, fullName: null }, // Initialize user
            setTokens: (access, refresh) => {
                set({
                    accessToken: access,
                    refreshToken: refresh,
                    isAuthenticated: true,
                });
            },
            setUser: (user) => {
                set((state) => ({ ...state, user }));
            },
            logout: () => {
                set({
                    accessToken: null,
                    refreshToken: null,
                    isAuthenticated: false,
                    user: { id: null, email: null, fullName: null },
                });
            },
        }),
        {
            name: 'flynkle-auth-storage',
            storage: createJSONStorage(() => cookieStorage),
        }
    )
);
