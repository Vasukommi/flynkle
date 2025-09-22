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
  Share2,
  BookOpen,
  Database,
  Code,
  Microscope,
  Calculator,
  Copy,
  Link2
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
import { toast } from "sonner"

interface PostAttachmentsProps {
  attachments: Attachment[]
  variant?: "default" | "compact" | "minimal"
}

export const PostAttachments = memo(function PostAttachments({
  attachments,
  variant = "default"
}: PostAttachmentsProps) {
  const [expandedFiles, setExpandedFiles] = useState(false)

  const { media, files, researchFiles } = useMemo(() => {
    const mediaAttachments: Attachment[] = []
    const fileAttachments: Attachment[] = []
    const researchAttachments: Attachment[] = []

    for (const attachment of attachments) {
      if (attachment.kind === "file") {
        // Categorize research-specific files
        if (isResearchFile(attachment.mime || '', attachment.name || '')) {
          researchAttachments.push(attachment)
        } else {
          fileAttachments.push(attachment)
        }
      } else {
        mediaAttachments.push(attachment)
      }
    }

    return {
      media: mediaAttachments,
      files: fileAttachments,
      researchFiles: researchAttachments
    }
  }, [attachments])

  if (attachments.length === 0) {
    return null
  }

  function isResearchFile(mimeType: string, filename: string): boolean {
    const researchExtensions = ['.csv', '.xlsx', '.json', '.ipynb', '.r', '.py', '.mat', '.sav']
    const researchMimes = ['application/json', 'text/csv', 'application/vnd.ms-excel']

    return researchMimes.includes(mimeType) ||
      researchExtensions.some(ext => filename.toLowerCase().endsWith(ext))
  }

  const getFileIcon = (mimeType: string, filename: string = '') => {
    // Research-specific icons
    if (filename.endsWith('.csv') || mimeType.includes('csv')) return Database
    if (filename.endsWith('.xlsx') || mimeType.includes('excel')) return Calculator
    if (filename.endsWith('.ipynb')) return Code
    if (filename.endsWith('.py')) return Code
    if (filename.endsWith('.r') || filename.endsWith('.R')) return Calculator
    if (filename.endsWith('.mat')) return Microscope
    if (mimeType.includes('json')) return Database

    // Standard file types
    if (mimeType.startsWith('image/')) return ImageIcon
    if (mimeType.startsWith('video/')) return Video
    if (mimeType.startsWith('audio/')) return Music
    if (mimeType.includes('pdf')) return FileText
    if (mimeType.includes('zip') || mimeType.includes('rar')) return Archive
    return File
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
  }

  const getFileTypeConfig = (mimeType: string, filename: string = '') => {
    // Research file types
    if (filename.endsWith('.csv') || mimeType.includes('csv'))
      return { color: 'bg-green-50 text-green-700 border-green-200', label: 'Dataset' }
    if (filename.endsWith('.xlsx') || mimeType.includes('excel'))
      return { color: 'bg-blue-50 text-blue-700 border-blue-200', label: 'Spreadsheet' }
    if (filename.endsWith('.ipynb'))
      return { color: 'bg-orange-50 text-orange-700 border-orange-200', label: 'Notebook' }
    if (filename.endsWith('.py'))
      return { color: 'bg-yellow-50 text-yellow-700 border-yellow-200', label: 'Python' }
    if (filename.endsWith('.r') || filename.endsWith('.R'))
      return { color: 'bg-purple-50 text-purple-700 border-purple-200', label: 'R Script' }
    if (mimeType.includes('json'))
      return { color: 'bg-cyan-50 text-cyan-700 border-cyan-200', label: 'Data' }

    // Standard file types  
    if (mimeType.startsWith('image/'))
      return { color: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Image' }
    if (mimeType.startsWith('video/'))
      return { color: 'bg-violet-50 text-violet-700 border-violet-200', label: 'Video' }
    if (mimeType.startsWith('audio/'))
      return { color: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Audio' }
    if (mimeType.includes('pdf'))
      return { color: 'bg-red-50 text-red-700 border-red-200', label: 'PDF' }
    if (mimeType.includes('zip') || mimeType.includes('rar'))
      return { color: 'bg-orange-50 text-orange-700 border-orange-200', label: 'Archive' }

    return { color: 'bg-gray-50 text-gray-700 border-gray-200', label: 'File' }
  }

  const copyFileUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      toast.success("File link copied to clipboard")
    } catch (error) {
      toast.error("Failed to copy link")
    }
  }

  const allFiles = [...files, ...researchFiles]
  const visibleFiles = expandedFiles ? allFiles : allFiles.slice(0, variant === "compact" ? 2 : 3)
  const hasMoreFiles = allFiles.length > (variant === "compact" ? 2 : 3)

  return (
    <div className={cn(
      "space-y-4",
      variant === "minimal" && "space-y-2"
    )}>
      {/* Media Gallery */}
      {media.length > 0 && (
        <PostMediaGallery attachments={media} />
      )}

      {/* Files Section */}
      {allFiles.length > 0 && (
        <div className="space-y-3">
          {variant !== "minimal" && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Paperclip className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-muted-foreground">
                  {allFiles.length} attachment{allFiles.length !== 1 ? 's' : ''}
                </span>
                {researchFiles.length > 0 && (
                  <Badge variant="outline" className="text-xs">
                    <Microscope className="h-3 w-3 mr-1" />
                    {researchFiles.length} research
                  </Badge>
                )}
              </div>

              {hasMoreFiles && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setExpandedFiles(!expandedFiles)}
                  className="text-xs h-7"
                >
                  {expandedFiles ? 'Show less' : `+${allFiles.length - (variant === "compact" ? 2 : 3)} more`}
                </Button>
              )}
            </div>
          )}

          <div className={cn(
            "grid gap-2",
            variant === "compact" ? "grid-cols-1" :
              variant === "minimal" ? "grid-cols-1" :
                "grid-cols-1 sm:grid-cols-2"
          )}>
            {visibleFiles.map((file) => {
              const FileIcon = getFileIcon(file.mime || '', file.name || '')
              const typeConfig = getFileTypeConfig(file.mime || '', file.name || '')

              return (
                <div
                  key={`${file.id}-file`}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-lg border bg-card hover:bg-muted/30 transition-all duration-200",
                    variant === "minimal" ? "p-2" : "p-3"
                  )}
                >
                  <div className={cn(
                    "flex items-center justify-center rounded-lg border",
                    variant === "minimal" ? "w-8 h-8" : "w-10 h-10",
                    typeConfig.color
                  )}>
                    <FileIcon className={cn(
                      variant === "minimal" ? "h-4 w-4" : "h-5 w-5"
                    )} />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className={cn(
                        "font-medium truncate",
                        variant === "minimal" ? "text-xs" : "text-sm"
                      )}>
                        {file.name || "Attachment"}
                      </h4>
                      <Badge
                        variant="secondary"
                        className={cn(
                          "px-1.5 py-0.5 font-medium",
                          variant === "minimal" ? "text-xs" : "text-xs"
                        )}
                      >
                        {typeConfig.label}
                      </Badge>
                    </div>

                    <div className={cn(
                      "flex items-center gap-2 text-muted-foreground",
                      variant === "minimal" ? "text-xs" : "text-xs"
                    )}>
                      {file.size && (
                        <span>{formatFileSize(file.size)}</span>
                      )}
                      {file.uploadedAt && (
                        <>
                          <span>•</span>
                          <span>{new Date(file.uploadedAt).toLocaleDateString()}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className={cn(
                    "flex items-center gap-1 transition-opacity",
                    variant === "minimal" ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  )}>
                    {/* Quick actions */}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className={cn(
                            "hover:bg-muted",
                            variant === "minimal" ? "h-6 w-6 p-0" : "h-7 w-7 p-0"
                          )}
                          onClick={() => window.open(file.url, '_blank')}
                        >
                          {file.mime?.startsWith('image/') || file.mime?.includes('pdf') ?
                            <Eye className="h-3 w-3" /> :
                            <ExternalLink className="h-3 w-3" />
                          }
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        {file.mime?.startsWith('image/') || file.mime?.includes('pdf') ? 'Preview' : 'Open'}
                      </TooltipContent>
                    </Tooltip>

                    {variant !== "minimal" && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 hover:bg-muted"
                          >
                            <MoreHorizontal className="h-3 w-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem onClick={() => window.open(file.url, '_blank')}>
                            <Eye className="h-4 w-4 mr-2" />
                            {file.mime?.startsWith('image/') || file.mime?.includes('pdf') ? 'Preview' : 'Open'}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              const a = document.createElement('a')
                              a.href = file.url
                              a.download = file.name || 'download'
                              document.body.appendChild(a)
                              a.click()
                              document.body.removeChild(a)
                            }}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => copyFileUrl(file.url)}>
                            <Link2 className="h-4 w-4 mr-2" />
                            Copy link
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>
                            <Share2 className="h-4 w-4 mr-2" />
                            Share file
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Show more button for collapsed view */}
          {hasMoreFiles && !expandedFiles && variant !== "minimal" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setExpandedFiles(true)}
              className="w-full gap-2 h-8"
            >
              <MoreHorizontal className="h-4 w-4" />
              Show {allFiles.length - (variant === "compact" ? 2 : 3)} more files
            </Button>
          )}
        </div>
      )}

      {/* Research Files Summary - when collapsed */}
      {variant === "default" && researchFiles.length > 0 && !expandedFiles && (
        <div className="bg-gradient-to-r from-blue-50/50 to-purple-50/50 rounded-lg p-3 border border-blue-100">
          <div className="flex items-center gap-2 text-sm">
            <Microscope className="h-4 w-4 text-blue-600" />
            <span className="font-medium text-blue-900">
              {researchFiles.length} research file{researchFiles.length !== 1 ? 's' : ''} attached
            </span>
            <Badge variant="outline" className="text-xs ml-auto">
              Data & Analysis
            </Badge>
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {researchFiles.slice(0, 3).map((file) => {
              const typeConfig = getFileTypeConfig(file.mime || '', file.name || '')
              return (
                <Badge key={file.id} variant="secondary" className="text-xs">
                  {typeConfig.label}
                </Badge>
              )
            })}
            {researchFiles.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{researchFiles.length - 3} more
              </Badge>
            )}
          </div>
        </div>
      )}
    </div>
  )
})
