import { create } from "zustand";
import {
    magicLoginStart,
    magicLoginConfirm,
    magicSignupStart,
    magicSignupConfirm,
    logout,
    me,
    updateMe,
    MagicLoginStartRequest,
    MagicSignupStartRequest,
    AuthUser,
    AuthSuccessResponse,
    UpdateProfilePayload,
} from "@/lib/api/auth";

// Auth store: tracks user state and provides actions
interface AuthState {
    user: AuthUser | null;
    isLoading: boolean;
    isAuthenticated: () => boolean;
    magicLoginStart: (payload: MagicLoginStartRequest) => Promise<void>;
    magicLoginConfirm: (token: string) => Promise<AuthSuccessResponse>;
    magicSignupStart: (payload: MagicSignupStartRequest) => Promise<void>;
    magicSignupConfirm: (token: string) => Promise<AuthSuccessResponse>;
    logout: () => Promise<void>;
    setUser: (user: AuthUser | null) => void;
    fetchMe: () => Promise<void>;
    updateProfile: (payload: UpdateProfilePayload) => Promise<AuthSuccessResponse>;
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

    magicLoginStart: async (payload) => {
        set({ isLoading: true });
        try {
            await magicLoginStart(payload);
            set({ isLoading: false });
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },

    magicLoginConfirm: async (token: string) => {
        set({ isLoading: true });
        try {
            const response = await magicLoginConfirm(token);
            set({ user: response.data, isLoading: false });
            return response;
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },

    magicSignupStart: async (payload) => {
        set({ isLoading: true });
        try {
            await magicSignupStart(payload);
            set({ isLoading: false });
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },

    magicSignupConfirm: async (token: string) => {
        set({ isLoading: true });
        try {
            const response = await magicSignupConfirm(token);
            set({ user: response.data, isLoading: false });
            return response;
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

    updateProfile: async (payload) => {
        set({ isLoading: true });
        try {
            const response = await updateMe(payload);
            set({ user: response.data, isLoading: false });
            return response;
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },
}));
