import { z } from "zod";
import { API_BASE_URL } from "@/lib/config";

const mediaUploadKindSchema = z.enum(["image", "video", "file"]);

const mediaUploadCreateRequestSchema = z.object({
  filename: z.string().min(1).max(255),
  kind: mediaUploadKindSchema,
  mime: z.string().min(3).max(255),
  size: z.number().positive(),
  checksum: z.string().max(128).optional().nullable(),
});

const mediaUploadCreateResponseSchema = z.object({
  upload_id: z.string(),
  upload_url: z.string(),
  expires_at: z.string(),
  headers: z.record(z.string(), z.string()),
  max_chunk_size: z.number(),
  protocol: z.string(),
  storage_key: z.string().nullable().optional(),
  storage_bucket: z.string().nullable().optional(),
  preview_url: z.string().nullable().optional(),
  allowed_methods: z.array(z.string()),
});

const mediaUploadCompletePartSchema = z.object({
  part_number: z.number().int(),
  etag: z.string(),
});

const mediaUploadCompleteRequestSchema = z.object({
  etag: z.string().nullable().optional(),
  parts: z.array(mediaUploadCompletePartSchema).nullable().optional(),
  checksum: z.string().nullable().optional(),
});

const mediaUploadStatusSchema = z.object({
  id: z.string(),
  status: z.enum(["pending", "uploaded", "ready", "failed"]),
  kind: z.string(),
  mime: z.string(),
  size_bytes: z.number().nullable().optional(),
  storage_key: z.string().nullable().optional(),
  storage_url: z.string().nullable().optional(),
  storage_bucket: z.string().nullable().optional(),
  preview_url: z.string().nullable().optional(),
  checksum: z.string().nullable().optional(),
  etag: z.string().nullable().optional(),
  failure_reason: z.string().nullable().optional(),
  processing_job_id: z.string().nullable().optional(),
  allowed_methods: z.array(z.string()).nullable().optional(),
  max_chunk_size: z.number().nullable().optional(),
  upload_url: z.string().nullable().optional(),
  protocol: z.string().nullable().optional(),
  upload_expires_at: z.string().nullable().optional(),
  metadata: z.record(z.string(), z.any()).nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
  uploaded_at: z.string().nullable().optional(),
  ready_at: z.string().nullable().optional(),
});

const mediaUploadStatusResponseSchema = z.object({
  upload: mediaUploadStatusSchema,
});

const mediaUploadFinalizeResponseSchema = z.object({
  upload_id: z.string(),
  status: z.enum(["pending", "uploaded", "ready", "failed"]),
  attachment: z
    .object({
      url: z.string().nullable().optional(),
      thumbnail_url: z.string().nullable().optional(),
      duration_ms: z.number().nullable().optional(),
    })
    .nullable()
    .optional(),
  processing_job_id: z.string().nullable().optional(),
});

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

async function parseJsonSafe<T = unknown>(response: Response): Promise<T | undefined> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

export type MediaUploadKind = z.infer<typeof mediaUploadKindSchema>;
export type MediaUploadCreateRequest = z.infer<typeof mediaUploadCreateRequestSchema>;
export type MediaUploadCreateResponse = z.infer<typeof mediaUploadCreateResponseSchema>;
export type MediaUploadCompletePart = z.infer<typeof mediaUploadCompletePartSchema>;
export type MediaUploadCompleteRequest = z.infer<typeof mediaUploadCompleteRequestSchema>;
export type MediaUploadStatus = z.infer<typeof mediaUploadStatusSchema>;
export type MediaUploadStatusResponse = z.infer<typeof mediaUploadStatusResponseSchema>;
export type MediaUploadFinalizeResponse = z.infer<typeof mediaUploadFinalizeResponseSchema>;

export async function createMediaUpload(
  payload: MediaUploadCreateRequest,
): Promise<MediaUploadCreateResponse> {
  const body = mediaUploadCreateRequestSchema.parse(payload);
  const response = await fetch(`${API_BASE_URL}/media/uploads/`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await parseJsonSafe(response);
  if (!response.ok || !result) {
    throw buildError(response, result);
  }
  return mediaUploadCreateResponseSchema.parse(result);
}

export async function finalizeMediaUpload(
  uploadId: string,
  payload: MediaUploadCompleteRequest = {},
): Promise<MediaUploadFinalizeResponse> {
  const body = mediaUploadCompleteRequestSchema.parse(payload);
  const response = await fetch(`${API_BASE_URL}/media/uploads/${uploadId}/complete`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await parseJsonSafe(response);
  if (!response.ok || !result) {
    throw buildError(response, result);
  }
  return mediaUploadFinalizeResponseSchema.parse(result);
}

export async function getMediaUpload(uploadId: string): Promise<MediaUploadStatusResponse> {
  const response = await fetch(`${API_BASE_URL}/media/uploads/${uploadId}`, {
    method: "GET",
    credentials: "include",
  });
  const result = await parseJsonSafe(response);
  if (!response.ok || !result) {
    throw buildError(response, result);
  }
  return mediaUploadStatusResponseSchema.parse(result);
}
