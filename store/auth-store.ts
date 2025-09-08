import { create } from "zustand";
import { login, register, logout, LoginRequest, RegisterRequest, AuthUser } from "@/lib/api/auth";

// Auth store: tracks user state and provides actions
interface AuthState {
    user: AuthUser | null;
    isLoading: boolean;
    isAuthenticated: () => boolean;
    login: (credentials: LoginRequest) => Promise<void>;
    register: (userData: RegisterRequest) => Promise<void>;
    logout: () => Promise<void>;
    setUser: (user: AuthUser | null) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    isLoading: false,

    isAuthenticated: () => get().user !== null,
    setUser: (user) => set({ user }),

    login: async (credentials) => {
        set({ isLoading: true });
        try {
            const response = await login(credentials);
            set({ user: response.data, isLoading: false });
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },

    register: async (userData) => {
        set({ isLoading: true });
        try {
            const response = await register(userData);
            set({ user: response.data, isLoading: false });
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },

    logout: async () => {
        set({ isLoading: true });
        try {
            await logout();
            set({ user: null, isLoading: false });
        } catch (error) {
            set({ user: null, isLoading: false });
            throw error;
        }
    },
}));
