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
import type { Audience, AttachmentKind, PostType } from "@/store/posts-store"
import { useArticleDraftStore } from "@/store/article-draft-store"
import { cn } from "@/lib/utils"
import { BasicLexicalEditor } from "@/components/basic-lexical-editor"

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
  const [quickPostImages, setQuickPostImages] = useState<File[]>([])

  const [videoFile, setVideoFile] = useState<File | null>(null)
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

  const quickImageInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)
  const articleCoverInputRef = useRef<HTMLInputElement>(null)
  const skipResetRef = useRef(false)

  const quickImagePreviews = useMemo(() => {
    return quickPostImages.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }))
  }, [quickPostImages])

  const activeTypeMeta = useMemo(
    () => composerTypes.find((config) => config.type === activeType),
    [activeType]
  )

  useEffect(() => {
    return () => {
      quickImagePreviews.forEach((preview) => URL.revokeObjectURL(preview.url))
    }
  }, [quickImagePreviews])

  const videoPreview = useMemo(() => {
    if (!videoFile) return null
    return URL.createObjectURL(videoFile)
  }, [videoFile])

  useEffect(() => {
    if (!videoPreview) return
    return () => URL.revokeObjectURL(videoPreview)
  }, [videoPreview])

  const articleCoverPreview = useMemo(() => {
    if (!articleCover) return null
    return URL.createObjectURL(articleCover)
  }, [articleCover])

  useEffect(() => {
    if (!articleCoverPreview) return
    return () => URL.revokeObjectURL(articleCoverPreview)
  }, [articleCoverPreview])

  const articleBodyPreviewBlocks = useMemo(() => {
    const trimmed = articleBody.trim()
    if (!trimmed) return [] as string[][]
    return trimmed.split(/\n{2,}/).map((block) => block.trim().split(/\n/))
  }, [articleBody])

  const canPost = useMemo(() => {
    switch (activeType) {
      case "QuickPost":
        return quickPostText.trim().length > 0 || quickPostImages.length > 0
      case "ShortVideo":
        return Boolean(videoFile)
      case "Article":
        return articleTitle.trim().length > 0 && articleBody.trim().length > 0
      case "Poll":
        const filledOptions = pollOptions.filter((opt) => opt.trim().length > 0)
        return pollQuestion.trim().length > 0 && filledOptions.length >= 2
      default:
        return false
    }
  }, [activeType, quickPostText, quickPostImages, videoFile, articleTitle, articleBody, pollQuestion, pollOptions])

  const { user } = useAuthStore()
  const createPost = usePostsStore((s) => s.createPost)

  function resetComposer() {
    setQuickPostText("")
    setQuickPostImages([])
    setVideoFile(null)
    setVideoCaption("")
    resetArticleDraft()
    setPollQuestion("")
    setPollOptions(["", ""])
    setActiveType("QuickPost")
    if (quickImageInputRef.current) quickImageInputRef.current.value = ""
    if (videoInputRef.current) videoInputRef.current.value = ""
    if (articleCoverInputRef.current) articleCoverInputRef.current.value = ""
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
    setQuickPostImages((prev) => [...prev, ...Array.from(files)])
    event.target.value = ""
  }

  function handleVideoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = event.target.files
    if (!files || files.length === 0) return
    setVideoFile(files[0])
    event.target.value = ""
  }

  function clearVideo() {
    setVideoFile(null)
    if (videoInputRef.current) {
      videoInputRef.current.value = ""
    }
  }

  function handleArticleCoverChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = event.target.files
    if (!files || files.length === 0) return
    setArticleCover(files[0])
    event.target.value = ""
  }

  function clearArticleCover() {
    setArticleCover(null)
    if (articleCoverInputRef.current) {
      articleCoverInputRef.current.value = ""
    }
  }

  function removeQuickImage(index: number) {
    setQuickPostImages((prev) => prev.filter((_, i) => i !== index))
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

  function onPost() {
    if (!canPost) return

    let content = ""
    const attachments: {
      url: string
      kind: AttachmentKind
      name?: string
      mime?: string
    }[] = []

    if (activeType === "QuickPost") {
      content = quickPostText.trim()
      quickPostImages.forEach((file) => {
        attachments.push({
          url: URL.createObjectURL(file),
          kind: "image",
          name: file.name,
          mime: file.type,
        })
      })
    } else if (activeType === "ShortVideo") {
      content = videoCaption.trim()
      if (videoFile) {
        attachments.push({
          url: URL.createObjectURL(videoFile),
          kind: "video",
          name: videoFile.name,
          mime: videoFile.type,
        })
      }
    } else if (activeType === "Article") {
      const title = articleTitle.trim()
      const summary = articleSummary.trim()
      const body = articleBody.trim()
      const pieces = [title]
      if (summary) pieces.push(summary)
      if (body) pieces.push(body)
      content = pieces.join("\n\n")
      if (articleCover) {
        attachments.push({
          url: URL.createObjectURL(articleCover),
          kind: "image",
          name: articleCover.name,
          mime: articleCover.type,
        })
      }
    } else if (activeType === "Poll") {
      const filledOptions = pollOptions.filter((opt) => opt.trim().length > 0)
      const lines = [pollQuestion.trim(), ""]
      filledOptions.forEach((option, index) => {
        lines.push(`${index + 1}. ${option.trim()}`)
      })
      content = lines.join("\n")
    }

    const post = createPost({
      authorId: user?.id ?? null,
      authorFirstName: user?.first_name ?? null,
      authorLastName: user?.last_name ?? null,
      content,
      type: activeType,
      audience: activeType === "Article" ? articleAudience : audience,
      attachments,
    })

    const label = activeTypeMeta?.label ?? "post"
    toast.success(`Shared your ${label}`)
    resetArticleDraft()
    handleOpenChange(false)
    return post
  }

  return (
    <div className="w-full">
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <Card className="bg-background border p-2 sm:p-3">
          <div className="flex items-center gap-2.5">
            <Avatar className="h-8 w-8">
              <AvatarImage src="/avatars/shadcn.jpg" alt="You" />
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
                  <AvatarImage src="/avatars/shadcn.jpg" alt="You" />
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
                    {quickImagePreviews.length > 0 && (
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {quickImagePreviews.map((preview, index) => (
                          <div key={`${preview.file.name}-${index}`} className="group relative overflow-hidden rounded-md border">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={preview.url} alt={preview.file.name} className="h-32 w-full object-cover" />
                            <button
                              type="button"
                              onClick={() => removeQuickImage(index)}
                              className="bg-background/80 text-foreground absolute right-1 top-1 hidden rounded-full p-1 shadow-sm transition group-hover:flex"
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
                      {videoFile && videoPreview ? (
                        <div className="relative">
                          <video src={videoPreview} controls className="h-48 w-full rounded-md object-cover" />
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
                                {articleCover && articleCoverPreview ? (
                                  <div className="overflow-hidden rounded-md border">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={articleCoverPreview}
                                      alt={articleCover.name}
                                      className="h-48 w-full object-cover"
                                    />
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
                      {articleCover && articleCoverPreview ? (
                        <div className="relative overflow-hidden rounded-md border">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={articleCoverPreview} alt={articleCover.name} className="h-40 w-full object-cover" />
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
                <Button onClick={onPost} disabled={!canPost}>
                  Post
                </Button>
              </div>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
