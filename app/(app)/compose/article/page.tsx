"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import {
  ArrowLeft,
  Globe,
  Image as ImageIcon,
  Loader2,
  Users,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { BasicLexicalEditor } from "@/components/basic-lexical-editor"
import { uploadFileToMedia } from "@/lib/media-upload"
import type { MediaAttachmentState } from "@/types/media"
import { usePostsStore } from "@/store/posts-store"
import type { Audience } from "@/store/posts-store"
import { useArticleDraftStore } from "@/store/article-draft-store"

function makeLocalId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export default function ArticleComposePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPublishing, setIsPublishing] = useState(false)

  const articleTitle = useArticleDraftStore((s) => s.draft.title)
  const articleSummary = useArticleDraftStore((s) => s.draft.summary)
  const articleBody = useArticleDraftStore((s) => s.draft.body)
  const articleCover = useArticleDraftStore((s) => s.draft.coverFile)
  const audience = useArticleDraftStore((s) => s.draft.audience)

  const setArticleTitle = useArticleDraftStore((s) => s.setTitle)
  const setArticleSummary = useArticleDraftStore((s) => s.setSummary)
  const setArticleBody = useArticleDraftStore((s) => s.setBody)
  const setArticleCover = useArticleDraftStore((s) => s.setCoverFile)
  const setArticleAudience = useArticleDraftStore((s) => s.setAudience)
  const resetArticleDraft = useArticleDraftStore((s) => s.reset)

  const createPost = usePostsStore((s) => s.createPost)

  const articleCoverInputRef = useRef<HTMLInputElement>(null)
  const [coverUpload, setCoverUpload] = useState<MediaAttachmentState | null>(null)
  const [coverPreview, setCoverPreview] = useState<string | null>(null)

  useEffect(() => {
    const audienceParam = searchParams.get("audience")
    if (audienceParam === "Anyone" || audienceParam === "Connections") {
      setArticleAudience(audienceParam as Audience)
    }
  }, [searchParams, setArticleAudience])

  const articleBodyPreviewBlocks = useMemo(() => {
    const trimmed = articleBody.trim()
    if (!trimmed) return [] as string[][]
    return trimmed.split(/\n{2,}/).map((block) => block.trim().split(/\n/))
  }, [articleBody])

  useEffect(() => {
    if (!articleCover) {
      setCoverPreview(null)
      setCoverUpload((current) => {
        if (current?.localPreviewUrl) URL.revokeObjectURL(current.localPreviewUrl)
        return null
      })
      return
    }

    const previewUrl = URL.createObjectURL(articleCover)
    setCoverPreview(previewUrl)

    const uploadId = makeLocalId()
    setCoverUpload({
      id: uploadId,
      kind: "image",
      name: articleCover.name,
      mime: articleCover.type || "image/*",
      size: articleCover.size,
      status: "uploading",
      previewUrl,
      localPreviewUrl: previewUrl,
    })

    uploadFileToMedia(articleCover, "image")
      .then((result) => {
        if (result.status === "failed") {
          setCoverUpload((current) =>
            current && current.id === uploadId
              ? { ...current, status: "error", error: "Upload failed" }
              : current,
          )
          toast.error(`Failed to upload ${articleCover.name}`)
          return
        }
        setCoverUpload((current) =>
          current && current.id === uploadId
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
        setCoverUpload((current) =>
          current && current.id === uploadId ? { ...current, status: "error", error: message } : current,
        )
        toast.error(message)
      })

    return () => {
      URL.revokeObjectURL(previewUrl)
    }
  }, [articleCover])

  const canPublish = useMemo(() => {
    const hasContent = articleTitle.trim().length > 0 && articleBody.trim().length > 0
    if (!hasContent) return false
    if (!articleCover) return true
    return coverUpload?.status === "uploaded"
  }, [articleTitle, articleBody, articleCover, coverUpload])

  const coverDisplayUrl = coverUpload?.previewUrl ?? coverPreview
  const coverIsUploading = coverUpload?.status === "uploading"
  const coverHasError = coverUpload?.status === "error"

  function clearArticleCover() {
    setArticleCover(null)
    setCoverUpload((current) => {
      if (current?.localPreviewUrl) URL.revokeObjectURL(current.localPreviewUrl)
      return null
    })
    setCoverPreview(null)
    if (articleCoverInputRef.current) {
      articleCoverInputRef.current.value = ""
    }
  }

  async function handlePublish() {
    if (!canPublish || isPublishing) return

    if (articleCover && (!coverUpload || coverUpload.status !== "uploaded" || !coverUpload.uploadId)) {
      toast.info("Please wait for the cover upload to finish")
      return
    }

    setIsPublishing(true)
    try {
      const title = articleTitle.trim()
      const summary = articleSummary.trim()
      const body = articleBody.trim()

      const pieces = [title]
      if (summary) pieces.push(summary)
      if (body) pieces.push(body)
      const content = pieces.join("\n\n")

      await createPost({
        type: "Article",
        audience,
        content,
        attachments:
          coverUpload?.uploadId
            ? [
                {
                  upload_id: coverUpload.uploadId,
                  kind: "image" as const,
                  name: coverUpload.name,
                  mime: coverUpload.mime,
                },
              ]
            : [],
        metadata: {
          article: {
            title,
            summary: summary || null,
            body,
          },
        },
      })

      toast.success("Shared your article")
      resetArticleDraft()
      router.push("/feed")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to publish article"
      toast.error(message)
    } finally {
      setIsPublishing(false)
    }
  }

  function handleDiscard() {
    resetArticleDraft()
    toast.info("Article draft discarded")
    router.push("/feed")
  }

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between gap-4 border-b bg-background px-6 py-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          <div>
            <h1 className="text-xl font-semibold">Write an article</h1>
            <p className="text-sm text-muted-foreground">
              Give your research network the full story with headlines, summaries, and rich text.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                {audience === "Anyone" ? <Globe className="h-4 w-4 opacity-80" /> : <Users className="h-4 w-4 opacity-80" />}
                {audience}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Choose audience</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setArticleAudience("Anyone")}>
                <Globe className="h-4 w-4" /> Anyone
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setArticleAudience("Connections")}>
                <Users className="h-4 w-4" /> Connections
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm">
                Preview
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:w-[40vw] sm:max-w-[40vw] p-0">
              <SheetHeader className="border-b px-4 py-3">
                <SheetTitle>Article preview</SheetTitle>
                <SheetDescription>
                  Review your headline, summary, audience, and story before publishing.
                </SheetDescription>
              </SheetHeader>
              <div className="flex-1 overflow-y-auto px-4 pb-6">
                <div className="space-y-6">
                  {coverDisplayUrl ? (
                    <div className="relative overflow-hidden rounded-md border">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={coverDisplayUrl}
                        alt={articleCover?.name ?? "Article cover"}
                        className="h-48 w-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        {coverIsUploading && (
                          <div className="bg-background/70 text-foreground flex h-full w-full items-center justify-center gap-2">
                            <Loader2 className="h-5 w-5 animate-spin" />
                            <span className="text-xs font-medium">Uploading…</span>
                          </div>
                        )}
                        {coverHasError && (
                          <div className="bg-destructive/80 text-destructive-foreground flex h-full w-full items-center justify-center px-4 text-center text-xs font-medium">
                            {coverUpload?.error || "Upload failed"}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : null}
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <h1 className="text-3xl font-semibold">
                        {articleTitle.trim() || "Untitled article"}
                      </h1>
                      {articleSummary.trim() ? (
                        <p className="text-muted-foreground text-base leading-relaxed">
                          {articleSummary}
                        </p>
                      ) : null}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Audience: {audience}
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
                        Start writing your article to see a live preview here.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
          <Button variant="ghost" size="sm" onClick={handleDiscard}>
            Discard
          </Button>
          <Button onClick={handlePublish} disabled={!canPublish || isPublishing}>
            {isPublishing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Publish
          </Button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-6 py-8">
          <section className="space-y-4">
            <Input
              value={articleTitle}
              onChange={(event) => setArticleTitle(event.target.value)}
              placeholder="Add a compelling headline"
              className="text-2xl font-semibold"
            />
            <textarea
              value={articleSummary}
              onChange={(event) => setArticleSummary(event.target.value)}
              placeholder="Write a short summary to hook readers (optional)"
              className="bg-transparent text-foreground placeholder:text-muted-foreground min-h-24 w-full resize-y rounded-md border border-dashed border-input px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
            />
            <BasicLexicalEditor
              initialValue={articleBody}
              onChange={setArticleBody}
              placeholder="Share your insights, findings, and narratives here..."
              className="min-h-[400px]"
            />
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-muted-foreground">Cover image</h2>
              <Button variant="outline" size="sm" onClick={() => articleCoverInputRef.current?.click()}>
                <ImageIcon className="mr-2 h-4 w-4" /> {articleCover ? "Change" : "Upload"} cover
              </Button>
            </div>
            {coverDisplayUrl ? (
              <div className="relative overflow-hidden rounded-lg border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={coverDisplayUrl} alt={articleCover?.name ?? "Article cover"} className="h-60 w-full object-cover" />
                <div className="absolute inset-0 flex items-center justify-center">
                  {coverIsUploading && (
                    <div className="bg-background/70 text-foreground flex h-full w-full items-center justify-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span className="text-xs font-medium">Uploading…</span>
                    </div>
                  )}
                  {coverHasError && (
                    <div className="bg-destructive/80 text-destructive-foreground flex h-full w-full items-center justify-center px-4 text-center text-xs font-medium">
                      {coverUpload?.error || "Upload failed"}
                    </div>
                  )}
                </div>
                <Button
                  type="button"
                  size="icon"
                  variant="secondary"
                  className="absolute right-3 top-3"
                  onClick={clearArticleCover}
                  title="Remove cover"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="border-input/70 flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-6 py-16 text-center text-muted-foreground">
                <ImageIcon className="h-10 w-10" />
                <p className="max-w-md text-sm">
                  Upload an optional hero image to draw attention to your article. High resolution landscape
                  photos work best.
                </p>
                <Button variant="outline" size="sm" onClick={() => articleCoverInputRef.current?.click()}>
                  Select image
                </Button>
              </div>
            )}
          </section>

          <input
            ref={articleCoverInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              const files = event.target.files
              if (!files || files.length === 0) return
              const file = files[0]
              if (!file.type.startsWith("image/")) {
                toast.error("Please choose an image file")
                event.target.value = ""
                return
              }
              setCoverUpload((current) => {
                if (current?.localPreviewUrl) URL.revokeObjectURL(current.localPreviewUrl)
                return null
              })
              setArticleCover(file)
              event.target.value = ""
            }}
          />
        </div>
      </main>
    </div>
  )
}
