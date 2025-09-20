"use client"

import { memo, useCallback, useState } from "react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { CommentPreview } from "@/store/posts-store"
import { usePostsStore } from "@/store/posts-store"
import { Loader2, MessageCircle, Send, ThumbsUp } from "lucide-react"
import { toast } from "sonner"
import { shallow } from "zustand/shallow"

import { CommentThread } from "./comment-thread"
import { formatWhen, getFullName, getInitials } from "./utils"

interface PostActionsProps {
  postId: string
}

export const PostActions = memo(function PostActions({ postId }: PostActionsProps) {
  const [openComments, setOpenComments] = useState(false)
  const [text, setText] = useState("")

  const { post, toggleLike, ensureComments, loadMoreComments, addComment } = usePostsStore(
    useCallback(
      (state) => ({
        post: state.posts.find((p) => p.id === postId),
        toggleLike: state.toggleLike,
        ensureComments: state.ensureComments,
        loadMoreComments: state.loadMoreComments,
        addComment: state.addComment,
      }),
      [postId],
    ),
    shallow,
  )

  const comments = post?.comments ?? []
  const commentsLoading = post?.commentsLoading ?? false
  const canSubmit = text.trim().length > 0
  const resolvedPostId = post?.id
  const hasLoadedComments = Boolean(post?.comments)
  const isFetchingComments = Boolean(post?.commentsLoading)

  const likeLabel = post && post.counters.likes > 0 ? `Like (${post.counters.likes})` : "Like"

  const commentLabel =
    post && post.counters.comments > 0 ? `Comment (${post.counters.comments})` : "Comment"

  const handleToggleComments = useCallback(async () => {
    const next = !openComments
    setOpenComments(next)
    if (next && resolvedPostId && !hasLoadedComments && !isFetchingComments) {
      await ensureComments(resolvedPostId)
    }
  }, [ensureComments, hasLoadedComments, isFetchingComments, openComments, resolvedPostId])

  const handleSubmitComment = useCallback(async () => {
    if (!resolvedPostId || !canSubmit) return
    try {
      await addComment(resolvedPostId, {
        content: text.trim(),
        parentId: null,
      })
      setText("")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to post comment"
      toast.error(message)
    }
  }, [addComment, canSubmit, resolvedPostId, text])

  const handleShare = useCallback(() => {
    toast.success("Share link copied")
  }, [])

  const handleLoadMore = useCallback(async () => {
    if (!resolvedPostId) return
    await loadMoreComments(resolvedPostId)
  }, [loadMoreComments, resolvedPostId])

  if (!post) {
    return null
  }

  return (
    <div>
      <div className="flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="sm"
          className={cn("h-8 px-2", post.viewerState.liked && "text-primary")}
          onClick={() => toggleLike(post.id)}
        >
          <ThumbsUp className="mr-1" /> {likeLabel}
        </Button>
        <Button variant="ghost" size="sm" className="h-8 px-2" onClick={handleToggleComments}>
          <MessageCircle className="mr-1" />
          {commentLabel}
        </Button>
        <Button variant="ghost" size="sm" className="h-8 px-2" onClick={handleShare}>
          <Send className="mr-1" /> Send
        </Button>
      </div>

      {openComments ? (
        <div className="mt-2 space-y-2">
          <div className="flex items-start gap-2">
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Write a comment..."
              rows={2}
              className="bg-background text-foreground placeholder:text-muted-foreground flex-1 resize-y rounded-md border p-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button size="sm" className="self-end" onClick={handleSubmitComment} disabled={!canSubmit}>
              Post
            </Button>
          </div>

          {commentsLoading && comments.length === 0 ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading comments…
            </div>
          ) : null}

          {comments.length > 0 ? <CommentThread postId={post.id} /> : null}

          {!commentsLoading && comments.length === 0 && post.commentPreview.length > 0 ? (
            <CommentPreviewList previews={post.commentPreview} />
          ) : null}

          {post.commentsHasMore ? (
            <Button variant="ghost" size="sm" onClick={handleLoadMore} disabled={commentsLoading}>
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
      ) : null}
    </div>
  )
})

function CommentPreviewList({ previews }: { previews: CommentPreview[] }) {
  return (
    <div className="space-y-3">
      {previews.map((preview) => {
        const authorName = getFullName(preview.author.firstName, preview.author.lastName)
        return (
          <div key={preview.id} className="flex gap-2 text-sm">
            <Avatar className="h-7 w-7">
              <AvatarImage
                src={preview.author.profileImageUrl || undefined}
                alt={authorName}
              />
              <AvatarFallback className="uppercase">
                {getInitials(preview.author.firstName, preview.author.lastName)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">{authorName}</span>
                <span>{formatWhen(preview.createdAt)}</span>
              </div>
              <div className="whitespace-pre-wrap text-sm">{preview.content}</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
