"use client"

import { useEffect, useMemo, useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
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
import type { Post, Comment } from "@/store/posts-store"
import { usePostsStore } from "@/store/posts-store"
import { Loader2, Paperclip, ThumbsUp, MessageCircle, Send } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { PostMediaGallery } from "@/components/post-media-gallery"

function formatWhen(ts: string | number) {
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
  const trimmedContent = (post.content ?? "").trim()
  const shouldClamp = useMemo(() => {
    if (!trimmedContent) return false
    const lineCount = trimmedContent.split(/\r?\n/).length
    return trimmedContent.length > 280 || lineCount > 6
  }, [trimmedContent])

  const articleSection = post.article

  const articleCoverAttachment = useMemo(() => {
    if (post.type !== "Article") return null
    return post.attachments.find((attachment) => attachment.kind === "image") ?? null
  }, [post.attachments, post.type])

  useEffect(() => {
    setExpanded(false)
  }, [post.id])

  const authorName = useMemo(() => {
    const first = (post.author.firstName || "").trim()
    const last = (post.author.lastName || "").trim()
    const combined = [first, last].filter(Boolean).join(" ")
    return combined || "Unknown"
  }, [post.author.firstName, post.author.lastName])

  return (
    <Card className="bg-background border p-3 sm:p-4">
      <div className="flex items-start gap-3">
        <Avatar className="h-9 w-9">
          <AvatarImage
            src={post.author.profileImageUrl || undefined}
            alt={authorName || "Post author avatar"}
          />
          <AvatarFallback className="uppercase">
            {(() => {
              const first = (post.author.firstName || "").trim()
              const last = (post.author.lastName || "").trim()
              if (first || last) return `${first?.[0] ?? ""}${last?.[0] ?? ""}`.toUpperCase() || "U"
              return "U"
            })()}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-medium leading-tight">{authorName}</span>
                <span className="text-muted-foreground">• {post.audience}</span>
                <span className="border text-muted-foreground rounded px-1.5 py-0.5 text-xs">
                  {typeLabelMap[post.type] ?? post.type}
                </span>
              </div>
              <span className="text-xs text-muted-foreground">{formatWhen(post.createdAt)}</span>
            </div>
            {post.type === "Article" && articleSection && (
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm">
                    Read article
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-full sm:w-[40vw] sm:max-w-[40vw] p-0">
                  <SheetHeader className="border-b px-4 py-3">
                    <SheetTitle>{articleSection.title || "Untitled article"}</SheetTitle>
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
                            alt={articleSection.title || "Article cover"}
                            className="h-48 w-full object-cover"
                          />
                        </div>
                      ) : null}
                      {articleSection.summary ? (
                        <p className="text-muted-foreground text-base leading-relaxed">
                          {articleSection.summary}
                        </p>
                      ) : null}
                      <div className="rich-article-content space-y-4">
                        {articleSection.bodyPreview.length > 0 ? (
                          articleSection.bodyPreview.map((block, index) => (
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
          {trimmedContent ? (
            <div
              className={cn(
                "mt-2 whitespace-pre-wrap text-sm sm:text-base",
                !expanded && shouldClamp && "line-clamp-6",
              )}
            >
              {post.content}
            </div>
          ) : null}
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
      {post.attachments.length > 0 && (
        <div className="mt-3 space-y-2">
          <PostMediaGallery attachments={post.attachments.filter((a) => a.kind !== "file")} />

          {post.attachments
            .filter((a) => a.kind === "file")
            .map((a) => (
              <div key={`${a.id}-file`}>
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

      <div className="border-t pt-2">
        <PostActions postId={post.id} />
      </div>
    </Card>
  )
}

function PostActions({ postId }: { postId: string }) {
  const [openComments, setOpenComments] = useState(false)
  const [text, setText] = useState("")
  const post = usePostsStore((s) => s.posts.find((p) => p.id === postId))
  const toggleLike = usePostsStore((s) => s.toggleLike)
  const ensureComments = usePostsStore((s) => s.ensureComments)
  const loadMoreComments = usePostsStore((s) => s.loadMoreComments)
  const addComment = usePostsStore((s) => s.addComment)

  if (!post) return null

  const comments = post.comments ?? []
  const commentsLoading = post.commentsLoading ?? false
  const canSubmit = text.trim().length > 0

  async function onToggleComments() {
    const next = !openComments
    setOpenComments(next)
    if (next && !post.comments && !post.commentsLoading) {
      await ensureComments(post.id)
    }
  }

  async function submitComment() {
    if (!canSubmit) return
    try {
      await addComment(post.id, {
        content: text.trim(),
        parentId: null,
      })
      setText("")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to post comment"
      toast.error(message)
    }
  }

  function onSend() {
    toast.success("Share link copied")
  }

  const liked = post.viewerState.liked
  const likeLabel = post.counters.likes > 0 ? `Like (${post.counters.likes})` : "Like"
  const commentLabel = post.counters.comments > 0 ? `Comment (${post.counters.comments})` : "Comment"

  return (
    <div>
      <div className="flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="sm"
          className={cn("h-8 px-2", liked && "text-primary")}
          onClick={() => toggleLike(post.id)}
        >
          <ThumbsUp className="mr-1" /> {likeLabel}
        </Button>
        <Button variant="ghost" size="sm" className="h-8 px-2" onClick={onToggleComments}>
          <MessageCircle className="mr-1" />
          {commentLabel}
        </Button>
        <Button variant="ghost" size="sm" className="h-8 px-2" onClick={onSend}>
          <Send className="mr-1" /> Send
        </Button>
      </div>

      {openComments && (
        <div className="mt-2 space-y-2">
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

          {commentsLoading && comments.length === 0 ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading comments…
            </div>
          ) : null}

          {comments.length > 0 ? (
            <div className="space-y-3">
              <CommentThread postId={post.id} />
            </div>
          ) : null}

          {!commentsLoading && comments.length === 0 && post.commentPreview.length > 0 ? (
            <div className="space-y-3">
              {post.commentPreview.map((preview) => (
                <div key={preview.id} className="flex gap-2 text-sm">
                  <Avatar className="h-7 w-7">
                    <AvatarImage
                      src={preview.author.profileImageUrl || undefined}
                      alt={`${preview.author.firstName} ${preview.author.lastName}`}
                    />
                    <AvatarFallback className="uppercase">
                      {`${preview.author.firstName?.[0] ?? ""}${preview.author.lastName?.[0] ?? ""}`.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {[preview.author.firstName, preview.author.lastName].filter(Boolean).join(" ")}
                      </span>
                      <span>{formatWhen(preview.createdAt)}</span>
                    </div>
                    <div className="whitespace-pre-wrap text-sm">{preview.content}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {post.commentsHasMore ? (
            <Button variant="ghost" size="sm" onClick={() => loadMoreComments(post.id)} disabled={commentsLoading}>
              {commentsLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading more…
                </>
              ) : (
                "Load more comments"
              )}
            </Button>
          ) : null}
        </div>
      )}
    </div>
  )
}

function CommentThread({ postId }: { postId: string }) {
  const post = usePostsStore((s) => s.posts.find((p) => p.id === postId))
  const comments = post?.comments

  const byParent = useMemo(() => {
    const list = comments ?? []
    const map = new Map<string | null, Comment[]>()
    for (const comment of list) {
      const key = comment.parentId
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(comment)
    }
    return map
  }, [comments])

  return (
    <div className="space-y-3">
      {(byParent.get(null) || []).map((c) => (
        <CommentNode key={c.id} comment={c} byParent={byParent} depth={0} />
      ))}
    </div>
  )
}

function CommentNode({
  comment,
  byParent,
  depth,
}: {
  comment: Comment
  byParent: Map<string | null, Comment[]>
  depth: number
}) {
  const addComment = usePostsStore((s) => s.addComment)
  const [showReply, setShowReply] = useState(false)
  const [text, setText] = useState("")
  const [liked, setLiked] = useState(false)
  const [likes, setLikes] = useState(0)

  const children = byParent.get(comment.id) || []
  const canSubmit = text.trim().length > 0

  async function submit() {
    if (!canSubmit) return
    try {
      await addComment(comment.postId, {
        content: text.trim(),
        parentId: comment.id,
      })
      setText("")
      setShowReply(false)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to post reply"
      toast.error(message)
    }
  }

  function onLike() {
    setLiked((v) => !v)
    setLikes((n) => (liked ? Math.max(0, n - 1) : n + 1))
  }

  const authorName = useMemo(() => {
    const first = (comment.author.firstName || "").trim()
    const last = (comment.author.lastName || "").trim()
    const combined = [first, last].filter(Boolean).join(" ")
    return combined || "Unknown"
  }, [comment.author.firstName, comment.author.lastName])

  return (
    <div className="space-y-2">
      <div className="relative">
        {depth > 0 && (
          <span className="pointer-events-none absolute -left-6 top-5 h-px w-6 bg-border" />
        )}
        <div className="flex items-start gap-2">
          <Avatar className="h-7 w-7">
            <AvatarImage
              src={comment.author.profileImageUrl || undefined}
              alt={authorName}
            />
            <AvatarFallback className="uppercase">
              {(() => {
                const first = (comment.author.firstName || "").trim()
                const last = (comment.author.lastName || "").trim()
                if (first || last) return `${first?.[0] ?? ""}${last?.[0] ?? ""}`.toUpperCase() || "U"
                return "U"
              })()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">{authorName}</span>
              <span>{formatWhen(comment.createdAt)}</span>
            </div>
            <div className="whitespace-pre-wrap text-sm">{comment.content}</div>
            <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
              <button type="button" onClick={onLike} className={cn(liked && "text-primary") }>
                {liked ? `Liked (${likes})` : "Like"}
              </button>
              <button type="button" onClick={() => setShowReply((v) => !v)}>
                Reply
              </button>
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
        <div className="ml-6 space-y-2">
          {children.map((child) => (
            <CommentNode key={child.id} comment={child} byParent={byParent} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  )
}
