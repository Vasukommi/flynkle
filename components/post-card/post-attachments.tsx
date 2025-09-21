"use client"

import { memo, useMemo, useState } from "react"
import {
  Paperclip,
  Download,
  Eye,
  FileText,
  File,
  Image as ImageIcon,
  Video,
  Music,
  Archive,
  ExternalLink,
  MoreHorizontal,
  Share2
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { PostMediaGallery } from "@/components/post-media-gallery"
import type { Attachment } from "@/store/posts-store"
import { cn } from "@/lib/utils"

interface PostAttachmentsProps {
  attachments: Attachment[]
  variant?: "default" | "compact"
}

export const PostAttachments = memo(function PostAttachments({
  attachments,
  variant = "default"
}: PostAttachmentsProps) {
  const [expandedFiles, setExpandedFiles] = useState(false)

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

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return ImageIcon
    if (mimeType.startsWith('video/')) return Video
    if (mimeType.startsWith('audio/')) return Music
    if (mimeType.includes('pdf')) return FileText
    if (mimeType.includes('zip') || mimeType.includes('rar')) return Archive
    return File
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getFileTypeColor = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return 'bg-green-100 text-green-700 border-green-200'
    if (mimeType.startsWith('video/')) return 'bg-purple-100 text-purple-700 border-purple-200'
    if (mimeType.startsWith('audio/')) return 'bg-yellow-100 text-yellow-700 border-yellow-200'
    if (mimeType.includes('pdf')) return 'bg-red-100 text-red-700 border-red-200'
    if (mimeType.includes('zip') || mimeType.includes('rar')) return 'bg-orange-100 text-orange-700 border-orange-200'
    return 'bg-blue-100 text-blue-700 border-blue-200'
  }

  const visibleFiles = expandedFiles ? files : files.slice(0, 3)
  const hasMoreFiles = files.length > 3

  return (
    <div className="space-y-4">
      {/* Media Gallery */}
      {media.length > 0 && (
        <PostMediaGallery attachments={media} />
      )}

      {/* File Attachments */}
      {files.length > 0 && (
        <div className="space-y-3">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Paperclip className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium text-muted-foreground">
                {files.length} {files.length === 1 ? 'attachment' : 'attachments'}
              </span>
            </div>

            {hasMoreFiles && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setExpandedFiles(!expandedFiles)}
                className="text-xs"
              >
                {expandedFiles ? 'Show less' : `Show all ${files.length}`}
              </Button>
            )}
          </div>

          {/* Files Grid */}
          <div className={cn(
            "grid gap-3",
            variant === "compact" ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
          )}>
            {visibleFiles.map((file) => {
              const FileIcon = getFileIcon(file.mime || '')
              const fileTypeColor = getFileTypeColor(file.mime || '')

              return (
                <div
                  key={`${file.id}-file`}
                  className="group relative flex items-center gap-3 p-3 rounded-lg border bg-background hover:bg-muted/50 transition-all duration-200"
                >
                  {/* File Icon */}
                  <div className={cn(
                    "flex items-center justify-center w-10 h-10 rounded-lg border",
                    fileTypeColor
                  )}>
                    <FileIcon className="h-5 w-5" />
                  </div>

                  {/* File Info */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-sm truncate">
                        {file.name || "Attachment"}
                      </h4>
                      {file.mime && (
                        <Badge variant="outline" className="text-xs px-1">
                          {file.mime.split('/')[1]?.toUpperCase() || 'FILE'}
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      {file.size && (
                        <span>{formatFileSize(file.size)}</span>
                      )}
                      {file.uploadedAt && (
                        <span>• Uploaded {new Date(file.uploadedAt).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>

                  {/* File Actions */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {/* Preview Button */}
                    {file.mime?.startsWith('image/') || file.mime?.startsWith('video/') || file.mime?.includes('pdf') ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => window.open(file.url, '_blank')}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Preview file</TooltipContent>
                      </Tooltip>
                    ) : (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => window.open(file.url, '_blank')}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Open file</TooltipContent>
                      </Tooltip>
                    )}

                    {/* Download Button */}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => {
                            const a = document.createElement('a')
                            a.href = file.url
                            a.download = file.name || 'download'
                            document.body.appendChild(a)
                            a.click()
                            document.body.removeChild(a)
                          }}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Download file</TooltipContent>
                    </Tooltip>

                    {/* More Actions */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => window.open(file.url, '_blank')}>
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Open in new tab
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Share2 className="h-4 w-4 mr-2" />
                          Share file
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Show More Button */}
          {hasMoreFiles && !expandedFiles && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setExpandedFiles(true)}
              className="w-full gap-2"
            >
              <MoreHorizontal className="h-4 w-4" />
              Show {files.length - 3} more files
            </Button>
          )}
        </div>
      )}
    </div>
  )
})
