"use client"

import { memo, useCallback, useMemo, useState } from "react"
import {
  Heart,
  Reply,
  MoreHorizontal,
  Flag,
  Edit,
  Trash2,
  Clock,
  Loader2
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
    return (
      <div className="text-center py-8 text-muted-foreground">
        <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-muted flex items-center justify-center">
          <Reply className="h-8 w-8" />
        </div>
        <p className="text-sm">No comments yet</p>
        <p className="text-xs">Be the first to start the discussion</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {rootComments.map((comment) => (
        <CommentNode
          key={comment.id}
          comment={comment}
          byParent={byParent}
          depth={0}
        />
      ))}
    </div>
  )
})

interface CommentNodeProps {
  comment: Comment
  byParent: Map<string | null, Comment[]>
  depth: number
}

const CommentNode = memo(function CommentNode({
  comment,
  byParent,
  depth
}: CommentNodeProps) {
  const addComment = usePostsStore((state) => state.addComment)
  const [showReply, setShowReply] = useState(false)
  const [text, setText] = useState("")
  const [liked, setLiked] = useState(comment.viewerState?.liked || false)
  const [likes, setLikes] = useState(comment.metrics?.likes || 0)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const children = byParent.get(comment.id) ?? []
  const canSubmit = text.trim().length > 0 && text.trim().length <= 500
  const hasChildren = children.length > 0
  const maxDepth = 3

  const authorName = useMemo(
    () => getFullName(comment.author.firstName, comment.author.lastName),
    [comment.author.firstName, comment.author.lastName],
  )

  const handleSubmit = useCallback(async () => {
    if (!canSubmit || isSubmitting) return

    setIsSubmitting(true)
    try {
      await addComment(comment.postId, {
        content: text.trim(),
        parentId: comment.id,
      })
      setText("")
      setShowReply(false)
      toast.success("Reply posted!")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to post reply"
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }, [addComment, canSubmit, comment.id, comment.postId, text, isSubmitting])

  const handleToggleLike = useCallback(() => {
    setLiked((previous) => {
      const newLiked = !previous
      setLikes((count) => newLiked ? count + 1 : Math.max(0, count - 1))
      toast.success(newLiked ? "Comment liked!" : "Like removed", { duration: 1000 })
      return newLiked
    })
  }, [])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      handleSubmit()
    }
  }, [handleSubmit])

  return (
    <div className="group">
      <div
        className={cn(
          "flex items-start gap-3 pb-4",
          depth > 0 && "ml-8 border-l-2 border-border/30 pl-4"
        )}
      >
        <Avatar className={cn(
          "flex-shrink-0",
          depth === 0 ? "h-10 w-10" : "h-8 w-8"
        )}>
          <AvatarImage src={comment.author.profileImageUrl || undefined} alt={authorName} />
          <AvatarFallback className="bg-muted text-muted-foreground text-sm font-medium">
            {getInitials(comment.author.firstName, comment.author.lastName)}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-sm text-foreground">
              {authorName}
            </span>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatWhen(comment.createdAt)}
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive">
                  <Flag className="h-4 w-4 mr-2" />
                  Report
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="text-sm text-foreground mb-3 leading-relaxed">
            {comment.content}
          </div>

          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleToggleLike}
              className={cn(
                "h-8 px-3 gap-2",
                liked && "text-red-600"
              )}
            >
              <Heart className={cn("h-4 w-4", liked && "fill-current")} />
              <span className="text-xs">
                {likes > 0 ? likes : "Like"}
              </span>
            </Button>

            {depth < maxDepth && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowReply(!showReply)}
                className="h-8 px-3 gap-2"
              >
                <Reply className="h-4 w-4" />
                <span className="text-xs">Reply</span>
              </Button>
            )}

            {hasChildren && (
              <span className="text-xs text-muted-foreground">
                {children.length} {children.length === 1 ? 'reply' : 'replies'}
              </span>
            )}
          </div>

          {showReply && (
            <div className="mt-4 p-3 border rounded-lg bg-muted/20">
              <div className="flex gap-3">
                <Avatar className="h-8 w-8 flex-shrink-0">
                  <AvatarFallback className="text-xs">You</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={`Reply to ${authorName}...`}
                    rows={3}
                    maxLength={500}
                    className="w-full resize-none border-0 bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none"
                  />
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-muted-foreground">
                      {text.length}/500
                    </span>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setShowReply(false)
                          setText("")
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={handleSubmit}
                        disabled={!canSubmit || isSubmitting}
                      >
                        {isSubmitting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          "Reply"
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {hasChildren && depth < maxDepth && (
        <div className="space-y-4">
          {children.map((child) => (
            <CommentNode
              key={child.id}
              comment={child}
              byParent={byParent}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  )
})
