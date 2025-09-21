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
  Eye,
  Save,
  Clock,
  FileText,
  Tag,
  Share2,
  Settings2,
  BookOpen,
  Lightbulb,
  Target,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Camera,
  Upload,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { BasicLexicalEditor } from "@/components/basic-lexical-editor"
import { uploadFileToMedia } from "@/lib/media-upload"
import type { MediaAttachmentState } from "@/types/media"
import { usePostsStore } from "@/store/posts-store"
import type { Audience } from "@/store/posts-store"
import { useArticleDraftStore } from "@/store/article-draft-store"
import { cn } from "@/lib/utils"

function makeLocalId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

// Enhanced writing analytics
function useWritingMetrics(title: string, summary: string, body: string) {
  return useMemo(() => {
    const titleWords = title.trim().split(/\s+/).filter(Boolean).length
    const summaryWords = summary.trim().split(/\s+/).filter(Boolean).length
    const bodyWords = body.trim().split(/\s+/).filter(Boolean).length
    const totalWords = titleWords + summaryWords + bodyWords

    const readingTime = Math.max(1, Math.ceil(totalWords / 200))
    const completeness = Math.min(100, (totalWords / 800) * 100) // Target: 800 words

    return {
      titleWords,
      summaryWords,
      bodyWords,
      totalWords,
      readingTime,
      completeness,
      hasTitle: title.trim().length > 0,
      hasSummary: summary.trim().length > 0,
      hasBody: body.trim().length > 0,
    }
  }, [title, summary, body])
}

