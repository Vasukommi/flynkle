import { z } from "zod";

// Zod schemas for API requests and responses
const loginRequestSchema = z.object({
    email: z.string().email(),
    password: z.string(),
});

const registerRequestSchema = z.object({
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

// Define types from schemas
export type LoginRequest = z.infer<typeof loginRequestSchema>;
export type RegisterRequest = z.infer<typeof registerRequestSchema>;
export type AuthUser = z.infer<typeof authUserSchema>;
export type AuthSuccessResponse = z.infer<typeof authSuccessResponseSchema>;

// Your backend URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

/**
 * Handles the user login API call.
 */
export async function login(credentials: LoginRequest): Promise<AuthSuccessResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Ensure cross-origin cookies are included and Set-Cookie is honored
        credentials: 'include',
        body: JSON.stringify(credentials),
    });
    const result = await response.json();
    if (!response.ok) {
        throw new Error(result.error?.message || "An unexpected error occurred.");
    }
    return authSuccessResponseSchema.parse(result);
}

/**
 * Handles the user registration API call.
 */
export async function register(userData: RegisterRequest): Promise<AuthSuccessResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(userData),
    });
    const result = await response.json();
    if (!response.ok) {
        throw new Error(result.error?.message || "An unexpected error occurred.");
    }
    return authSuccessResponseSchema.parse(result);
}

/**
 * Handles the user logout API call.
 */
export async function logout(): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
    });
    if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error?.message || "An unexpected error occurred.");
    }
}
