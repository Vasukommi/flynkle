"use client"

import { memo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { BasicLexicalEditor } from "@/components/basic-lexical-editor"
import type { Audience } from "@/store/posts-store"
import {
  Loader2,
  Video as VideoIcon,
  X,
  Image as ImageIcon,
  Plus,
  Maximize2,
} from "lucide-react"

import type {
  ArticleComposerState,
  PollComposerState,
  QuickPostComposerState,
  ShortVideoComposerState,
} from "./use-create-post-composer-state"

interface QuickPostFormProps {
  state: QuickPostComposerState
}

export const QuickPostForm = memo(function QuickPostForm({ state }: QuickPostFormProps) {
  const { text, setText, attachments, fileInputRef, onImagesChange, removeAttachment } = state

  return (
    <div className="space-y-3">
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Write a short update..."
        className="bg-transparent text-foreground placeholder:text-muted-foreground min-h-32 w-full resize-y rounded-md border border-input px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
      />
      {attachments.length > 0 && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {attachments.map((attachment) => (
            <div key={attachment.id} className="group relative overflow-hidden rounded-md border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={attachment.previewUrl} alt={attachment.name} className="h-32 w-full object-cover" />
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
                onClick={() => removeAttachment(attachment.id)}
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
        <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
          <ImageIcon className="mr-2 h-4 w-4" /> Add images
        </Button>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={onImagesChange}
      />
    </div>
  )
})

interface ShortVideoFormProps {
  state: ShortVideoComposerState
}

export const ShortVideoForm = memo(function ShortVideoForm({ state }: ShortVideoFormProps) {
  const { caption, setCaption, attachment, uploadStatus, fileInputRef, onVideoChange, clear } = state

  return (
    <div className="space-y-3">
      <textarea
        value={caption}
        onChange={(event) => setCaption(event.target.value)}
        placeholder="Add a caption (optional)..."
        className="bg-transparent text-foreground placeholder:text-muted-foreground min-h-24 w-full resize-y rounded-md border border-input px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
      />
      <div className="rounded-md border border-dashed p-4 text-center">
        {attachment ? (
          <div className="relative">
            <video src={attachment.previewUrl} controls className="h-48 w-full rounded-md object-cover" />
            <div className="absolute inset-0 flex items-center justify-center">
              {uploadStatus === "uploading" && (
                <div className="bg-background/70 text-foreground flex h-full w-full items-center justify-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span className="text-xs font-medium">Uploading…</span>
                </div>
              )}
              {uploadStatus === "error" && (
                <div className="bg-destructive/80 text-destructive-foreground flex h-full w-full items-center justify-center px-4 text-center text-xs font-medium">
                  {attachment.error || "Upload failed"}
                </div>
              )}
            </div>
            <Button
              type="button"
              size="icon"
              variant="secondary"
              className="absolute right-2 top-2"
              onClick={clear}
              title="Remove video"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-muted-foreground hover:text-foreground flex w-full flex-col items-center gap-2"
          >
            <VideoIcon className="h-10 w-10" />
            <span className="text-sm font-medium">Upload a short video</span>
            <span className="text-xs">MP4 or MOV, under 90 seconds</span>
          </button>
        )}
      </div>
      <input ref={fileInputRef} type="file" accept="video/*" className="hidden" onChange={onVideoChange} />
    </div>
  )
})

interface ArticleComposerFormProps {
  state: ArticleComposerState
  fallbackAudience: Audience
}

export const ArticleComposerForm = memo(function ArticleComposerForm({
  state,
  fallbackAudience,
}: ArticleComposerFormProps) {
  const {
    title,
    summary,
    body,
    setTitle,
    setSummary,
    setBody,
    audience,
    coverUpload,
    coverDisplayUrl,
    isCoverUploading,
    coverHasError,
    fileInputRef,
    onCoverChange,
    clearCover,
    bodyPreviewBlocks,
    openFullComposer,
  } = state

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="text-sm font-medium uppercase tracking-wide text-muted-foreground">Long-form article</div>
          <p className="text-sm text-muted-foreground">Expand for a focused writing workspace when you need more room.</p>
        </div>
        <div className="flex items-center gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button type="button" variant="outline" size="sm">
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
                  {coverDisplayUrl ? (
                    <div className="relative overflow-hidden rounded-md border">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={coverDisplayUrl} alt={coverUpload?.name ?? "Article cover"} className="h-48 w-full object-cover" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        {isCoverUploading && (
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
                    <div className="space-y-1">
                      <h1 className="text-2xl font-semibold">{title.trim() || "Untitled article"}</h1>
                      {summary.trim() ? <p className="text-muted-foreground text-base">{summary}</p> : null}
                    </div>
                    <div className="text-sm text-muted-foreground">Audience: {audience || fallbackAudience}</div>
                  </div>
                  <div className="rich-article-content space-y-4">
                    {bodyPreviewBlocks.length > 0 ? (
                      bodyPreviewBlocks.map((blockLines, blockIndex) => (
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
                      <p className="text-sm text-muted-foreground">Start writing to see your article preview here.</p>
                    )}
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
          <Button type="button" variant="outline" size="sm" onClick={openFullComposer}>
            <Maximize2 className="mr-2 h-4 w-4" /> Open full editor
          </Button>
        </div>
      </div>
      <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Headline" />
      <textarea
        value={summary}
        onChange={(event) => setSummary(event.target.value)}
        placeholder="Add a short summary (optional)"
        className="bg-transparent text-foreground placeholder:text-muted-foreground min-h-20 w-full resize-y rounded-md border border-input px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
      />
      <BasicLexicalEditor initialValue={body} onChange={setBody} placeholder="Begin writing your article..." />
      <div className="space-y-2">
        <div className="text-sm font-medium">Cover image</div>
        {coverDisplayUrl ? (
          <div className="relative overflow-hidden rounded-md border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={coverDisplayUrl} alt={coverUpload?.name ?? "Article cover"} className="h-40 w-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center">
              {isCoverUploading && (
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
              className="absolute right-2 top-2"
              onClick={clearCover}
              title="Remove cover"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
            <ImageIcon className="mr-2 h-4 w-4" /> Add cover image
          </Button>
        )}
      </div>
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onCoverChange} />
    </div>
  )
})

interface PollComposerFormProps {
  state: PollComposerState
}

export const PollComposerForm = memo(function PollComposerForm({ state }: PollComposerFormProps) {
  const { question, setQuestion, options, updateOption, removeOption, addOption } = state

  return (
    <div className="space-y-3">
      <Input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask a question" />
      <div className="space-y-2">
        {options.map((option, index) => (
          <div key={`poll-${index}`} className="flex items-center gap-2">
            <Input
              value={option}
              onChange={(event) => updateOption(index, event.target.value)}
              placeholder={`Option ${index + 1}`}
            />
            {options.length > 2 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeOption(index)}
                title="Remove option"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        ))}
      </div>
      {options.length < 4 && (
        <Button type="button" variant="ghost" size="sm" onClick={addOption}>
          <Plus className="mr-2 h-4 w-4" /> Add option
        </Button>
      )}
    </div>
  )
})
