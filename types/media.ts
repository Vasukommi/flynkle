export type UploadStatus = "uploading" | "uploaded" | "error";

export interface MediaAttachmentState {
  id: string;
  kind: "image" | "video" | "file";
  name: string;
  mime: string;
  size: number;
  status: UploadStatus;
  uploadId?: string;
  previewUrl: string;
  localPreviewUrl?: string;
  attachmentUrl?: string | null;
  error?: string;
}
