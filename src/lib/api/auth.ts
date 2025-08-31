// src/lib/api/auth.ts

import { apiClient } from './client';
import type { paths } from '@/types/api';

// Here we see the generated types in action!
type MagicLinkRequest = paths['/auth/magic-link']['post']['requestBody']['content']['application/json'];
type MagicLinkConsumeRequest = paths['/auth/magic-link/consume']['post']['requestBody']['content']['application/json'];
type LogoutRequest = paths['/auth/logout']['post']['requestBody']['content']['application/json'];
type SessionInfo = paths['/auth/session']['get']['responses']['200']['content']['application/json'];

export const authService = {
    requestMagicLink: (body: MagicLinkRequest) => {
        return apiClient.post('/auth/magic-link', body);
    },

    consumeMagicLink: (body: MagicLinkConsumeRequest) => {
        return apiClient.post<any>('/auth/magic-link/consume', body);
    },

    getCurrentSession: () => {
        return apiClient.get<SessionInfo>('/auth/session');
    },

    logout: (body: LogoutRequest) => {
        return apiClient.post('/auth/logout', body);
    },

    refreshToken: (refreshToken: string) => {
        return apiClient.post<any>('/auth/token/refresh', { refresh_token: refreshToken });
    }
};