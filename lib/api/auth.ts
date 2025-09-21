import { z } from "zod";
import { API_BASE_URL } from "@/lib/config";

// Schemas for API requests and responses (updated for magic links)
const magicLoginStartRequestSchema = z.object({
    email: z.string().email(),
});

const magicSignupStartRequestSchema = z.object({
    first_name: z.string(),
    last_name: z.string(),
    email: z.string().email(),
    // Either role_id or role_key may be provided
    role_id: z.number().optional().nullable(),
    role_key: z.string().optional().nullable(),
});

const magicTokenRequestSchema = z.object({
    token: z.string(),
});

const emailChangeStartRequestSchema = z.object({
    new_email: z.string().email(),
});

const authUserSchema = z.object({
    id: z.string(),
    email: z.string(),
    first_name: z.string().optional().nullable(),
    last_name: z.string().optional().nullable(),
    profile_image_url: z.string().url().optional().nullable(),
    profile_image_key: z.string().optional().nullable(),
    role_id: z.number().optional().nullable(),
    role_key: z.string().optional().nullable(),
    role: z
        .object({
            id: z.string(),
            key: z.string(),
            name: z.string(),
        })
        .optional()
        .nullable(),
    institution: z.string().optional().nullable(),
    department: z.string().optional().nullable(),
    position: z.string().optional().nullable(),
    headline: z.string().optional().nullable(),
    bio: z.string().optional().nullable(),
    primary_collaboration_interest: z.string().optional().nullable(),
    timezone: z.string().optional().nullable(),
    profile_visibility: z.string().optional().nullable(),
    open_to_contact: z.boolean().optional().nullable(),
    orcid_id: z.string().optional().nullable(),
    orcid_publication_count: z.number().optional().nullable(),
    created_at: z.string().optional().nullable(),
    is_verified: z.boolean().optional().nullable(),
    research_areas: z.array(z.unknown()).optional().nullable(),
});

const authSuccessResponseSchema = z.object({
    status: z.literal("ok"),
    data: authUserSchema,
});

const statusOkSchema = z.object({ status: z.literal("ok") });

// Types
export type MagicLoginStartRequest = z.infer<typeof magicLoginStartRequestSchema>;
export type MagicSignupStartRequest = z.infer<typeof magicSignupStartRequestSchema>;
export type MagicTokenRequest = z.infer<typeof magicTokenRequestSchema>;
export type EmailChangeStartRequest = z.infer<typeof emailChangeStartRequestSchema>;
export type AuthUser = z.infer<typeof authUserSchema>;
export type AuthSuccessResponse = z.infer<typeof authSuccessResponseSchema>;

export type UpdateProfilePayload = {
    first_name?: string | null;
    last_name?: string | null;
    role_id?: number | null;
    profile_image?: File | Blob | null;
    institution?: string | null;
    department?: string | null;
    position?: string | null;
    headline?: string | null;
    bio?: string | null;
    primary_collaboration_interest?: string | null;
    timezone?: string | null;
    profile_visibility?: string | null;
    open_to_contact?: boolean | null;
    orcid_id?: string | null;
    orcid_publication_count?: number | null;
};

async function parseJsonSafe<T = unknown>(response: Response): Promise<T | undefined> {
    try {
        return await response.json();
    } catch {
        return undefined;
    }
}

function extractMessage(payload: unknown): string | undefined {
    if (typeof payload === "string") return payload;
    if (payload && typeof payload === "object") {
        const obj = payload as { error?: { message?: string }; message?: string };
        return obj.error?.message ?? obj.message;
    }
    return undefined;
}

function buildError(response: Response, payload?: unknown): Error {
    const msg = extractMessage(payload) || `Request failed (${response.status})`;
    return new Error(msg);
}

// Magic login start (sends email if user exists)
export async function magicLoginStart(payload: MagicLoginStartRequest): Promise<void> {
    magicLoginStartRequestSchema.parse(payload);
    const response = await fetch(`${API_BASE_URL}/auth/magic/login/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
    });
    const result = await parseJsonSafe(response);
    if (!response.ok) {
        throw buildError(response, result);
    }
    // Expect { status: "ok" }
    if (result) statusOkSchema.parse(result);
}

// Magic login confirm (exchanges token for session cookie + user)
export async function magicLoginConfirm(token: string): Promise<AuthSuccessResponse> {
    magicTokenRequestSchema.parse({ token });
    const response = await fetch(`${API_BASE_URL}/auth/magic/login/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ token }),
    });
    const result = await parseJsonSafe(response);
    if (!response.ok || !result) {
        throw buildError(response, result);
    }
    return authSuccessResponseSchema.parse(result);
}

