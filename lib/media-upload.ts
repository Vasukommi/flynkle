import { createMediaUpload, finalizeMediaUpload, type MediaUploadKind } from "@/lib/api/media";

export interface MediaUploadResult {
  uploadId: string;
  status: "pending" | "uploaded" | "ready" | "failed";
  etag?: string | null;
  attachmentUrl?: string | null;
  previewUrl?: string | null;
}

function ensureContentType(headers: Headers, mime: string) {
  const hasContentType = Array.from(headers.keys()).some((key) => key.toLowerCase() === "content-type");
  if (!hasContentType && mime) {
    headers.set("Content-Type", mime);
  }
}

export async function uploadFileToMedia(file: File, kind: MediaUploadKind): Promise<MediaUploadResult> {
  const createResponse = await createMediaUpload({
    filename: file.name,
    kind,
    mime: file.type || "application/octet-stream",
    size: file.size,
  });

  const method = createResponse.allowed_methods.includes("PUT")
    ? "PUT"
    : createResponse.allowed_methods[0] ?? "PUT";

  const headers = new Headers(createResponse.headers);
  ensureContentType(headers, file.type || "application/octet-stream");

  const uploadResponse = await fetch(createResponse.upload_url, {
    method,
    headers,
    body: file,
  });

  if (!uploadResponse.ok) {
    const text = await uploadResponse.text().catch(() => "");
    throw new Error(text || `Upload failed (${uploadResponse.status})`);
  }

  const etag = uploadResponse.headers.get("ETag") ?? uploadResponse.headers.get("Etag");

  const finalizeResponse = await finalizeMediaUpload(createResponse.upload_id, {
    etag: etag ?? undefined,
  });

  return {
    uploadId: createResponse.upload_id,
    status: finalizeResponse.status,
    etag: etag ?? null,
    attachmentUrl: finalizeResponse.attachment?.url ?? null,
    previewUrl: createResponse.preview_url ?? finalizeResponse.attachment?.thumbnail_url ?? null,
  };
}
