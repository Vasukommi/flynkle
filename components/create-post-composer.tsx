"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import type { LucideIcon } from "lucide-react"
import {
  BarChart2,
  Film,
  Globe,
  Image as ImageIcon,
  PenSquare,
  Loader2,
  Plus,
  Users,
  Video as VideoIcon,
  FileText,
  X,
  Maximize2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useAuthStore } from "@/store/auth-store"
import { usePostsStore } from "@/store/posts-store"
import type { Audience, PostType } from "@/store/posts-store"
import { useArticleDraftStore } from "@/store/article-draft-store"
import { cn } from "@/lib/utils"
import { BasicLexicalEditor } from "@/components/basic-lexical-editor"
import { uploadFileToMedia } from "@/lib/media-upload"
import type { MediaAttachmentState } from "@/types/media"

function makeLocalId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

const composerTypes: Array<{
  type: PostType
  label: string
  helper: string
  icon: LucideIcon
}> = [
  {
    type: "QuickPost",
    label: "Quick post",
    helper: "Text & images",
    icon: PenSquare,
  },
  {
    type: "ShortVideo",
    label: "Short video",
    helper: "Share a clip",
    icon: Film,
  },
  {
    type: "Article",
    label: "Article",
    helper: "Long-form",
    icon: FileText,
  },
  {
    type: "Poll",
    label: "Poll",
    helper: "Ask & learn",
    icon: BarChart2,
  },
]

