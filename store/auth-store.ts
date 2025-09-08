import { create } from "zustand";
import { login, register, logout, LoginRequest, RegisterRequest, AuthUser } from "@/lib/api/auth";

// Define the state and actions for the store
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

    // Derived state to check if user is authenticated
    isAuthenticated: () => get().user !== null,

    // Set user utility function
    setUser: (user) => set({ user }),

    // Login action
    login: async (credentials) => {
        set({ isLoading: true });
        try {
            const response = await login(credentials);
            set({ user: response.data, isLoading: false });
        } catch (error) {
            set({ isLoading: false });
            // Re-throw the error to be caught in the component
            throw error;
        }
    },

    // Register action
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

    // Logout action
    logout: async () => {
        set({ isLoading: true });
        try {
            await logout();
            set({ user: null, isLoading: false });
        } catch (error) {
            // Even if API fails, log the user out on the client
            set({ user: null, isLoading: false });
            throw error;
        }
    },
}));