// Magic signup start (validates inputs, sends link)
export async function magicSignupStart(payload: MagicSignupStartRequest): Promise<void> {
    magicSignupStartRequestSchema.parse(payload);
    const response = await fetch(`${API_BASE_URL}/auth/magic/signup/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
    });
    const result = await parseJsonSafe(response);
    if (!response.ok) {
        throw buildError(response, result);
    }
    if (result) statusOkSchema.parse(result);
}

// Magic signup confirm (exchanges token for session cookie + user)
export async function magicSignupConfirm(token: string): Promise<AuthSuccessResponse> {
    magicTokenRequestSchema.parse({ token });
    const response = await fetch(`${API_BASE_URL}/auth/magic/signup/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ token }),
    });
    const result = await parseJsonSafe(response);
    if (!response.ok || !result) {
        throw buildError(response, result);
    }
    return authSuccessResponseSchema.parse(result);
}

// Email change start and confirm
export async function emailChangeStart(payload: EmailChangeStartRequest): Promise<void> {
    emailChangeStartRequestSchema.parse(payload);
    const response = await fetch(`${API_BASE_URL}/auth/magic/email-change/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
    });
    const result = await parseJsonSafe(response);
    if (!response.ok) {
        throw buildError(response, result);
    }
    if (result) statusOkSchema.parse(result);
}

export async function emailChangeConfirm(token: string): Promise<AuthSuccessResponse> {
    magicTokenRequestSchema.parse({ token });
    const response = await fetch(`${API_BASE_URL}/auth/magic/email-change/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ token }),
    });
    const result = await parseJsonSafe(response);
    if (!response.ok || !result) {
        throw buildError(response, result);
    }
    return authSuccessResponseSchema.parse(result);
}

export async function updateMe(payload: UpdateProfilePayload): Promise<AuthSuccessResponse> {
    const formData = new FormData();

    if (payload.first_name !== undefined) {
        formData.append('first_name', payload.first_name ?? '');
    }
    if (payload.last_name !== undefined) {
        formData.append('last_name', payload.last_name ?? '');
    }
    if (payload.role_id !== undefined) {
        formData.append('role_id', payload.role_id === null ? '' : String(payload.role_id));
    }
    if (payload.profile_image !== undefined) {
        const value = payload.profile_image;
        if (value instanceof Blob) {
            formData.append('profile_image', value);
        }
    }
    if (payload.institution !== undefined) {
        formData.append('institution', payload.institution ?? '');
    }
    if (payload.department !== undefined) {
        formData.append('department', payload.department ?? '');
    }
    if (payload.position !== undefined) {
        formData.append('position', payload.position ?? '');
    }
    if (payload.headline !== undefined) {
        formData.append('headline', payload.headline ?? '');
    }
    if (payload.bio !== undefined) {
        formData.append('bio', payload.bio ?? '');
    }
    if (payload.primary_collaboration_interest !== undefined) {
        formData.append(
            'primary_collaboration_interest',
            payload.primary_collaboration_interest ?? '',
        );
    }
    if (payload.timezone !== undefined) {
        formData.append('timezone', payload.timezone ?? '');
    }
    if (payload.profile_visibility !== undefined) {
        formData.append('profile_visibility', payload.profile_visibility ?? '');
    }
    if (payload.open_to_contact !== undefined) {
        if (payload.open_to_contact === null) {
            formData.append('open_to_contact', '');
        } else {
            formData.append('open_to_contact', payload.open_to_contact ? 'true' : 'false');
        }
    }
    if (payload.orcid_id !== undefined) {
        formData.append('orcid_id', payload.orcid_id ?? '');
    }
    if (payload.orcid_publication_count !== undefined) {
        const value = payload.orcid_publication_count;
        formData.append('orcid_publication_count', value === null ? '' : String(value));
    }

    const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: 'PUT',
        credentials: 'include',
        body: formData,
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

export async function me(): Promise<AuthSuccessResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: 'GET',
        credentials: 'include',
    });
    const result = await parseJsonSafe(response);
    if (!response.ok || !result) {
        throw buildError(response, result);
    }
    return authSuccessResponseSchema.parse(result);
}
