"use client"

import { useMemo, useState } from "react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { Post } from "@/store/posts-store"
import { usePostsStore } from "@/store/posts-store"
import { useAuthStore } from "@/store/auth-store"
import { Paperclip, ThumbsUp, MessageCircle, Send } from "lucide-react"
import { toast } from "sonner"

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
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-medium">
              {(() => {
                const a = (post.authorFirstName || "").trim()
                const b = (post.authorLastName || "").trim()
                const name = [a, b].filter(Boolean).join(" ")
                return name || "Unknown"
              })()}
            </span>
            <span className="text-muted-foreground">• {formatWhen(post.createdAt)}</span>
            <span className="text-muted-foreground">• {post.audience}</span>
            <span className="border text-muted-foreground rounded px-1.5 py-0.5 text-xs">
              {typeLabelMap[post.type] ?? post.type}
            </span>
          </div>
          <div className="mt-2 whitespace-pre-wrap text-sm sm:text-base">
            {post.content}
          </div>
          {post.attachments && post.attachments.length > 0 && (
            <div className="mt-3 space-y-3">
              {post.attachments.filter(a => a.kind !== "file").map((a, idx) => (
                <div key={`${a.url}-${idx}`} className="-mx-3 overflow-hidden sm:-mx-4">
                  {a.kind === "image" ? (
                    <div className="relative aspect-[4/3] w-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={a.url}
                        alt={a.name || "attachment"}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="relative aspect-video w-full">
                      <video
                        src={a.url}
                        controls
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    </div>
                  )}
                </div>
              ))}

              {post.attachments.filter(a => a.kind === "file").map((a, idx) => (
                <div key={`${a.url}-file-${idx}`} className="">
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
                      <span className="text-muted-foreground text-xs truncate max-w-28">
                        {a.mime}
                      </span>
                    )}
                  </a>
                </div>
              ))}
            </div>
          )}

          {/* Footer actions */}
          <div className="border-t mt-3 pt-2">
            <PostActions post={post} />
          </div>
        </div>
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
