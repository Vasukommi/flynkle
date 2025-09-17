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
import { useAuthStore } from "@/store/auth-store"
import { usePostsStore } from "@/store/posts-store"
import type { Audience, AttachmentKind } from "@/store/posts-store"
import { useArticleDraftStore } from "@/store/article-draft-store"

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

  const { user } = useAuthStore()
  const createPost = usePostsStore((s) => s.createPost)

  const articleCoverInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const audienceParam = searchParams.get("audience")
    if (audienceParam === "Anyone" || audienceParam === "Connections") {
      setArticleAudience(audienceParam as Audience)
    }
  }, [searchParams, setArticleAudience])

  const articleCoverPreview = useMemo(() => {
    if (!articleCover) return null
    return URL.createObjectURL(articleCover)
  }, [articleCover])

  const articleBodyPreviewBlocks = useMemo(() => {
    const trimmed = articleBody.trim()
    if (!trimmed) return [] as string[][]
    return trimmed.split(/\n{2,}/).map((block) => block.trim().split(/\n/))
  }, [articleBody])

  useEffect(() => {
    if (!articleCoverPreview) return
    return () => {
      URL.revokeObjectURL(articleCoverPreview)
    }
  }, [articleCoverPreview])

  const canPublish = useMemo(() => {
    return articleTitle.trim().length > 0 && articleBody.trim().length > 0
  }, [articleTitle, articleBody])

  function clearArticleCover() {
    setArticleCover(null)
    if (articleCoverInputRef.current) {
      articleCoverInputRef.current.value = ""
    }
  }

  async function handlePublish() {
    if (!canPublish || isPublishing) return

    setIsPublishing(true)
    try {
      const title = articleTitle.trim()
      const summary = articleSummary.trim()
      const body = articleBody.trim()

      const pieces = [title]
      if (summary) pieces.push(summary)
      if (body) pieces.push(body)
      const content = pieces.join("\n\n")

      const attachments: {
        url: string
        kind: AttachmentKind
        name?: string
        mime?: string
      }[] = []

      if (articleCover) {
        attachments.push({
          url: URL.createObjectURL(articleCover),
          kind: "image",
          name: articleCover.name,
          mime: articleCover.type,
        })
      }

      createPost({
        authorId: user?.id ?? null,
        authorFirstName: user?.first_name ?? null,
        authorLastName: user?.last_name ?? null,
        content,
        type: "Article",
        audience,
        attachments,
      })

      toast.success("Shared your article")
      resetArticleDraft()
      router.push("/feed")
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
                  {articleCover && articleCoverPreview ? (
                    <div className="overflow-hidden rounded-md border">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={articleCoverPreview} alt={articleCover.name} className="h-48 w-full object-cover" />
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
            {articleCover && articleCoverPreview ? (
              <div className="relative overflow-hidden rounded-lg border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={articleCoverPreview} alt={articleCover.name} className="h-60 w-full object-cover" />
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
              setArticleCover(files[0])
              event.target.value = ""
            }}
          />
        </div>
      </main>
    </div>
  )
}
