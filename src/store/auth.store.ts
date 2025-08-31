// src/store/auth.store.ts

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { authService } from '../lib/api/auth';
import type { paths } from '@/types/api';

// Get the SessionInfo type from our generated types file
type SessionInfo = paths['/auth/session']['get']['responses']['200']['content']['application/json'];

type AuthState = {
    user: SessionInfo | null;
    accessToken: string | null;
    refreshToken: string | null;
    status: 'idle' | 'loading' | 'authenticated' | 'unauthenticated';
    error: string | null;
};

type AuthActions = {
    requestMagicLink: (email: string) => Promise<boolean>;
    consumeMagicLink: (token: string) => Promise<boolean>;
    logout: () => Promise<void>;
    checkSession: () => Promise<void>;
};

export const useAuthStore = create<AuthState & AuthActions>()(
    persist(
        (set, get) => ({
            user: null,
            accessToken: null,
            refreshToken: null,
            status: 'idle', // 'idle' means we haven't checked the session yet
            error: null,

            requestMagicLink: async (email) => {
                set({ status: 'loading', error: null });
                const { error } = await authService.requestMagicLink({ email });
                if (error) {
                    set({ status: 'unauthenticated', error });
                    return false;
                }
                set({ status: 'unauthenticated' });
                return true;
            },

            consumeMagicLink: async (token) => {
                set({ status: 'loading', error: null });
                const { data, error } = await authService.consumeMagicLink({ token });
                if (error || !data) {
                    set({ status: 'unauthenticated', error: error || 'Login failed.' });
                    return false;
                }

                // IMPORTANT: Your API might return tokens with different names.
                // Adjust 'data.access_token' and 'data.refresh_token' if needed.
                set({ accessToken: data.access_token, refreshToken: data.refresh_token });

                // After getting tokens, immediately fetch the user's session data
                await get().checkSession();
                return get().status === 'authenticated';
            },

            checkSession: async () => {
                if (!get().accessToken) {
                    set({ status: 'unauthenticated', user: null });
                    return;
                }

                set({ status: 'loading' });
                const { data, error } = await authService.getCurrentSession();
                if (error) {
                    set({ status: 'unauthenticated', user: null, accessToken: null, refreshToken: null });
                } else {
                    set({ status: 'authenticated', user: data });
                }
            },

            logout: async () => {
                const currentRefreshToken = get().refreshToken;
                if (currentRefreshToken) {
                    await authService.logout({ refresh_token: currentRefreshToken });
                }
                // Clear all session state
                set({ user: null, accessToken: null, refreshToken: null, status: 'unauthenticated' });
            },
        }),
        {
            name: 'auth-storage', // The key for the data in localStorage
            storage: createJSONStorage(() => localStorage),
            // Only persist the tokens. User data is sensitive and should be fetched on app load.
            partialize: (state) => ({
                accessToken: state.accessToken,
                refreshToken: state.refreshToken,
            }),
        }
    )
);