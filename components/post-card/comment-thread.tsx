"use client"

import { memo, useCallback, useMemo, useState } from "react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Comment } from "@/store/posts-store"
import { usePostsStore } from "@/store/posts-store"
import { toast } from "sonner"

import { formatWhen, getCommentChildrenMap, getFullName, getInitials } from "./utils"

interface CommentThreadProps {
  postId: string
}

export const CommentThread = memo(function CommentThread({ postId }: CommentThreadProps) {
  const comments = usePostsStore(
    useCallback((state) => state.posts.find((p) => p.id === postId)?.comments, [postId]),
  )

  const byParent = useMemo(() => getCommentChildrenMap(comments), [comments])
  const rootComments = byParent.get(null) ?? []

  if (rootComments.length === 0) {
    return null
  }

  return (
    <div className="space-y-3">
      {rootComments.map((comment) => (
        <CommentNode key={comment.id} comment={comment} byParent={byParent} depth={0} />
      ))}
    </div>
  )
})

interface CommentNodeProps {
  comment: Comment
  byParent: Map<string | null, Comment[]>
  depth: number
}

const CommentNode = memo(function CommentNode({ comment, byParent, depth }: CommentNodeProps) {
  const addComment = usePostsStore((state) => state.addComment)
  const [showReply, setShowReply] = useState(false)
  const [text, setText] = useState("")
  const [liked, setLiked] = useState(false)
  const [likes, setLikes] = useState(0)

  const children = byParent.get(comment.id) ?? []
  const canSubmit = text.trim().length > 0

  const authorName = useMemo(
    () => getFullName(comment.author.firstName, comment.author.lastName),
    [comment.author.firstName, comment.author.lastName],
  )

  const handleSubmit = useCallback(async () => {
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
  }, [addComment, canSubmit, comment.id, comment.postId, text])

  const handleToggleLike = useCallback(() => {
    setLiked((previous) => {
      setLikes((count) => (previous ? Math.max(0, count - 1) : count + 1))
      return !previous
    })
  }, [])

  return (
    <div className="space-y-2">
      <div className="relative">
        {depth > 0 ? <span className="pointer-events-none absolute -left-6 top-5 h-px w-6 bg-border" /> : null}
        <div className="flex items-start gap-2">
          <Avatar className="h-7 w-7">
            <AvatarImage src={comment.author.profileImageUrl || undefined} alt={authorName} />
            <AvatarFallback className="uppercase">
              {getInitials(comment.author.firstName, comment.author.lastName)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">{authorName}</span>
              <span>{formatWhen(comment.createdAt)}</span>
            </div>
            <div className="whitespace-pre-wrap text-sm">{comment.content}</div>
            <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
              <button type="button" onClick={handleToggleLike} className={cn(liked && "text-primary")}>
                {liked ? `Liked (${likes})` : "Like"}
              </button>
              <button type="button" onClick={() => setShowReply((value) => !value)}>
                Reply
              </button>
            </div>
            {showReply ? (
              <div className="mt-2 flex items-start gap-2">
                <textarea
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  placeholder="Write a reply..."
                  rows={2}
                  className="bg-background text-foreground placeholder:text-muted-foreground flex-1 resize-y rounded-md border p-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <Button size="sm" className="self-end" onClick={handleSubmit} disabled={!canSubmit}>
                  Reply
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
      {children.length > 0 ? (
        <div className="ml-6 space-y-2">
          {children.map((child) => (
            <CommentNode key={child.id} comment={child} byParent={byParent} depth={depth + 1} />
          ))}
        </div>
      ) : null}
    </div>
  )
})
