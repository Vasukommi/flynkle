import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import Cookies from 'js-cookie';

// Define the shape of the auth state
interface AuthState {
    accessToken: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    setTokens: (access: string, refresh: string) => void;
    logout: () => void;
}

// Custom storage object that uses js-cookie
const cookieStorage = {
    getItem: (name: string) => {
        const str = Cookies.get(name);
        if (!str) {
            return null;
        }
        return JSON.parse(str);
    },
    setItem: (name: string, value: any) => {
        Cookies.set(name, JSON.stringify(value), { expires: 7 }); // Cookie expires in 7 days
    },
    removeItem: (name: string) => {
        Cookies.remove(name);
    },
};

// Create the Zustand store
export const useAuthStore = create<AuthState>()(
    // Use persist middleware to save the auth state to cookies
    persist(
        (set) => ({
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
            setTokens: (access, refresh) => {
                set({
                    accessToken: access,
                    refreshToken: refresh,
                    isAuthenticated: true,
                });
            },
            logout: () => {
                set({
                    accessToken: null,
                    refreshToken: null,
                    isAuthenticated: false,
                });
            },
        }),
        {
            name: 'flynkle-auth-storage', // Name for the cookie
            storage: createJSONStorage(() => cookieStorage), // Use our custom cookie storage
        }
    )
);
