"use client"

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type MutableRefObject,
} from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { uploadFileToMedia } from "@/lib/media-upload"
import type { AuthUser } from "@/lib/api/auth"
import type { MediaAttachmentState } from "@/types/media"
import { useAuthStore } from "@/store/auth-store"
import { useArticleDraftStore } from "@/store/article-draft-store"
import { usePostsStore, type Audience, type PostType } from "@/store/posts-store"

import { COMPOSER_TYPES, type ComposerTypeConfig } from "./constants"

function makeLocalId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export interface QuickPostUploadState {
  uploading: boolean
  errored: boolean
  uploadedCount: number
}

export interface QuickPostComposerState {
  text: string
  setText: (value: string) => void
  attachments: MediaAttachmentState[]
  uploadState: QuickPostUploadState
  fileInputRef: MutableRefObject<HTMLInputElement | null>
  onImagesChange: (event: ChangeEvent<HTMLInputElement>) => void
  removeAttachment: (id: string) => void
}

export interface ShortVideoComposerState {
  caption: string
  setCaption: (value: string) => void
  attachment: MediaAttachmentState | null
  uploadStatus: MediaAttachmentState["status"] | "idle"
  fileInputRef: MutableRefObject<HTMLInputElement | null>
  onVideoChange: (event: ChangeEvent<HTMLInputElement>) => void
  clear: () => void
}

export interface ArticleComposerState {
  title: string
  summary: string
  body: string
  setTitle: (value: string) => void
  setSummary: (value: string) => void
  setBody: (value: string) => void
  audience: Audience
  setAudience: (value: Audience) => void
  coverFile: File | null
  coverUpload: MediaAttachmentState | null
  coverDisplayUrl: string | null
  isCoverUploading: boolean
  coverHasError: boolean
  fileInputRef: MutableRefObject<HTMLInputElement | null>
  onCoverChange: (event: ChangeEvent<HTMLInputElement>) => void
  clearCover: () => void
  bodyPreviewBlocks: string[][]
  openFullComposer: () => void
}

export interface PollComposerState {
  question: string
  setQuestion: (value: string) => void
  options: string[]
  addOption: () => void
  updateOption: (index: number, value: string) => void
  removeOption: (index: number) => void
}

export interface CreatePostComposerState {
  open: boolean
  handleOpenChange: (open: boolean) => void
  close: () => void
  openComposerWithType: (type: PostType) => void
  setComposerType: (type: PostType) => void
  activeType: PostType
  activeTypeMeta?: ComposerTypeConfig
  composerTypes: ComposerTypeConfig[]
  audience: Audience
  setAudience: (audience: Audience) => void
  user: AuthUser | null
  quickPost: QuickPostComposerState
  shortVideo: ShortVideoComposerState
  article: ArticleComposerState
  poll: PollComposerState
  canPost: boolean
  isSubmitting: boolean
  onPost: () => Promise<void>
  helperText?: string
}

