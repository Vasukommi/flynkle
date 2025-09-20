"use client"

import { memo, useMemo } from "react"

import { Paperclip } from "lucide-react"

import { PostMediaGallery } from "@/components/post-media-gallery"
import type { Attachment } from "@/store/posts-store"

export const PostAttachments = memo(function PostAttachments({
  attachments,
}: {
  attachments: Attachment[]
}) {
  const { media, files } = useMemo(() => {
    const mediaAttachments: Attachment[] = []
    const fileAttachments: Attachment[] = []

    for (const attachment of attachments) {
      if (attachment.kind === "file") {
        fileAttachments.push(attachment)
      } else {
        mediaAttachments.push(attachment)
      }
    }

    return { media: mediaAttachments, files: fileAttachments }
  }, [attachments])

  if (attachments.length === 0) {
    return null
  }

  return (
    <div className="space-y-2">
      {media.length > 0 ? <PostMediaGallery attachments={media} /> : null}

      {files.map((file) => (
        <div key={`${file.id}-file`}>
          <a
            href={file.url}
            download={file.name || true}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-accent/40 text-foreground border-accent/60 flex items-center gap-3 rounded-md border px-3 py-2 text-sm"
          >
            <Paperclip className="opacity-70" />
            <div className="min-w-0 flex-1 truncate">{file.name || "Attachment"}</div>
            {file.mime ? <span className="max-w-28 truncate text-muted-foreground text-xs">{file.mime}</span> : null}
          </a>
        </div>
      ))}
    </div>
  )
})
