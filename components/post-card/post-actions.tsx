"use client"

import { memo, useCallback, useEffect, useMemo, useState } from "react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { CommentPreview } from "@/store/posts-store"
import { usePostsStore } from "@/store/posts-store"
import { Loader2, MessageCircle, Send, ThumbsUp } from "lucide-react"
import { toast } from "sonner"
import { CommentThread } from "./comment-thread"
import { formatWhen, getFullName, getInitials } from "./utils"

interface PostActionsProps {
  postId: string
}

type PostsStoreState = ReturnType<typeof usePostsStore.getState>

const selectToggleLike = (state: PostsStoreState) => state.toggleLike
const selectEnsureComments = (state: PostsStoreState) => state.ensureComments
const selectLoadMoreComments = (state: PostsStoreState) => state.loadMoreComments
const selectAddComment = (state: PostsStoreState) => state.addComment

const makePostSelector = (postId: string) =>
  (state: PostsStoreState) => state.posts.find((p) => p.id === postId)

export const PostActions = memo(function PostActions({ postId }: PostActionsProps) {
  const [openComments, setOpenComments] = useState(false)
  const [text, setText] = useState("")

  const postSelector = useMemo(() => makePostSelector(postId), [postId])
  const post = usePostsStore(postSelector)

  const toggleLike = usePostsStore(selectToggleLike)
  const ensureComments = usePostsStore(selectEnsureComments)
  const loadMoreComments = usePostsStore(selectLoadMoreComments)
  const addComment = usePostsStore(selectAddComment)

  const trimmedText = useMemo(() => text.trim(), [text])
  const canSubmit = trimmedText.length > 0

  const resolvedPostId = post?.id ?? null
  const commentsLoading = post?.commentsLoading ?? false
  const hasLoadedComments = post?.comments !== undefined

  useEffect(() => {
    if (!openComments || !resolvedPostId || hasLoadedComments || commentsLoading) {
      return
    }
    void ensureComments(resolvedPostId)
  }, [openComments, resolvedPostId, hasLoadedComments, commentsLoading, ensureComments])

  const handleToggleComments = useCallback(() => {
    setOpenComments((value) => !value)
  }, [])

  const handleToggleLike = useCallback(() => {
    if (!resolvedPostId) return
    void toggleLike(resolvedPostId)
  }, [resolvedPostId, toggleLike])

  const handleSubmitComment = useCallback(async () => {
    if (!resolvedPostId || !canSubmit) return
    try {
      await addComment(resolvedPostId, {
        content: trimmedText,
        parentId: null,
      })
      setText("")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to post comment"
      toast.error(message)
    }
  }, [addComment, canSubmit, resolvedPostId, trimmedText])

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

  const comments = post.comments ?? []
  const likeLabel = post.counters.likes > 0 ? `Like (${post.counters.likes})` : "Like"
  const commentLabel =
    post.counters.comments > 0 ? `Comment (${post.counters.comments})` : "Comment"
  const commentPreview = post.commentPreview

  return (
    <div>
      <div className="flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="sm"
          className={cn("h-8 px-2", post.viewerState.liked && "text-primary")}
          onClick={handleToggleLike}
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

          {!commentsLoading && comments.length === 0 && commentPreview.length > 0 ? (
            <CommentPreviewList previews={commentPreview} />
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
