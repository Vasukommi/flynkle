import { useAuthStore } from '@/stores/auth-store';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Helper function to build the headers object in a type-safe way
const buildHeaders = () => {
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };
    const { accessToken } = useAuthStore.getState();
    if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
    }
    return headers;
};

export const apiClient = {
    post: async <T>(endpoint: string, data: unknown): Promise<T> => {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: buildHeaders(), // Use the type-safe helper
                body: JSON.stringify(data),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'An error occurred');
            }
            return response.json() as Promise<T>;
        } catch (error: unknown) {
            console.error(`API POST call to ${endpoint} failed:`, error);
            throw error;
        }
    },

    patch: async <T>(endpoint: string, data: unknown): Promise<T | null> => {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'PATCH',
                headers: buildHeaders(), // Use the type-safe helper
                body: JSON.stringify(data),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'An error occurred');
            }
            if (response.status === 204) return null;
            return response.json() as Promise<T>;
        } catch (error: unknown) {
            console.error(`API PATCH call to ${endpoint} failed:`, error);
            throw error;
        }
    },

    get: async <T>(endpoint: string): Promise<T> => {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'GET',
                headers: buildHeaders(), // Use the type-safe helper
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'An error occurred');
            }
            return response.json() as Promise<T>;
        } catch (error: unknown) {
            console.error(`API GET call to ${endpoint} failed:`, error);
            throw error;
        }
    },
};
