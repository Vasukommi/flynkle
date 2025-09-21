"use client"

import { memo, useCallback, useState } from "react"
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  MoreHorizontal,
  ThumbsUp,
  Send,
  Loader2,
  Award,
  Zap,
  Copy,
  ExternalLink,
  Twitter,
  Linkedin
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import type { CommentPreview, Post } from "@/store/posts-store"
import { usePostsStore } from "@/store/posts-store"
import { toast } from "sonner"

import { CommentThread } from "./comment-thread"
import { formatWhen, getFullName, getInitials } from "./utils"

interface PostActionsProps {
  post: Post
  variant?: "default" | "compact"
}

export const PostActions = memo(function PostActions({ post, variant = "default" }: PostActionsProps) {
  const [openComments, setOpenComments] = useState(false)
  const [text, setText] = useState("")
  const [isLiking, setIsLiking] = useState(false)
  const [isBookmarked, setIsBookmarked] = useState(false)

  const toggleLike = usePostsStore((state) => state.toggleLike)
  const ensureComments = usePostsStore((state) => state.ensureComments)
  const loadMoreComments = usePostsStore((state) => state.loadMoreComments)
  const addComment = usePostsStore((state) => state.addComment)

  const comments = post.comments ?? []
  const commentsLoading = post.commentsLoading ?? false
  const canSubmit = text.trim().length > 0
  const resolvedPostId = post.id
  const hasLoadedComments = Boolean(post.comments)
  const isFetchingComments = Boolean(post.commentsLoading)

  // Enhanced metrics
  const metrics = {
    likes: post.counters.likes || 0,
    comments: post.counters.comments || 0,
    shares: post.counters.shares || 0,
    bookmarks: post.counters.bookmarks || 0
  }

  const handleToggleLike = useCallback(async () => {
    if (isLiking) return
    setIsLiking(true)

    try {
      await toggleLike(post.id)

      if (!post.viewerState.liked) {
        toast.success("Post liked!", {
          description: "The author has been notified",
          duration: 2000
        })
      }
    } catch (error) {
      toast.error("Failed to like post")
    } finally {
      setIsLiking(false)
    }
  }, [isLiking, post.id, post.viewerState.liked, toggleLike])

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
      toast.success("Comment posted!")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to post comment"
      toast.error(message)
    }
  }, [addComment, canSubmit, resolvedPostId, text])

  const handleShare = useCallback(() => {
    navigator.clipboard.writeText(window.location.href + `/post/${post.id}`)
    toast.success("Link copied to clipboard!", {
      description: "You can now share this post anywhere"
    })
  }, [post.id])

  const handleBookmark = useCallback(() => {
    setIsBookmarked(!isBookmarked)
    toast.success(isBookmarked ? "Removed from bookmarks" : "Added to bookmarks")
  }, [isBookmarked])

  const handleLoadMore = useCallback(async () => {
    if (!resolvedPostId) return
    await loadMoreComments(resolvedPostId)
  }, [loadMoreComments, resolvedPostId])

  return (
    <div className="space-y-4">
      {/* Enhanced Action Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          {/* Like Button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size={variant === "compact" ? "sm" : "default"}
                className={cn(
                  "gap-2 transition-all duration-200",
                  post.viewerState.liked
                    ? "text-red-500 hover:text-red-600 bg-red-50 hover:bg-red-100"
                    : "hover:text-red-500 hover:bg-red-50"
                )}
                onClick={handleToggleLike}
                disabled={isLiking}
              >
                {isLiking ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Heart
                    className={cn(
                      "h-4 w-4 transition-transform hover:scale-110",
                      post.viewerState.liked && "fill-current"
                    )}
                  />
                )}
                <span className="font-medium">
                  {metrics.likes > 0 ? metrics.likes : "Like"}
                </span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {post.viewerState.liked ? "Unlike this post" : "Show appreciation"}
            </TooltipContent>
          </Tooltip>

          {/* Comment Button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size={variant === "compact" ? "sm" : "default"}
                className={cn(
                  "gap-2 transition-all duration-200",
                  openComments
                    ? "text-blue-600 bg-blue-50"
                    : "hover:text-blue-600 hover:bg-blue-50"
                )}
                onClick={handleToggleComments}
              >
                <MessageCircle className="h-4 w-4" />
                <span className="font-medium">
                  {metrics.comments > 0 ? metrics.comments : "Comment"}
                </span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Join the conversation</TooltipContent>
          </Tooltip>

          {/* Share Button */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size={variant === "compact" ? "sm" : "default"}
                className="gap-2 hover:text-green-600 hover:bg-green-50 transition-all duration-200"
              >
                <Share2 className="h-4 w-4" />
                <span className="font-medium">
                  {metrics.shares > 0 ? metrics.shares : "Share"}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48">
              <DropdownMenuItem onClick={handleShare}>
                <Copy className="h-4 w-4 mr-2" />
                Copy link
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Twitter className="h-4 w-4 mr-2" />
                Share on Twitter
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Linkedin className="h-4 w-4 mr-2" />
                Share on LinkedIn
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <ExternalLink className="h-4 w-4 mr-2" />
                Open in new tab
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Secondary Actions */}
        <div className="flex items-center gap-1">
          {/* Bookmark Button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  "transition-all duration-200",
                  isBookmarked
                    ? "text-yellow-600 bg-yellow-50"
                    : "hover:text-yellow-600 hover:bg-yellow-50"
                )}
                onClick={handleBookmark}
              >
                <Bookmark
                  className={cn(
                    "h-4 w-4 transition-transform hover:scale-110",
                    isBookmarked && "fill-current"
                  )}
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isBookmarked ? "Remove bookmark" : "Save for later"}
            </TooltipContent>
          </Tooltip>

          {/* Award Button (for exceptional posts) */}
          {metrics.likes > 20 && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="hover:text-orange-600 hover:bg-orange-50 transition-all duration-200"
                >
                  <Award className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Give award</TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>

      {/* Engagement Summary */}
      {(metrics.likes > 0 || metrics.comments > 0 || metrics.shares > 0) && (
        <div className="flex items-center justify-between text-sm text-muted-foreground border-t pt-2">
          <div className="flex items-center gap-4">
            {metrics.likes > 0 && (
              <span className="flex items-center gap-1">
                <Heart className="h-3 w-3 text-red-500 fill-current" />
                {metrics.likes} {metrics.likes === 1 ? 'like' : 'likes'}
              </span>
            )}
            {metrics.comments > 0 && (
              <span className="flex items-center gap-1">
                <MessageCircle className="h-3 w-3 text-blue-500" />
                {metrics.comments} {metrics.comments === 1 ? 'comment' : 'comments'}
              </span>
            )}
            {metrics.shares > 0 && (
              <span className="flex items-center gap-1">
                <Share2 className="h-3 w-3 text-green-500" />
                {metrics.shares} {metrics.shares === 1 ? 'share' : 'shares'}
              </span>
            )}
          </div>

          {/* Trending Indicator */}
          {(metrics.likes + metrics.comments + metrics.shares) > 50 && (
            <Badge variant="secondary" className="gap-1 text-xs">
              <Zap className="h-3 w-3" />
              Trending
            </Badge>
          )}
        </div>
      )}

      {/* Enhanced Comments Section */}
      {openComments && (
        <div className="space-y-4 border-t pt-4">
          {/* Comment Input */}
          <div className="flex items-start gap-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={post.author.profileImageUrl} alt="You" />
              <AvatarFallback className="bg-primary/10">
                {getInitials("Your", "Name")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-2">
              <textarea
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Share your thoughts on this research..."
                rows={2}
                className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all"
              />
              <div className="flex items-center justify-between">
                <div className="text-xs text-muted-foreground">
                  {text.length}/500
                </div>
                <Button
                  size="sm"
                  onClick={handleSubmitComment}
                  disabled={!canSubmit}
                  className="gap-2"
                >
                  <Send className="h-3 w-3" />
                  Post Comment
                </Button>
              </div>
            </div>
          </div>

          {/* Comments Loading */}
          {commentsLoading && comments.length === 0 && (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading comments...
            </div>
          )}

          {/* Comments Thread */}
          {comments.length > 0 && <CommentThread postId={post.id} />}

          {/* Comment Previews */}
          {!commentsLoading && comments.length === 0 && post.commentPreview.length > 0 && (
            <EnhancedCommentPreviewList previews={post.commentPreview} />
          )}

          {/* Load More Comments */}
          {post.commentsHasMore && (
            <div className="text-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLoadMore}
                disabled={commentsLoading}
                className="gap-2"
              >
                {commentsLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading more...
                  </>
                ) : (
                  "Load more comments"
                )}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
})

// Enhanced Comment Preview List
function EnhancedCommentPreviewList({ previews }: { previews: CommentPreview[] }) {
  return (
    <div className="space-y-4">
      {previews.map((preview) => {
        const authorName = getFullName(preview.author.firstName, preview.author.lastName)
        return (
          <div key={preview.id} className="flex gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
            <Avatar className="h-8 w-8">
              <AvatarImage
                src={preview.author.profileImageUrl || undefined}
                alt={authorName}
              />
              <AvatarFallback className="text-xs">
                {getInitials(preview.author.firstName, preview.author.lastName)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">{authorName}</span>
                <span className="text-xs text-muted-foreground">{formatWhen(preview.createdAt)}</span>
                {preview.author.isVerified && (
                  <Badge variant="secondary" className="text-xs px-1">
                    Verified
                  </Badge>
                )}
              </div>
              <div className="text-sm leading-relaxed">{preview.content}</div>

              {/* Quick Actions */}
              <div className="flex items-center gap-3 pt-1">
                <button className="text-xs text-muted-foreground hover:text-primary transition-colors">
                  Reply
                </button>
                <button className="text-xs text-muted-foreground hover:text-red-500 transition-colors">
                  Like
                </button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
