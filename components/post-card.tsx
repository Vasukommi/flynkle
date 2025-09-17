"use client"

import { useEffect, useMemo, useState } from "react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import type { Post } from "@/store/posts-store"
import { usePostsStore } from "@/store/posts-store"
import { useAuthStore } from "@/store/auth-store"
import { Paperclip, ThumbsUp, MessageCircle, Send } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { PostMediaGallery } from "@/components/post-media-gallery"

function formatWhen(ts: number) {
  const d = new Date(ts)
  return d.toLocaleString()
}

const typeLabelMap: Record<Post["type"], string> = {
  QuickPost: "Quick post",
  ShortVideo: "Short video",
  Article: "Article",
  Poll: "Poll",
}

export function PostCard({ post }: { post: Post }) {
  const [expanded, setExpanded] = useState(false)
  const trimmedContent = post.content.trim()
  const shouldClamp = useMemo(() => {
    if (!trimmedContent) return false
    const lineCount = trimmedContent.split(/\r?\n/).length
    return trimmedContent.length > 280 || lineCount > 6
  }, [trimmedContent])

  const articlePreview = useMemo(() => {
    if (post.type !== "Article") return null
    const content = trimmedContent
    if (!content) {
      return {
        title: "Untitled article",
        summary: "",
        bodyBlocks: [] as string[],
      }
    }
    const delimiter = "\n\n"
    const firstBreak = content.indexOf(delimiter)
    if (firstBreak === -1) {
      return {
        title: content.trim() || "Untitled article",
        summary: "",
        bodyBlocks: [],
      }
    }
    const title = content.slice(0, firstBreak).trim() || "Untitled article"
    const remainder = content.slice(firstBreak + delimiter.length)
    const secondBreak = remainder.indexOf(delimiter)
    let summary = ""
    let body = remainder
    if (secondBreak !== -1) {
      summary = remainder.slice(0, secondBreak).trim()
      body = remainder.slice(secondBreak + delimiter.length)
    }
    body = body.trim()
    const bodyBlocks = body ? body.split(/\n{2,}/).map((block) => block.trim()).filter(Boolean) : []
    return {
      title,
      summary,
      bodyBlocks,
    }
  }, [post.type, trimmedContent])

  const articleCoverAttachment = useMemo(() => {
    if (post.type !== "Article") return null
    return post.attachments?.find((attachment) => attachment.kind === "image") ?? null
  }, [post.attachments, post.type])

  useEffect(() => {
    setExpanded(false)
  }, [post.id])

  return (
    <Card className="bg-background border p-3 sm:p-4">
      <div className="flex items-start gap-3">
        <Avatar className="h-9 w-9">
          <AvatarFallback className="uppercase">
            {(() => {
              const a = (post.authorFirstName || "").trim()
              const b = (post.authorLastName || "").trim()
              if (a || b) return `${a?.[0] ?? ""}${b?.[0] ?? ""}`.toUpperCase() || "U"
              return "U"
            })()}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-medium leading-tight">
                  {(() => {
                    const a = (post.authorFirstName || "").trim()
                    const b = (post.authorLastName || "").trim()
                    const name = [a, b].filter(Boolean).join(" ")
                    return name || "Unknown"
                  })()}
                </span>
                <span className="text-muted-foreground">• {post.audience}</span>
                <span className="border text-muted-foreground rounded px-1.5 py-0.5 text-xs">
                  {typeLabelMap[post.type] ?? post.type}
                </span>
              </div>
              <span className="text-xs text-muted-foreground">{formatWhen(post.createdAt)}</span>
            </div>
            {post.type === "Article" && articlePreview && (
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm">
                    Read article
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-full sm:w-[40vw] sm:max-w-[40vw] p-0">
                  <SheetHeader className="border-b px-4 py-3">
                    <SheetTitle>{articlePreview.title}</SheetTitle>
                    <SheetDescription>
                      Preview the full article without leaving your feed.
                    </SheetDescription>
                  </SheetHeader>
                  <div className="flex-1 overflow-y-auto px-4 pb-6">
                    <div className="space-y-6">
                      {articleCoverAttachment ? (
                        <div className="overflow-hidden rounded-md border">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={articleCoverAttachment.url}
                            alt={articlePreview.title}
                            className="h-48 w-full object-cover"
                          />
                        </div>
                      ) : null}
                      {articlePreview.summary ? (
                        <p className="text-muted-foreground text-base leading-relaxed">
                          {articlePreview.summary}
                        </p>
                      ) : null}
                      <div className="rich-article-content space-y-4">
                        {articlePreview.bodyBlocks.length > 0 ? (
                          articlePreview.bodyBlocks.map((block, index) => (
                            <p key={`article-body-${post.id}-${index}`} className="text-base leading-relaxed">
                              {block.split(/\n/).map((line, lineIndex, lines) => (
                                <span key={`article-body-${post.id}-${index}-${lineIndex}`}>
                                  {line}
                                  {lineIndex < lines.length - 1 && <br />}
                                </span>
                              ))}
                            </p>
                          ))
                        ) : (
                          <p className="text-sm text-muted-foreground">
                            This article has not added body content yet.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            )}
          </div>
          <div
            className={cn(
              "mt-2 whitespace-pre-wrap text-sm sm:text-base",
              !expanded && shouldClamp && "line-clamp-6",
            )}
          >
            {post.content}
          </div>
          {shouldClamp && (
            <Button
              variant="link"
              size="sm"
              className="mt-1 h-auto px-0"
              onClick={() => setExpanded((prev) => !prev)}
            >
              {expanded ? "Show less" : "Show more"}
            </Button>
          )}
        </div>
      </div>
      {post.attachments && post.attachments.length > 0 && (
        <div className="space-y-2">
          <PostMediaGallery attachments={post.attachments.filter((a) => a.kind !== "file")} />

          {post.attachments
            .filter((a) => a.kind === "file")
            .map((a, idx) => (
              <div key={`${a.url}-file-${idx}`}>
                <a
                  href={a.url}
                  download={a.name || true}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-accent/40 text-foreground border-accent/60 flex items-center gap-3 rounded-md border px-3 py-2 text-sm"
                >
                  <Paperclip className="opacity-70" />
                  <div className="min-w-0 flex-1 truncate">
                    {a.name || "Attachment"}
                  </div>
                  {a.mime && (
                    <span className="max-w-28 truncate text-muted-foreground text-xs">
                      {a.mime}
                    </span>
                  )}
                </a>
              </div>
            ))}
        </div>
      )}

      {/* Footer actions */}
      <div className="border-t pt-2">
        <PostActions post={post} />
      </div>
    </Card>
  )
}

function PostActions({ post }: { post: Post }) {
  const [liked, setLiked] = useState(false)
  const [likes, setLikes] = useState(0)
  const [openComments, setOpenComments] = useState(false)
  const [text, setText] = useState("")
  const addComment = usePostsStore((s) => s.addComment)
  const { user } = useAuthStore()
  const comments = post.comments ?? []
  const canSubmit = useMemo(() => text.trim().length > 0, [text])

  function onLike() {
    setLiked((v) => !v)
    setLikes((n) => (liked ? Math.max(0, n - 1) : n + 1))
  }

  function onComment() {
    setOpenComments((v) => !v)
  }

  function onSend() {
    toast.success("Share link copied")
  }

  function submitComment() {
    if (!canSubmit) return
    addComment(post.id, {
      authorId: user?.id ?? null,
      authorFirstName: user?.first_name ?? null,
      authorLastName: user?.last_name ?? null,
      content: text.trim(),
    })
    setText("")
  }

  return (
    <div>
      <div className="flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="sm"
          className={`h-8 px-2 ${liked ? "text-primary" : ""}`}
          onClick={onLike}
        >
          <ThumbsUp className="mr-1" /> {likes > 0 ? `Like (${likes})` : "Like"}
        </Button>
        <Button variant="ghost" size="sm" className="h-8 px-2" onClick={onComment}>
          <MessageCircle className="mr-1" />
          {comments.length > 0 ? `Comment (${comments.length})` : "Comment"}
        </Button>
        <Button variant="ghost" size="sm" className="h-8 px-2" onClick={onSend}>
          <Send className="mr-1" /> Send
        </Button>
      </div>

      {openComments && (
        <div className="mt-2 space-y-2">
          {/* Top-level input */}
          <div className="flex items-start gap-2">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a comment..."
              rows={2}
              className="bg-background text-foreground placeholder:text-muted-foreground flex-1 resize-y rounded-md border p-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button size="sm" className="self-end" onClick={submitComment} disabled={!canSubmit}>
              Post
            </Button>
          </div>

          {/* Nested thread */}
          {comments.length > 0 && (
            <div className="space-y-3">
              <CommentThread postId={post.id} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function CommentThread({ postId }: { postId: string }) {
  const posts = usePostsStore((s) => s.posts)
  const post = posts.find((p) => p.id === postId)
  const comments = post?.comments ?? []

  const byParent = useMemo(() => {
    const map = new Map<string | undefined, typeof comments>()
    for (const c of comments) {
      const k = c.parentId
      if (!map.has(k)) map.set(k, [])
      map.get(k)!.push(c)
    }
    return map
  }, [comments])

  return (
    <div className="space-y-3">
      {(byParent.get(undefined) || []).map((c) => (
        <CommentNode key={c.id} comment={c} byParent={byParent} depth={0} />)
      )}
    </div>
  )
}

function CommentNode({
  comment,
  byParent,
  depth,
}: {
  comment: NonNullable<Post["comments"]>[number]
  byParent: Map<string | undefined, NonNullable<Post["comments"]>>
  depth: number
}) {
  const { user } = useAuthStore()
  const addComment = usePostsStore((s) => s.addComment)
  const [showReply, setShowReply] = useState(false)
  const [text, setText] = useState("")
  const [liked, setLiked] = useState(false)
  const [likes, setLikes] = useState(0)

  const children = byParent.get(comment.id) || []
  const canSubmit = text.trim().length > 0

  function submit() {
    if (!canSubmit) return
    addComment(comment.postId, {
      authorId: user?.id ?? null,
      authorFirstName: user?.first_name ?? null,
      authorLastName: user?.last_name ?? null,
      content: text.trim(),
      parentId: comment.id,
    })
    setText("")
    setShowReply(false)
  }

  function onLike() {
    setLiked((v) => !v)
    setLikes((n) => (liked ? Math.max(0, n - 1) : n + 1))
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        {depth > 0 && (
          <span className="pointer-events-none absolute -left-6 top-5 h-px w-6 bg-border" />
        )}
        <div className="flex items-start gap-2">
          <Avatar className="h-7 w-7">
            <AvatarFallback className="uppercase">
              {(() => {
                const a = (comment.authorFirstName || "").trim()
                const b = (comment.authorLastName || "").trim()
                if (a || b) return `${a?.[0] ?? ""}${b?.[0] ?? ""}`.toUpperCase() || "U"
                return "U"
              })()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 rounded-md bg-muted/40 p-2">
            <div className="text-xs font-medium">
              {(() => {
                const a = (comment.authorFirstName || "").trim()
                const b = (comment.authorLastName || "").trim()
                const name = [a, b].filter(Boolean).join(" _ ")
                return name || "Unknown"
              })()}
            </div>
            <div className="text-sm whitespace-pre-wrap">{comment.content}</div>
            <div className="mt-1 flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                className={`h-7 px-2 text-xs ${liked ? "text-primary" : ""}`}
                onClick={onLike}
              >
                <ThumbsUp className="mr-1 size-3.5" />
                {likes > 0 ? `Like (${likes})` : "Like"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => setShowReply((v) => !v)}
              >
                Reply
              </Button>
            </div>
            {showReply && (
              <div className="mt-2 flex items-start gap-2">
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Write a reply..."
                  rows={2}
                  className="bg-background text-foreground placeholder:text-muted-foreground flex-1 resize-y rounded-md border p-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <Button size="sm" className="self-end" onClick={submit} disabled={!canSubmit}>
                  Reply
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {children.length > 0 && (
        <div className="ml-6 border-l pl-3 space-y-3">
          {children.map((child) => (
            <CommentNode key={child.id} comment={child} byParent={byParent} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  )
}