export function useCreatePostComposerState(): CreatePostComposerState {
  const router = useRouter()
  const { user } = useAuthStore()
  const createPost = usePostsStore((state) => state.createPost)

  const [open, setOpen] = useState(false)
  const [audience, setAudience] = useState<Audience>("Anyone")
  const [activeType, setActiveType] = useState<PostType>("QuickPost")

  const [quickPostText, setQuickPostText] = useState("")
  const [quickPostAttachments, setQuickPostAttachments] = useState<MediaAttachmentState[]>([])

  const [videoAttachment, setVideoAttachment] = useState<MediaAttachmentState | null>(null)
  const [videoCaption, setVideoCaption] = useState("")

  const articleTitle = useArticleDraftStore((state) => state.draft.title)
  const articleSummary = useArticleDraftStore((state) => state.draft.summary)
  const articleBody = useArticleDraftStore((state) => state.draft.body)
  const articleCover = useArticleDraftStore((state) => state.draft.coverFile)
  const articleAudience = useArticleDraftStore((state) => state.draft.audience)
  const setArticleTitle = useArticleDraftStore((state) => state.setTitle)
  const setArticleSummary = useArticleDraftStore((state) => state.setSummary)
  const setArticleBody = useArticleDraftStore((state) => state.setBody)
  const setArticleCover = useArticleDraftStore((state) => state.setCoverFile)
  const setArticleAudience = useArticleDraftStore((state) => state.setAudience)
  const resetArticleDraft = useArticleDraftStore((state) => state.reset)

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
    () => COMPOSER_TYPES.find((config) => config.type === activeType),
    [activeType]
  )

  const articleBodyPreviewBlocks = useMemo(() => {
    const trimmed = articleBody.trim()
    if (!trimmed) return [] as string[][]
    return trimmed.split(/\n{2,}/).map((block) => block.trim().split(/\n/))
  }, [articleBody])

  const quickPostUploadState = useMemo<QuickPostUploadState>(() => {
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

  const resetComposer = useCallback(() => {
    setQuickPostText("")
    setQuickPostAttachments((previous) => {
      previous.forEach((attachment) => {
        if (attachment.localPreviewUrl) {
          URL.revokeObjectURL(attachment.localPreviewUrl)
        }
      })
      return []
    })

    setVideoAttachment((current) => {
      if (current?.localPreviewUrl) {
        URL.revokeObjectURL(current.localPreviewUrl)
      }
      return null
    })
    setVideoCaption("")

    resetArticleDraft()
    setArticleCoverUpload((current) => {
      if (current?.localPreviewUrl) {
        URL.revokeObjectURL(current.localPreviewUrl)
      }
      return null
    })

    setPollQuestion("")
    setPollOptions(["", ""])
    setActiveType("QuickPost")

    if (quickImageInputRef.current) quickImageInputRef.current.value = ""
    if (videoInputRef.current) videoInputRef.current.value = ""
    if (articleCoverInputRef.current) articleCoverInputRef.current.value = ""
  }, [resetArticleDraft])

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      setOpen(nextOpen)
      if (!nextOpen) {
        if (skipResetRef.current) {
          skipResetRef.current = false
          return
        }
        resetComposer()
      }
    },
    [resetComposer]
  )

  const closeComposer = useCallback(() => handleOpenChange(false), [handleOpenChange])

  const handleQuickImagesChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const input = event.target
      const files = input.files
      if (!files || files.length === 0) return

      Array.from(files).forEach((file) => {
        if (!file.type.startsWith("image/")) {
          toast.error(`Unsupported file type for ${file.name}. Please choose an image.`)
          return
        }

        const id = makeLocalId()
        const localPreview = URL.createObjectURL(file)
        const attachment: MediaAttachmentState = {
          id,
          kind: "image",
          name: file.name,
          mime: file.type || "image/*",
          size: file.size,
          status: "uploading",
          previewUrl: localPreview,
          localPreviewUrl: localPreview,
        }

        setQuickPostAttachments((previous) => [...previous, attachment])

        uploadFileToMedia(file, "image")
          .then((result) => {
            if (result.status === "failed") {
              setQuickPostAttachments((previous) =>
                previous.map((item) =>
                  item.id === id
                    ? {
                        ...item,
                        status: "error",
                        error: "Upload failed",
                      }
                    : item
                )
              )
              toast.error(`Failed to upload ${file.name}`)
              return
            }

            setQuickPostAttachments((previous) =>
              previous.map((item) =>
                item.id === id
                  ? {
                      ...item,
                      status: "uploaded",
                      uploadId: result.uploadId,
                      attachmentUrl: result.attachmentUrl ?? null,
                      previewUrl: result.attachmentUrl ?? item.previewUrl,
                    }
                  : item
              )
            )
          })
          .catch((error) => {
            const message = error instanceof Error ? error.message : "Failed to upload image"
            setQuickPostAttachments((previous) =>
              previous.map((item) =>
                item.id === id
                  ? {
                      ...item,
                      status: "error",
                      error: message,
                    }
                  : item
              )
            )
            toast.error(message)
          })
      })

      input.value = ""
    },
    []
  )

  const removeQuickAttachment = useCallback((id: string) => {
    setQuickPostAttachments((previous) => {
      const removed = previous.find((item) => item.id === id)
      if (removed?.localPreviewUrl) {
        URL.revokeObjectURL(removed.localPreviewUrl)
      }
      return previous.filter((item) => item.id !== id)
    })
  }, [])

  const handleVideoChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const input = event.target
      const files = input.files
      if (!files || files.length === 0) return

      const file = files[0]
      if (!file.type.startsWith("video/")) {
        toast.error(`Unsupported file type for ${file.name}. Please choose a video.`)
        input.value = ""
        return
      }

      setVideoAttachment((current) => {
        if (current?.localPreviewUrl) {
          URL.revokeObjectURL(current.localPreviewUrl)
        }
        return current
      })

      const id = makeLocalId()
      const localPreview = URL.createObjectURL(file)
      const attachment: MediaAttachmentState = {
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
                : current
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
              : current
          )
        })
        .catch((error) => {
          const message = error instanceof Error ? error.message : "Failed to upload video"
          setVideoAttachment((current) =>
            current && current.id === id ? { ...current, status: "error", error: message } : current
          )
          toast.error(message)
        })

      input.value = ""
    },
    []
  )

  const clearVideo = useCallback(() => {
    setVideoAttachment((current) => {
      if (current?.localPreviewUrl) {
        URL.revokeObjectURL(current.localPreviewUrl)
      }
      return null
    })
    if (videoInputRef.current) {
      videoInputRef.current.value = ""
    }
  }, [])

  const handleArticleCoverChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const input = event.target
      const files = input.files
      if (!files || files.length === 0) return

      const file = files[0]
      if (!file.type.startsWith("image/")) {
        toast.error(`Unsupported file type for ${file.name}. Please choose an image.`)
        input.value = ""
        return
      }

      setArticleCover(file)

      setArticleCoverUpload((current) => {
        if (current?.localPreviewUrl) {
          URL.revokeObjectURL(current.localPreviewUrl)
        }
        return current
      })

      const id = makeLocalId()
      const localPreview = URL.createObjectURL(file)
      const uploadState: MediaAttachmentState = {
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
              current && current.id === id ? { ...current, status: "error", error: "Upload failed" } : current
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
              : current
          )
        })
        .catch((error) => {
          const message = error instanceof Error ? error.message : "Failed to upload cover image"
          setArticleCoverUpload((current) =>
            current && current.id === id ? { ...current, status: "error", error: message } : current
          )
          toast.error(message)
        })

      input.value = ""
    },
    [setArticleCover]
  )

  const clearArticleCover = useCallback(() => {
    setArticleCover(null)
    setArticleCoverUpload((current) => {
      if (current?.localPreviewUrl) {
        URL.revokeObjectURL(current.localPreviewUrl)
      }
      return null
    })
    if (articleCoverInputRef.current) {
      articleCoverInputRef.current.value = ""
    }
  }, [setArticleCover])

  const addPollOption = useCallback(() => {
    setPollOptions((previous) => [...previous, ""])
  }, [])

  const updatePollOption = useCallback((index: number, value: string) => {
    setPollOptions((previous) => previous.map((option, position) => (position === index ? value : option)))
  }, [])

  const removePollOption = useCallback((index: number) => {
    setPollOptions((previous) => {
      if (previous.length <= 2) return previous
      return previous.filter((_, position) => position !== index)
    })
  }, [])

  const setComposerType = useCallback(
    (type: PostType) => {
      if (type === "Article") {
        setAudience(articleAudience)
      } else if (activeType === "Article") {
        setArticleAudience(audience)
      }
      setActiveType(type)
    },
    [activeType, articleAudience, audience, setArticleAudience]
  )

  const openComposerWithType = useCallback(
    (type: PostType) => {
      setComposerType(type)
      setOpen(true)
    },
    [setComposerType]
  )

  const openFullArticleComposer = useCallback(() => {
    setArticleAudience(audience)
    skipResetRef.current = true
    closeComposer()
    router.push(`/compose/article?audience=${encodeURIComponent(audience)}`)
  }, [audience, closeComposer, router, setArticleAudience])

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
        const filledOptions = pollOptions.filter((option) => option.trim().length > 0)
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

  const onPost = useCallback(async () => {
    if (!canPost || isSubmitting) return

    setIsSubmitting(true)

    try {
      switch (activeType) {
        case "QuickPost": {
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
          break
        }
        case "ShortVideo": {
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
          break
        }
        case "Article": {
          if (
            articleCover &&
            (!articleCoverUpload || articleCoverUpload.status !== "uploaded" || !articleCoverUpload.uploadId)
          ) {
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
          break
        }
        case "Poll": {
          const question = pollQuestion.trim()
          const filledOptions = pollOptions.map((option) => option.trim()).filter((option) => option.length > 0)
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
          break
        }
        default:
          toast.error("This post type is not supported yet.")
          setIsSubmitting(false)
          return
      }

      const label = activeTypeMeta?.label ?? "post"
      toast.success(`Shared your ${label}`)
      resetArticleDraft()
      closeComposer()
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to share your post"
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }, [
    canPost,
    isSubmitting,
    activeType,
    quickPostUploadState,
    quickPostText,
    quickPostAttachments,
    createPost,
    audience,
    videoAttachment,
    videoCaption,
    articleCover,
    articleCoverUpload,
    articleTitle,
    articleSummary,
    articleBody,
    articleAudience,
    pollQuestion,
    pollOptions,
    activeTypeMeta?.label,
    resetArticleDraft,
    closeComposer,
  ])

  return {
    open,
    handleOpenChange,
    close: closeComposer,
    openComposerWithType,
    setComposerType,
    activeType,
    activeTypeMeta,
    composerTypes: COMPOSER_TYPES,
    audience,
    setAudience,
    user,
    quickPost: {
      text: quickPostText,
      setText: setQuickPostText,
      attachments: quickPostAttachments,
      uploadState: quickPostUploadState,
      fileInputRef: quickImageInputRef,
      onImagesChange: handleQuickImagesChange,
      removeAttachment: removeQuickAttachment,
    },
    shortVideo: {
      caption: videoCaption,
      setCaption: setVideoCaption,
      attachment: videoAttachment,
      uploadStatus: videoUploadStatus,
      fileInputRef: videoInputRef,
      onVideoChange: handleVideoChange,
      clear: clearVideo,
    },
    article: {
      title: articleTitle,
      summary: articleSummary,
      body: articleBody,
      setTitle: setArticleTitle,
      setSummary: setArticleSummary,
      setBody: setArticleBody,
      audience: articleAudience,
      setAudience: setArticleAudience,
      coverFile: articleCover,
      coverUpload: articleCoverUpload,
      coverDisplayUrl: articleCoverDisplayUrl,
      isCoverUploading: articleCoverIsUploading,
      coverHasError: articleCoverHasError,
      fileInputRef: articleCoverInputRef,
      onCoverChange: handleArticleCoverChange,
      clearCover: clearArticleCover,
      bodyPreviewBlocks: articleBodyPreviewBlocks,
      openFullComposer: openFullArticleComposer,
    },
    poll: {
      question: pollQuestion,
      setQuestion: setPollQuestion,
      options: pollOptions,
      addOption: addPollOption,
      updateOption: updatePollOption,
      removeOption: removePollOption,
    },
    canPost,
    isSubmitting,
    onPost,
    helperText: activeTypeMeta?.helper,
  }
}
