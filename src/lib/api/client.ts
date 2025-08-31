// src/lib/api/client.ts

import { paths } from '@/types/api'; // Our newly generated types!
import { useAuthStore } from '@/store/auth.store'; // We'll create this in the next step

type ApiResponse<T> = {
    data: T | null;
    error: string | null;
};

// IMPORTANT: Create a .env.local file in your project root and add your API URL
// NEXT_PUBLIC_API_URL=http://your-backend-api-url.com
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

async function apiFetch<T>(
    path: keyof paths,
    options: RequestInit = {},
    method: 'get' | 'post' | 'put' | 'delete' = 'get'
): Promise<ApiResponse<T>> {
    // We'll connect this properly in the next step, for now it's ready
    const accessToken = useAuthStore.getState().accessToken;

    const headers = new Headers({
        'Content-Type': 'application/json',
        ...options.headers,
    });

    if (accessToken) {
        headers.append('Authorization', `Bearer ${accessToken}`);
    }

    try {
        const response = await fetch(`${API_BASE_URL}${path}`, {
            ...options,
            method: method.toUpperCase(),
            headers,
        });

        if (!response.ok) {
            const errorData = await response.json();
            return { data: null, error: errorData.detail || 'An API error occurred' };
        }

        if (response.status === 204 || response.headers.get('content-length') === '0') {
            return { data: null, error: null };
        }

        const data: T = await response.json();
        return { data, error: null };

    } catch (error) {
        console.error('API Fetch Error:', error);
        return { data: null, error: 'A network error occurred.' };
    }
}

export const apiClient = {
    get: <T>(path: keyof paths, options?: RequestInit) => apiFetch<T>(path, options, 'get'),
    post: <T>(path: keyof paths, body: unknown, options?: RequestInit) =>
        apiFetch<T>(path, { ...options, body: JSON.stringify(body) }, 'post'),
};