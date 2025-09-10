import { z } from "zod";
import { API_BASE_URL } from "@/lib/config";

// Schemas for API requests and responses
const loginRequestSchema = z.object({
    email: z.string().email(),
    password: z.string(),
});

const registerRequestSchema = z.object({
    role: z.string(),
    first_name: z.string(),
    last_name: z.string(),
    email: z.string().email(),
    password: z.string(),
});

const authUserSchema = z.object({
    id: z.string(),
    email: z.string(),
});

const authSuccessResponseSchema = z.object({
    status: z.literal("ok"),
    data: authUserSchema,
});

// Types
export type LoginRequest = z.infer<typeof loginRequestSchema>;
export type RegisterRequest = z.infer<typeof registerRequestSchema>;
export type AuthUser = z.infer<typeof authUserSchema>;
export type AuthSuccessResponse = z.infer<typeof authSuccessResponseSchema>;

async function parseJsonSafe<T = any>(response: Response): Promise<T | undefined> {
    try {
        return await response.json();
    } catch {
        return undefined;
    }
}

function buildError(response: Response, payload?: any): Error {
    const msg = payload?.error?.message || payload?.message || `Request failed (${response.status})`;
    return new Error(msg);
}

export async function login(credentials: LoginRequest): Promise<AuthSuccessResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(credentials),
    });
    const result = await parseJsonSafe(response);
    if (!response.ok || !result) {
        throw buildError(response, result);
    }
    return authSuccessResponseSchema.parse(result);
}

export async function register(userData: RegisterRequest): Promise<AuthSuccessResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(userData),
    });
    const result = await parseJsonSafe(response);
    if (!response.ok || !result) {
        throw buildError(response, result);
    }
    return authSuccessResponseSchema.parse(result);
}

export async function logout(): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
    });
    if (!response.ok) {
        const result = await parseJsonSafe(response);
        throw buildError(response, result);
    }
}