// Enhanced writing tips component
function WritingTips({ metrics }: { metrics: ReturnType<typeof useWritingMetrics> }) {
  const tips = useMemo(() => {
    const suggestions = []

    if (!metrics.hasTitle) {
      suggestions.push({
        type: "error" as const,
        icon: AlertCircle,
        text: "Add a compelling headline to grab readers' attention",
        priority: 1
      })
    } else if (metrics.titleWords < 3) {
      suggestions.push({
        type: "warning" as const,
        icon: Lightbulb,
        text: "Consider a longer, more descriptive headline",
        priority: 2
      })
    }

    if (!metrics.hasSummary && metrics.hasBody) {
      suggestions.push({
        type: "info" as const,
        icon: Target,
        text: "Add a summary to help readers understand your article's value",
        priority: 2
      })
    }

    if (metrics.totalWords < 200) {
      suggestions.push({
        type: "warning" as const,
        icon: FileText,
        text: "Consider expanding your content for better engagement",
        priority: 3
      })
    } else if (metrics.totalWords > 2000) {
      suggestions.push({
        type: "info" as const,
        icon: BookOpen,
        text: "Long articles work well - consider breaking into sections",
        priority: 3
      })
    }

    return suggestions.sort((a, b) => a.priority - b.priority).slice(0, 3)
  }, [metrics])

  if (tips.length === 0) return null

  return (
    <Card className="border-0 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-blue-600" />
          Writing Tips
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-2">
        {tips.map((tip, index) => (
          <div key={index} className="flex items-start gap-2 text-sm">
            <tip.icon className={cn(
              "h-3 w-3 mt-0.5 flex-shrink-0",
              tip.type === "error" && "text-red-500",
              tip.type === "warning" && "text-amber-500",
              tip.type === "info" && "text-blue-500"
            )} />
            <span className="text-muted-foreground">{tip.text}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

// Enhanced progress indicator
function ArticleProgress({ metrics, hasCover }: {
  metrics: ReturnType<typeof useWritingMetrics>
  hasCover: boolean
}) {
  const steps = [
    { label: "Title", completed: metrics.hasTitle, required: true },
    { label: "Content", completed: metrics.hasBody, required: true },
    { label: "Summary", completed: metrics.hasSummary, required: false },
    { label: "Cover", completed: hasCover, required: false },
  ]

  const completedRequired = steps.filter(s => s.required && s.completed).length
  const totalRequired = steps.filter(s => s.required).length
  const completedOptional = steps.filter(s => !s.required && s.completed).length
  const totalOptional = steps.filter(s => !s.required).length

  const progress = (completedRequired / totalRequired) * 70 + (completedOptional / totalOptional) * 30

  return (
    <Card className="border-0 bg-muted/30">
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium">Article Progress</h4>
            <span className="text-xs text-muted-foreground">{Math.round(progress)}%</span>
          </div>

          <Progress value={progress} className="h-2" />

          <div className="grid grid-cols-2 gap-2">
            {steps.map((step) => (
              <div key={step.label} className="flex items-center gap-2 text-xs">
                <div className={cn(
                  "w-2 h-2 rounded-full",
                  step.completed ? "bg-green-500" : step.required ? "bg-gray-300" : "bg-gray-200"
                )} />
                <span className={cn(
                  step.completed ? "text-foreground" : "text-muted-foreground"
                )}>
                  {step.label}
                  {step.required && !step.completed && " *"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function ArticleComposePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPublishing, setIsPublishing] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true)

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

  const metrics = useWritingMetrics(articleTitle, articleSummary, articleBody)

  // Auto-save functionality
  useEffect(() => {
    if (!autoSaveEnabled) return

    const timer = setTimeout(() => {
      if (metrics.hasTitle || metrics.hasBody || metrics.hasSummary) {
        setLastSaved(new Date())
        // In a real app, you'd save to local storage or server here
      }
    }, 2000)

    return () => clearTimeout(timer)
  }, [articleTitle, articleBody, articleSummary, autoSaveEnabled, metrics])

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

      toast.success("Article published successfully!", {
        description: "Your research article is now live and visible to your audience.",
      })
      resetArticleDraft()
      router.push("/feed")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to publish article"
      toast.error("Failed to publish", {
        description: message,
      })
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
    <TooltipProvider>
      <div className="flex h-full flex-col bg-gradient-to-b from-background to-muted/20">
        {/* Enhanced Header */}
        <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
          <div className="flex items-center justify-between gap-4 px-6 py-4">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={() => router.back()}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FileText className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold">Write Article</h1>
                  <p className="text-xs text-muted-foreground">
                    Share your research insights with the community
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Auto-save indicator */}
              {lastSaved && autoSaveEnabled && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <CheckCircle2 className="h-3 w-3 text-green-600" />
                  <span>Saved {lastSaved.toLocaleTimeString()}</span>
                </div>
              )}

              {/* Writing metrics */}
              <div className="hidden sm:flex items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <FileText className="h-3 w-3" />
                  {metrics.totalWords} words
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {metrics.readingTime} min read
                </div>
              </div>

              <Separator orientation="vertical" className="h-6" />

              {/* Audience Selector */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    {audience === "Anyone" ?
                      <Globe className="h-4 w-4" /> :
                      <Users className="h-4 w-4" />
                    }
                    {audience}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>Choose audience</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => setArticleAudience("Anyone")}>
                    <Globe className="h-4 w-4 mr-2" />
                    <div className="flex flex-col">
                      <span>Anyone</span>
                      <span className="text-xs text-muted-foreground">Public article</span>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setArticleAudience("Connections")}>
                    <Users className="h-4 w-4 mr-2" />
                    <div className="flex flex-col">
                      <span>Connections</span>
                      <span className="text-xs text-muted-foreground">Your network only</span>
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Preview */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Eye className="h-4 w-4" />
                    Preview
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-full sm:w-[600px] sm:max-w-[600px] p-0">
                  <SheetHeader className="border-b px-6 py-4 bg-muted/30">
                    <div className="flex items-center gap-2">
                      <Eye className="h-5 w-5 text-primary" />
                      <div>
                        <SheetTitle>Article Preview</SheetTitle>
                        <SheetDescription>
                          See how your article will appear to readers
                        </SheetDescription>
                      </div>
                    </div>
                  </SheetHeader>

                  <div className="flex-1 overflow-y-auto">
                    <div className="p-6 space-y-8 max-w-none prose prose-slate dark:prose-invert">
                      {/* Cover Image */}
                      {coverDisplayUrl && (
                        <div className="relative overflow-hidden rounded-xl border shadow-sm">
                          <img
                            src={coverDisplayUrl}
                            alt={articleCover?.name ?? "Article cover"}
                            className="w-full h-64 object-cover"
                          />
                          {(coverIsUploading || coverHasError) && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm">
                              {coverIsUploading && (
                                <div className="bg-background/90 rounded-lg px-4 py-2 flex items-center gap-2">
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                  <span className="text-sm font-medium">Processing...</span>
                                </div>
                              )}
                              {coverHasError && (
                                <div className="bg-destructive/90 text-destructive-foreground rounded-lg px-4 py-2">
                                  <span className="text-sm font-medium">Upload failed</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Article Content */}
                      <div className="space-y-6">
                        <div className="space-y-4">
                          <h1 className="text-4xl font-bold tracking-tight">
                            {articleTitle.trim() || "Your Article Title"}
                          </h1>

                          {articleSummary.trim() && (
                            <div className="text-xl text-muted-foreground leading-relaxed border-l-4 border-primary/20 pl-4">
                              {articleSummary}
                            </div>
                          )}

                          <div className="flex items-center gap-4 text-sm text-muted-foreground pt-2">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {new Date().toLocaleDateString()}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {metrics.readingTime} min read
                            </div>
                            <Badge variant="outline">
                              {audience === "Anyone" ? "Public" : "Network"}
                            </Badge>
                          </div>
                        </div>

                        <Separator />

                        <div className="space-y-6">
                          {articleBodyPreviewBlocks.length > 0 ? (
                            articleBodyPreviewBlocks.map((blockLines, blockIndex) => (
                              <p key={`preview-block-${blockIndex}`} className="text-lg leading-relaxed">
                                {blockLines.map((line, lineIndex) => (
                                  <span key={`preview-line-${blockIndex}-${lineIndex}`}>
                                    {line}
                                    {lineIndex < blockLines.length - 1 && <br />}
                                  </span>
                                ))}
                              </p>
                            ))
                          ) : (
                            <div className="text-center py-12 text-muted-foreground">
                              <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                              <p>Start writing to see your content preview</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>

              <Separator orientation="vertical" className="h-6" />

              <Button variant="ghost" size="sm" onClick={handleDiscard}>
                Discard
              </Button>

              <Button
                onClick={handlePublish}
                disabled={!canPublish || isPublishing}
                className="gap-2"
              >
                {isPublishing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" />
                    Publish
                  </>
                )}
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-hidden">
          <div className="h-full flex max-w-7xl mx-auto">
            {/* Main Editor */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-8 space-y-8">
                {/* Title Section */}
                <div className="space-y-4">
                  <Input
                    value={articleTitle}
                    onChange={(event) => setArticleTitle(event.target.value)}
                    placeholder="Write a compelling headline that captures your research..."
                    className="text-3xl font-bold border-0 px-0 py-4 placeholder:text-muted-foreground/40 focus-visible:ring-0 bg-transparent resize-none"
                  />

                  <textarea
                    value={articleSummary}
                    onChange={(event) => setArticleSummary(event.target.value)}
                    placeholder="Add an engaging summary to hook your readers and explain the value of your article..."
                    className="w-full resize-none border-0 bg-transparent px-0 py-3 text-lg text-muted-foreground placeholder:text-muted-foreground/40 focus-visible:outline-none min-h-[80px]"
                    rows={3}
                  />
                </div>

                <Separator className="my-8" />

                {/* Enhanced Editor */}
                <div className="space-y-6">
                  <BasicLexicalEditor
                    initialValue={articleBody}
                    onChange={setArticleBody}
                    placeholder="Share your research insights, methodology, findings, and conclusions. Use headings, lists, and formatting to make your content engaging and easy to read..."
                    className="min-h-[500px]"
                    showStats={false}
                    researchMode={true}
                    autoSave={autoSaveEnabled}
                  />
                </div>

                {/* Cover Image Section */}
                <Card className="border-dashed border-2">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Camera className="h-5 w-5 text-primary" />
                        <CardTitle className="text-lg">Cover Image</CardTitle>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => articleCoverInputRef.current?.click()}
                        className="gap-2"
                      >
                        <Upload className="h-4 w-4" />
                        {articleCover ? "Change" : "Upload"} Image
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {coverDisplayUrl ? (
                      <div className="relative overflow-hidden rounded-lg border bg-muted">
                        <img
                          src={coverDisplayUrl}
                          alt={articleCover?.name ?? "Article cover"}
                          className="w-full h-72 object-cover"
                        />

                        {(coverIsUploading || coverHasError) && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                            {coverIsUploading && (
                              <div className="bg-background/90 rounded-lg px-4 py-3 flex items-center gap-2 shadow-lg">
                                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                                <span className="text-sm font-medium">Processing image...</span>
                              </div>
                            )}
                            {coverHasError && (
                              <div className="bg-destructive/90 text-destructive-foreground rounded-lg px-4 py-3 shadow-lg">
                                <div className="flex items-center gap-2">
                                  <AlertCircle className="h-4 w-4" />
                                  <span className="text-sm font-medium">Upload failed</span>
                                </div>
                                <p className="text-xs mt-1">{coverUpload?.error}</p>
                              </div>
                            )}
                          </div>
                        )}

                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              type="button"
                              size="icon"
                              variant="secondary"
                              className="absolute right-3 top-3 shadow-lg"
                              onClick={clearArticleCover}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Remove cover image</TooltipContent>
                        </Tooltip>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
                        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                          <ImageIcon className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="font-medium">Add a cover image</h3>
                          <p className="text-sm text-muted-foreground max-w-md">
                            Upload a high-quality image to make your article more engaging.
                            Landscape photos work best (recommended: 1200x630px).
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          onClick={() => articleCoverInputRef.current?.click()}
                          className="gap-2"
                        >
                          <Upload className="h-4 w-4" />
                          Select Image
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Enhanced Sidebar */}
            <div className="w-80 border-l bg-muted/20 overflow-y-auto">
              <div className="p-6 space-y-6">
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold">Writing Assistant</h2>

                  <Tabs defaultValue="progress" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="progress" className="text-xs">Progress</TabsTrigger>
                      <TabsTrigger value="tips" className="text-xs">Tips</TabsTrigger>
                    </TabsList>

                    <TabsContent value="progress" className="space-y-4 mt-4">
                      <ArticleProgress metrics={metrics} hasCover={!!articleCover} />

                      <Card className="border-0 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20">
                        <CardContent className="p-4">
                          <div className="space-y-3">
                            <h4 className="text-sm font-medium flex items-center gap-2">
                              <Target className="h-4 w-4 text-green-600" />
                              Writing Metrics
                            </h4>

                            <div className="grid grid-cols-2 gap-3 text-sm">
                              <div className="space-y-1">
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Words</span>
                                  <span className="font-medium">{metrics.totalWords}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Reading</span>
                                  <span className="font-medium">{metrics.readingTime}m</span>
                                </div>
                              </div>

                              <div className="space-y-1">
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Title</span>
                                  <span className="font-medium">{metrics.titleWords}w</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Summary</span>
                                  <span className="font-medium">{metrics.summaryWords}w</span>
                                </div>
                              </div>
                            </div>

                            <div className="pt-2">
                              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                                <span>Completeness</span>
                                <span>{Math.round(metrics.completeness)}%</span>
                              </div>
                              <Progress value={metrics.completeness} className="h-1.5" />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="tips" className="space-y-4 mt-4">
                      <WritingTips metrics={metrics} />

                      <Card className="border-0 bg-muted/50">
                        <CardContent className="p-4">
                          <h4 className="text-sm font-medium mb-3">Research Writing Tips</h4>
                          <ul className="space-y-2 text-sm text-muted-foreground">
                            <li className="flex items-start gap-2">
                              <div className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                              Start with a clear hypothesis or research question
                            </li>
                            <li className="flex items-start gap-2">
                              <div className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                              Use headings to structure your methodology
                            </li>
                            <li className="flex items-start gap-2">
                              <div className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                              Include data visualizations when relevant
                            </li>
                            <li className="flex items-start gap-2">
                              <div className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                              Conclude with implications for future research
                            </li>
                          </ul>
                        </CardContent>
                      </Card>
                    </TabsContent>
                  </Tabs>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Hidden file input */}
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
              toast.error("Please select an image file")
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
    </TooltipProvider>
  )
}
