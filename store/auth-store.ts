import { create } from "zustand";
import { login, register, logout, me, LoginRequest, RegisterRequest, AuthUser } from "@/lib/api/auth";

// Auth store: tracks user state and provides actions
interface AuthState {
    user: AuthUser | null;
    isLoading: boolean;
    isAuthenticated: () => boolean;
    login: (credentials: LoginRequest) => Promise<void>;
    register: (userData: RegisterRequest) => Promise<void>;
    logout: () => Promise<void>;
    setUser: (user: AuthUser | null) => void;
    fetchMe: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    isLoading: false,

    isAuthenticated: () => get().user !== null,
    setUser: (user) => set({ user }),
    fetchMe: async () => {
        set({ isLoading: true });
        try {
            const response = await me();
            set({ user: response.data, isLoading: false });
        } catch (error) {
            // On 401 or other errors, consider user unauthenticated
            set({ user: null, isLoading: false });
        }
    },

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