export function CreatePostComposer() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [audience, setAudience] = useState<Audience>("Anyone")
  const [activeType, setActiveType] = useState<PostType>("QuickPost")

  const [quickPostText, setQuickPostText] = useState("")
  const [quickPostAttachments, setQuickPostAttachments] = useState<MediaAttachmentState[]>([])

  const [videoAttachment, setVideoAttachment] = useState<MediaAttachmentState | null>(null)
  const [videoCaption, setVideoCaption] = useState("")

  const articleTitle = useArticleDraftStore((s) => s.draft.title)
  const articleSummary = useArticleDraftStore((s) => s.draft.summary)
  const articleBody = useArticleDraftStore((s) => s.draft.body)
  const articleCover = useArticleDraftStore((s) => s.draft.coverFile)
  const articleAudience = useArticleDraftStore((s) => s.draft.audience)
  const setArticleTitle = useArticleDraftStore((s) => s.setTitle)
  const setArticleSummary = useArticleDraftStore((s) => s.setSummary)
  const setArticleBody = useArticleDraftStore((s) => s.setBody)
  const setArticleCover = useArticleDraftStore((s) => s.setCoverFile)
  const setArticleAudience = useArticleDraftStore((s) => s.setAudience)
  const resetArticleDraft = useArticleDraftStore((s) => s.reset)

  const [pollQuestion, setPollQuestion] = useState("")
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [articleCoverUpload, setArticleCoverUpload] = useState<MediaAttachmentState | null>(null)
  const [articleCoverPreview, setArticleCoverPreview] = useState<string | null>(null)

  const quickImageInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)
  const articleCoverInputRef = useRef<HTMLInputElement>(null)
  const skipResetRef = useRef(false)

  const activeTypeMeta = useMemo(
    () => composerTypes.find((config) => config.type === activeType),
    [activeType]
  )

  const articleBodyPreviewBlocks = useMemo(() => {
    const trimmed = articleBody.trim()
    if (!trimmed) return [] as string[][]
    return trimmed.split(/\n{2,}/).map((block) => block.trim().split(/\n/))
  }, [articleBody])

  const quickPostUploadState = useMemo(() => {
    const uploading = quickPostAttachments.some((attachment) => attachment.status === "uploading")
    const errored = quickPostAttachments.some((attachment) => attachment.status === "error")
    const uploadedCount = quickPostAttachments.filter((attachment) => attachment.status === "uploaded").length
    return { uploading, errored, uploadedCount }
  }, [quickPostAttachments])

  const videoUploadStatus = videoAttachment?.status ?? "idle"
  const articleCoverDisplayUrl = articleCoverUpload?.previewUrl ?? articleCoverPreview
  const articleCoverIsUploading = articleCoverUpload?.status === "uploading"
  const articleCoverHasError = articleCoverUpload?.status === "error"

  useEffect(() => {
    if (!articleCover) {
      setArticleCoverPreview(null)
      return
    }
    const url = URL.createObjectURL(articleCover)
    setArticleCoverPreview(url)
    return () => {
      URL.revokeObjectURL(url)
    }
  }, [articleCover])

  const canPost = useMemo(() => {
    switch (activeType) {
      case "QuickPost": {
        if (quickPostUploadState.uploading || quickPostUploadState.errored) return false
        const hasText = quickPostText.trim().length > 0
        const hasAttachment = quickPostUploadState.uploadedCount > 0
        return hasText || hasAttachment
      }
      case "ShortVideo":
        return Boolean(videoAttachment) && videoUploadStatus === "uploaded"
      case "Article": {
        const hasContent = articleTitle.trim().length > 0 && articleBody.trim().length > 0
        if (!hasContent) return false
        if (!articleCover) return true
        return articleCoverUpload?.status === "uploaded"
      }
      case "Poll": {
        const filledOptions = pollOptions.filter((opt) => opt.trim().length > 0)
        return pollQuestion.trim().length > 0 && filledOptions.length >= 2
      }
      default:
        return false
    }
  }, [
    activeType,
    quickPostText,
    quickPostUploadState,
    videoAttachment,
    videoUploadStatus,
    articleTitle,
    articleBody,
    articleCover,
    articleCoverUpload,
    pollQuestion,
    pollOptions,
  ])

  const { user } = useAuthStore()
  const createPost = usePostsStore((s) => s.createPost)

  function resetComposer() {
    setQuickPostText("")
    quickPostAttachments.forEach((attachment) => {
      if (attachment.localPreviewUrl) URL.revokeObjectURL(attachment.localPreviewUrl)
    })
    setQuickPostAttachments([])
    if (videoAttachment?.localPreviewUrl) {
      URL.revokeObjectURL(videoAttachment.localPreviewUrl)
    }
    setVideoAttachment(null)
    setVideoCaption("")
    resetArticleDraft()
    setPollQuestion("")
    setPollOptions(["", ""])
    setActiveType("QuickPost")
    if (quickImageInputRef.current) quickImageInputRef.current.value = ""
    if (videoInputRef.current) videoInputRef.current.value = ""
    if (articleCoverInputRef.current) articleCoverInputRef.current.value = ""
    setArticleCoverUpload(null)
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) {
      if (skipResetRef.current) {
        skipResetRef.current = false
        return
      }
      resetComposer()
    }
  }

  function handleQuickImagesChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = event.target.files
    if (!files || files.length === 0) return
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) {
        toast.error(`Unsupported file type for ${file.name}. Please choose an image.`)
        return
      }

      const id = makeLocalId()
      const localPreview = URL.createObjectURL(file)
      const attachment: ComposerAttachmentState = {
        id,
        kind: "image",
        name: file.name,
        mime: file.type || "image/*",
        size: file.size,
        status: "uploading",
        previewUrl: localPreview,
        localPreviewUrl: localPreview,
      }

      setQuickPostAttachments((prev) => [...prev, attachment])

      uploadFileToMedia(file, "image")
        .then((result) => {
          if (result.status === "failed") {
            setQuickPostAttachments((prev) =>
              prev.map((item) =>
                item.id === id
                  ? {
                      ...item,
                      status: "error",
                      error: "Upload failed",
                    }
                  : item,
              ),
            )
            toast.error(`Failed to upload ${file.name}`)
            return
          }

          setQuickPostAttachments((prev) =>
            prev.map((item) =>
              item.id === id
                ? {
                    ...item,
                    status: "uploaded",
                    uploadId: result.uploadId,
                    attachmentUrl: result.attachmentUrl ?? null,
                    previewUrl: result.attachmentUrl ?? item.previewUrl,
                  }
                : item,
            ),
          )
        })
        .catch((error) => {
          const message = error instanceof Error ? error.message : "Failed to upload image"
          setQuickPostAttachments((prev) =>
            prev.map((item) =>
              item.id === id
                ? {
                    ...item,
                    status: "error",
                    error: message,
                  }
                : item,
            ),
          )
          toast.error(message)
        })
    })
    event.target.value = ""
  }

  function removeQuickAttachment(id: string) {
    setQuickPostAttachments((prev) => {
      const removed = prev.find((item) => item.id === id)
      if (removed?.localPreviewUrl) {
        URL.revokeObjectURL(removed.localPreviewUrl)
      }
      return prev.filter((item) => item.id !== id)
    })
  }

  function handleVideoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = event.target.files
    if (!files || files.length === 0) return
    const file = files[0]
    if (!file.type.startsWith("video/")) {
      toast.error(`Unsupported file type for ${file.name}. Please choose a video.`)
      event.target.value = ""
      return
    }

    if (videoAttachment?.localPreviewUrl) {
      URL.revokeObjectURL(videoAttachment.localPreviewUrl)
    }

    const id = makeLocalId()
    const localPreview = URL.createObjectURL(file)
    const attachment: ComposerAttachmentState = {
      id,
      kind: "video",
      name: file.name,
      mime: file.type || "video/*",
      size: file.size,
      status: "uploading",
      previewUrl: localPreview,
      localPreviewUrl: localPreview,
    }

    setVideoAttachment(attachment)

    uploadFileToMedia(file, "video")
      .then((result) => {
        if (result.status === "failed") {
          setVideoAttachment((current) =>
            current && current.id === id
              ? { ...current, status: "error", error: "Upload failed" }
              : current,
          )
          toast.error(`Failed to upload ${file.name}`)
          return
        }
        setVideoAttachment((current) =>
          current && current.id === id
            ? {
                ...current,
                status: "uploaded",
                uploadId: result.uploadId,
                attachmentUrl: result.attachmentUrl ?? null,
                previewUrl: result.attachmentUrl ?? current.previewUrl,
              }
            : current,
        )
      })
      .catch((error) => {
        const message = error instanceof Error ? error.message : "Failed to upload video"
        setVideoAttachment((current) =>
          current && current.id === id ? { ...current, status: "error", error: message } : current,
        )
        toast.error(message)
      })

    event.target.value = ""
  }

  function clearVideo() {
    if (videoAttachment?.localPreviewUrl) {
      URL.revokeObjectURL(videoAttachment.localPreviewUrl)
    }
    setVideoAttachment(null)
    if (videoInputRef.current) {
      videoInputRef.current.value = ""
    }
  }

  function handleArticleCoverChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = event.target.files
    if (!files || files.length === 0) return
    const file = files[0]
    if (!file.type.startsWith("image/")) {
      toast.error(`Unsupported file type for ${file.name}. Please choose an image.`)
      event.target.value = ""
      return
    }

    setArticleCover(file)

    if (articleCoverUpload?.localPreviewUrl) {
      URL.revokeObjectURL(articleCoverUpload.localPreviewUrl)
    }

    const id = makeLocalId()
    const localPreview = URL.createObjectURL(file)
    const uploadState: ComposerAttachmentState = {
      id,
      kind: "image",
      name: file.name,
      mime: file.type || "image/*",
      size: file.size,
      status: "uploading",
      previewUrl: localPreview,
      localPreviewUrl: localPreview,
    }

    setArticleCoverUpload(uploadState)

    uploadFileToMedia(file, "image")
      .then((result) => {
        if (result.status === "failed") {
          setArticleCoverUpload((current) =>
            current && current.id === id ? { ...current, status: "error", error: "Upload failed" } : current,
          )
          toast.error(`Failed to upload ${file.name}`)
          return
        }
        setArticleCoverUpload((current) =>
          current && current.id === id
            ? {
                ...current,
                status: "uploaded",
                uploadId: result.uploadId,
                attachmentUrl: result.attachmentUrl ?? null,
                previewUrl: result.attachmentUrl ?? current.previewUrl,
              }
            : current,
        )
      })
      .catch((error) => {
        const message = error instanceof Error ? error.message : "Failed to upload cover image"
        setArticleCoverUpload((current) =>
          current && current.id === id ? { ...current, status: "error", error: message } : current,
        )
        toast.error(message)
      })

    event.target.value = ""
  }

  function clearArticleCover() {
    setArticleCover(null)
    if (articleCoverUpload?.localPreviewUrl) {
      URL.revokeObjectURL(articleCoverUpload.localPreviewUrl)
    }
    setArticleCoverUpload(null)
    if (articleCoverInputRef.current) {
      articleCoverInputRef.current.value = ""
    }
  }

  function addPollOption() {
    setPollOptions((prev) => [...prev, ""])
  }

  function updatePollOption(index: number, value: string) {
    setPollOptions((prev) => prev.map((opt, i) => (i === index ? value : opt)))
  }

  function removePollOption(index: number) {
    if (pollOptions.length <= 2) return
    setPollOptions((prev) => prev.filter((_, i) => i !== index))
  }

  function setComposerType(type: PostType) {
    if (type === "Article") {
      setAudience(articleAudience)
    } else if (activeType === "Article") {
      setArticleAudience(audience)
    }
    setActiveType(type)
  }

  function openComposerWithType(type: PostType) {
    setComposerType(type)
    setOpen(true)
  }

  function openFullArticleComposer() {
    setArticleAudience(audience)
    skipResetRef.current = true
    handleOpenChange(false)
    router.push(`/compose/article?audience=${encodeURIComponent(audience)}`)
  }

  async function onPost() {
    if (!canPost || isSubmitting) return

    setIsSubmitting(true)
    try {
      if (activeType === "QuickPost") {
        if (quickPostUploadState.uploading) {
          toast.info("Please wait for uploads to finish")
          setIsSubmitting(false)
          return
        }
        const caption = quickPostText.trim()
        const attachments = quickPostAttachments
          .filter((attachment) => attachment.status === "uploaded" && attachment.uploadId)
          .map((attachment) => ({
            upload_id: attachment.uploadId!,
            kind: attachment.kind,
            name: attachment.name,
            mime: attachment.mime,
          }))
        await createPost({
          type: "QuickPost",
          audience,
          content: caption || null,
          attachments,
          metadata: {
            quickPost: { caption: caption || null },
          },
        })
      } else if (activeType === "ShortVideo") {
        if (!videoAttachment || videoAttachment.status !== "uploaded" || !videoAttachment.uploadId) {
          toast.info("Upload your video before posting")
          setIsSubmitting(false)
          return
        }
        await createPost({
          type: "ShortVideo",
          audience,
          content: videoCaption.trim() || null,
          attachments: [
            {
              upload_id: videoAttachment.uploadId,
              kind: "video",
              name: videoAttachment.name,
              mime: videoAttachment.mime,
            },
          ],
          metadata: {
            shortVideo: {
              caption: videoCaption.trim() || null,
            },
          },
        })
      } else if (activeType === "Article") {
        if (articleCover && (!articleCoverUpload || articleCoverUpload.status !== "uploaded" || !articleCoverUpload.uploadId)) {
          toast.info("Please wait for the cover upload to finish")
          setIsSubmitting(false)
          return
        }
        const title = articleTitle.trim()
        const summary = articleSummary.trim()
        const body = articleBody.trim()
        const pieces = [title]
        if (summary) pieces.push(summary)
        if (body) pieces.push(body)
        const content = pieces.join("\n\n")
        const attachments = articleCoverUpload?.uploadId
          ? [
              {
                upload_id: articleCoverUpload.uploadId,
                kind: "image" as const,
                name: articleCoverUpload.name,
                mime: articleCoverUpload.mime,
              },
            ]
          : []
        await createPost({
          type: "Article",
          audience: articleAudience,
          content,
          attachments,
          metadata: {
            article: {
              title,
              summary: summary || null,
              body,
            },
          },
        })
      } else if (activeType === "Poll") {
        const question = pollQuestion.trim()
        const filledOptions = pollOptions.map((opt) => opt.trim()).filter((opt) => opt.length > 0)
        if (filledOptions.length < 2) {
          toast.error("Add at least two poll options before posting.")
          setIsSubmitting(false)
          return
        }
        await createPost({
          type: "Poll",
          audience,
          content: question,
          metadata: {
            poll: {
              question,
              options: filledOptions,
              closes_at: null,
            },
          },
        })
      } else {
        toast.error("This post type is not supported yet.")
        setIsSubmitting(false)
        return
      }

      const label = activeTypeMeta?.label ?? "post"
      toast.success(`Shared your ${label}`)
      resetArticleDraft()
      handleOpenChange(false)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to share your post"
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="w-full">
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <Card className="bg-background border p-2 sm:p-3">
          <div className="flex items-center gap-2.5">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user?.profile_image_url || undefined} alt="You" />
              <AvatarFallback className="uppercase">
                {(() => {
                  const a = (user?.first_name || "").trim()
                  const b = (user?.last_name || "").trim()
                  if (a || b) return `${a?.[0] ?? ""}${b?.[0] ?? ""}`.toUpperCase() || "U"
                  return (user?.email?.[0] || "U").toUpperCase()
                })()}
              </AvatarFallback>
            </Avatar>
            <DialogTrigger asChild>
              <button
                onClick={() => openComposerWithType("QuickPost")}
                className="text-muted-foreground bg-muted/40 hover:bg-muted/60 w-full rounded-full px-3 py-1.5 text-left text-sm"
              >
                Share something with your network
              </button>
            </DialogTrigger>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {composerTypes.map(({ type, label, icon: Icon }) => (
              <button
                key={type}
                type="button"
                onClick={() => openComposerWithType(type)}
                className="bg-muted/30 hover:bg-muted/50 text-muted-foreground flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition"
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
        </Card>

        <DialogContent className="sm:max-w-4xl overflow-hidden p-0">
          <div className="flex max-h-[85vh] flex-col">
            <div className="space-y-4 overflow-y-auto px-6 py-6">
              <DialogHeader>
                <DialogTitle>Create a post</DialogTitle>
                <DialogDescription>
                  Choose the format that fits best. Keep it short and focused for quick engagement.
                </DialogDescription>
              </DialogHeader>

              <div className="flex items-start gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={user?.profile_image_url || undefined} alt="You" />
                  <AvatarFallback className="uppercase">
                    {(() => {
                      const a = (user?.first_name || "").trim()
                      const b = (user?.last_name || "").trim()
                      if (a || b) return `${a?.[0] ?? ""}${b?.[0] ?? ""}`.toUpperCase() || "U"
                      return (user?.email?.[0] || "U").toUpperCase()
                    })()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="gap-2">
                          {audience === "Anyone" ? <Globe className="h-4 w-4 opacity-80" /> : <Users className="h-4 w-4 opacity-80" />}
                          {audience}
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        <DropdownMenuLabel>Choose audience</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onSelect={() => {
                            setAudience("Anyone")
                            setArticleAudience("Anyone")
                          }}
                        >
                          <Globe className="h-4 w-4" /> Anyone
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() => {
                            setAudience("Connections")
                            setArticleAudience("Connections")
                          }}
                        >
                          <Users className="h-4 w-4" /> Connections
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border bg-muted/20 px-3 pb-3 pt-4 text-sm sm:px-4">
                <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto">
                  {composerTypes.map(({ type, label, helper, icon: Icon }) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setComposerType(type)}
                      className={cn(
                        "bg-background border text-left shadow-sm transition hover:border-primary/60 hover:text-primary",
                        "flex min-w-[140px] flex-1 snap-center items-start gap-3 rounded-md border px-3 py-2",
                        activeType === type && "border-primary text-primary"
                      )}
                    >
                      <Icon className="mt-0.5 h-4 w-4" />
                      <div className="space-y-0.5">
                        <div className="text-sm font-medium leading-tight">{label}</div>
                        <div className="text-xs text-muted-foreground leading-tight">{helper}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                {activeType === "QuickPost" && (
                  <div className="space-y-3">
                    <textarea
                      value={quickPostText}
                      onChange={(event) => setQuickPostText(event.target.value)}
                      placeholder="Write a short update..."
                      className="bg-transparent text-foreground placeholder:text-muted-foreground min-h-32 w-full resize-y rounded-md border border-input px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                    />
                    {quickPostAttachments.length > 0 && (
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {quickPostAttachments.map((attachment) => (
                          <div key={attachment.id} className="group relative overflow-hidden rounded-md border">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={attachment.previewUrl}
                              alt={attachment.name}
                              className="h-32 w-full object-cover"
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                              {attachment.status === "uploading" && (
                                <div className="bg-background/70 text-foreground flex h-full w-full items-center justify-center gap-2">
                                  <Loader2 className="h-5 w-5 animate-spin" />
                                  <span className="text-xs font-medium">Uploading…</span>
                                </div>
                              )}
                              {attachment.status === "error" && (
                                <div className="bg-destructive/80 text-destructive-foreground flex h-full w-full items-center justify-center px-2 text-center text-xs font-medium">
                                  {attachment.error || "Upload failed"}
                                </div>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => removeQuickAttachment(attachment.id)}
                              className="bg-background/80 text-foreground absolute right-1 top-1 hidden rounded-full p-1 shadow-sm transition group-hover:flex"
                              title="Remove image"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <Button variant="outline" size="sm" onClick={() => quickImageInputRef.current?.click()}>
                        <ImageIcon className="mr-2 h-4 w-4" /> Add images
                      </Button>
                    </div>
                  </div>
                )}

                {activeType === "ShortVideo" && (
                  <div className="space-y-3">
                    <textarea
                      value={videoCaption}
                      onChange={(event) => setVideoCaption(event.target.value)}
                      placeholder="Add a caption (optional)..."
                      className="bg-transparent text-foreground placeholder:text-muted-foreground min-h-24 w-full resize-y rounded-md border border-input px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                    />
                    <div className="rounded-md border border-dashed p-4 text-center">
                      {videoAttachment ? (
                        <div className="relative">
                          <video
                            src={videoAttachment.previewUrl}
                            controls
                            className="h-48 w-full rounded-md object-cover"
                          />
                          <div className="absolute inset-0 flex items-center justify-center">
                            {videoAttachment.status === "uploading" && (
                              <div className="bg-background/70 text-foreground flex h-full w-full items-center justify-center gap-2">
                                <Loader2 className="h-5 w-5 animate-spin" />
                                <span className="text-xs font-medium">Uploading…</span>
                              </div>
                            )}
                            {videoAttachment.status === "error" && (
                              <div className="bg-destructive/80 text-destructive-foreground flex h-full w-full items-center justify-center px-4 text-center text-xs font-medium">
                                {videoAttachment.error || "Upload failed"}
                              </div>
                            )}
                          </div>
                          <Button
                            type="button"
                            size="icon"
                            variant="secondary"
                            className="absolute right-2 top-2"
                            onClick={clearVideo}
                            title="Remove video"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => videoInputRef.current?.click()}
                          className="text-muted-foreground hover:text-foreground flex w-full flex-col items-center gap-2"
                        >
                          <VideoIcon className="h-10 w-10" />
                          <span className="text-sm font-medium">Upload a short video</span>
                          <span className="text-xs">MP4 or MOV, under 90 seconds</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {activeType === "Article" && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
                          Long-form article
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Expand for a focused writing workspace when you need more room.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Sheet>
                          <SheetTrigger asChild>
                            <Button variant="outline" size="sm">
                              Preview
                            </Button>
                          </SheetTrigger>
                          <SheetContent side="right" className="w-full sm:max-w-3xl p-0">
                            <SheetHeader className="border-b px-4 py-3">
                              <SheetTitle>Article preview</SheetTitle>
                              <SheetDescription>
                                See how your story will appear to readers before publishing.
                              </SheetDescription>
                            </SheetHeader>
                            <div className="flex-1 overflow-y-auto px-4 pb-6">
                              <div className="space-y-6">
                                {articleCoverDisplayUrl ? (
                                  <div className="relative overflow-hidden rounded-md border">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={articleCoverDisplayUrl}
                                      alt={articleCover?.name ?? "Article cover"}
                                      className="h-48 w-full object-cover"
                                    />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                      {articleCoverIsUploading && (
                                        <div className="bg-background/70 text-foreground flex h-full w-full items-center justify-center gap-2">
                                          <Loader2 className="h-5 w-5 animate-spin" />
                                          <span className="text-xs font-medium">Uploading…</span>
                                        </div>
                                      )}
                                      {articleCoverHasError && (
                                        <div className="bg-destructive/80 text-destructive-foreground flex h-full w-full items-center justify-center px-4 text-center text-xs font-medium">
                                          {articleCoverUpload?.error || "Upload failed"}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                ) : null}
                                <div className="space-y-3">
                                  <div className="space-y-1">
                                    <h1 className="text-2xl font-semibold">
                                      {articleTitle.trim() || "Untitled article"}
                                    </h1>
                                    {articleSummary.trim() ? (
                                      <p className="text-muted-foreground text-base">
                                        {articleSummary}
                                      </p>
                                    ) : null}
                                  </div>
                                  <div className="text-sm text-muted-foreground">
                                    Audience: {articleAudience || audience}
                                  </div>
                                </div>
                                <div className="rich-article-content space-y-4">
                                  {articleBodyPreviewBlocks.length > 0 ? (
                                    articleBodyPreviewBlocks.map((blockLines, blockIndex) => (
                                      <p key={`preview-block-${blockIndex}`} className="text-base leading-relaxed">
                                        {blockLines.map((line, lineIndex) => (
                                          <span key={`preview-line-${blockIndex}-${lineIndex}`}>
                                            {line}
                                            {lineIndex < blockLines.length - 1 && <br />}
                                          </span>
                                        ))}
                                      </p>
                                    ))
                                  ) : (
                                    <p className="text-sm text-muted-foreground">
                                      Start writing to see your article preview here.
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          </SheetContent>
                        </Sheet>
                        <Button variant="outline" size="sm" onClick={openFullArticleComposer}>
                          <Maximize2 className="mr-2 h-4 w-4" /> Open full editor
                        </Button>
                      </div>
                    </div>
                    <Input
                      value={articleTitle}
                      onChange={(event) => setArticleTitle(event.target.value)}
                      placeholder="Headline"
                    />
                    <textarea
                      value={articleSummary}
                      onChange={(event) => setArticleSummary(event.target.value)}
                      placeholder="Add a short summary (optional)"
                      className="bg-transparent text-foreground placeholder:text-muted-foreground min-h-20 w-full resize-y rounded-md border border-input px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                    />
                    <BasicLexicalEditor
                      initialValue={articleBody}
                      onChange={setArticleBody}
                      placeholder="Begin writing your article..."
                    />
                    <div className="space-y-2">
                      <div className="text-sm font-medium">Cover image</div>
                      {articleCoverDisplayUrl ? (
                        <div className="relative overflow-hidden rounded-md border">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={articleCoverDisplayUrl}
                            alt={articleCover?.name ?? "Article cover"}
                            className="h-40 w-full object-cover"
                          />
                          <div className="absolute inset-0 flex items-center justify-center">
                            {articleCoverIsUploading && (
                              <div className="bg-background/70 text-foreground flex h-full w-full items-center justify-center gap-2">
                                <Loader2 className="h-5 w-5 animate-spin" />
                                <span className="text-xs font-medium">Uploading…</span>
                              </div>
                            )}
                            {articleCoverHasError && (
                              <div className="bg-destructive/80 text-destructive-foreground flex h-full w-full items-center justify-center px-4 text-center text-xs font-medium">
                                {articleCoverUpload?.error || "Upload failed"}
                              </div>
                            )}
                          </div>
                          <Button
                            type="button"
                            size="icon"
                            variant="secondary"
                            className="absolute right-2 top-2"
                            onClick={clearArticleCover}
                            title="Remove cover"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <Button variant="outline" size="sm" onClick={() => articleCoverInputRef.current?.click()}>
                          <ImageIcon className="mr-2 h-4 w-4" /> Add cover image
                        </Button>
                      )}
                    </div>
                  </div>
                )}

                {activeType === "Poll" && (
                  <div className="space-y-3">
                    <Input
                      value={pollQuestion}
                      onChange={(event) => setPollQuestion(event.target.value)}
                      placeholder="Ask a question"
                    />
                    <div className="space-y-2">
                      {pollOptions.map((option, index) => (
                        <div key={`poll-${index}`} className="flex items-center gap-2">
                          <Input
                            value={option}
                            onChange={(event) => updatePollOption(index, event.target.value)}
                            placeholder={`Option ${index + 1}`}
                          />
                          {pollOptions.length > 2 && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removePollOption(index)}
                              title="Remove option"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                    {pollOptions.length < 4 && (
                      <Button variant="ghost" size="sm" onClick={addPollOption}>
                        <Plus className="mr-2 h-4 w-4" /> Add option
                      </Button>
                    )}
                  </div>
                )}
              </div>

              <input
                ref={quickImageInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleQuickImagesChange}
              />
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={handleVideoChange}
              />
              <input
                ref={articleCoverInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleArticleCoverChange}
              />
            </div>

            <DialogFooter className="flex shrink-0 items-center justify-between gap-3 border-t bg-background px-6 py-4">
              <div className="text-xs text-muted-foreground">
                {activeTypeMeta?.helper}
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" onClick={() => handleOpenChange(false)}>
                  Cancel
                </Button>
                <Button onClick={onPost} disabled={!canPost || isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Posting…
                    </>
                  ) : (
                    "Post"
                  )}
                </Button>
              </div>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
