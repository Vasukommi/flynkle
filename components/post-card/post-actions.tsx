"use client"

import { memo, useCallback, useState } from "react"
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Send,
  Loader2,
  Award,
  Zap,
  Copy,
  ExternalLink,
  Twitter,
  Linkedin,
  Quote,
  Flag,
  TrendingUp,
  Users,
  Eye,
  ChevronUp,
  ChevronDown,
  Clock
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
  variant?: "default" | "compact" | "minimal"
  showEngagementBar?: boolean
}

export const PostActions = memo(function PostActions({
  post,
  variant = "default",
  showEngagementBar = true
}: PostActionsProps) {
  const [openComments, setOpenComments] = useState(false)
  const [text, setText] = useState("")
  const [isLiking, setIsLiking] = useState(false)
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [isSharing, setIsSharing] = useState(false)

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

  const metrics = {
    likes: post.counters.likes || 0,
    comments: post.counters.comments || 0,
    shares: post.counters.shares || 0,
    views: post.counters.views || 0,
    bookmarks: post.counters.bookmarks || 0
  }

  const isHighEngagement = (metrics.likes + metrics.comments + metrics.shares) > 50
  const isViral = (metrics.likes + metrics.comments + metrics.shares) > 200

  const handleToggleLike = useCallback(async () => {
    if (isLiking) return
    setIsLiking(true)

    try {
      await toggleLike(post.id)

      if (!post.viewerState.liked) {
        toast.success("Appreciated! 👏", {
          description: "Your appreciation has been noted",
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
      toast.success("Comment added to discussion!")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to post comment"
      toast.error(message)
    }
  }, [addComment, canSubmit, resolvedPostId, text])

  const handleShare = useCallback(async (platform?: string) => {
    setIsSharing(true)

    try {
      const url = `${window.location.origin}/post/${post.id}`
      const title = `Research post by ${getFullName(post.author.firstName, post.author.lastName)}`

      if (platform === 'twitter') {
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`, '_blank')
      } else if (platform === 'linkedin') {
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank')
      } else {
        await navigator.clipboard.writeText(url)
        toast.success("Link copied! 📋", {
          description: "Share this research with your network"
        })
      }
    } catch (error) {
      toast.error("Failed to share post")
    } finally {
      setIsSharing(false)
    }
  }, [post.id, post.author])

  const handleBookmark = useCallback(() => {
    setIsBookmarked(!isBookmarked)
    toast.success(isBookmarked ? "Removed from library" : "Saved to library 📚")
  }, [isBookmarked])

  const handleLoadMore = useCallback(async () => {
    if (!resolvedPostId) return
    await loadMoreComments(resolvedPostId)
  }, [loadMoreComments, resolvedPostId])

  const formatCount = (count: number) => {
    if (count < 1000) return count.toString()
    if (count < 1000000) return `${(count / 1000).toFixed(1)}K`
    return `${(count / 1000000).toFixed(1)}M`
  }

  return (
    <div className="space-y-3">
      {showEngagementBar && (metrics.likes > 0 || metrics.comments > 0 || metrics.shares > 0 || metrics.views > 0) && (
        <div className="flex items-center justify-between text-sm text-muted-foreground pb-2">
          <div className="flex items-center gap-4">
            {metrics.likes > 0 && (
              <button className="flex items-center gap-1 hover:text-red-500 transition-colors">
                <Heart className="h-3 w-3 text-red-500 fill-current" />
                <span className="font-medium">{formatCount(metrics.likes)}</span>
              </button>
            )}
            {metrics.comments > 0 && (
              <button
                className="flex items-center gap-1 hover:text-blue-500 transition-colors"
                onClick={() => setOpenComments(!openComments)}
              >
                <MessageCircle className="h-3 w-3 text-blue-500" />
                <span className="font-medium">{formatCount(metrics.comments)}</span>
              </button>
            )}
            {metrics.shares > 0 && (
              <span className="flex items-center gap-1">
                <Share2 className="h-3 w-3 text-green-500" />
                <span className="font-medium">{formatCount(metrics.shares)}</span>
              </span>
            )}
            {metrics.views > 0 && (
              <span className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                <span className="font-medium">{formatCount(metrics.views)}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isViral && (
              <Badge variant="secondary" className="gap-1 text-xs bg-orange-100 text-orange-700">
                <Zap className="h-3 w-3" />
                Viral
              </Badge>
            )}
            {isHighEngagement && !isViral && (
              <Badge variant="secondary" className="gap-1 text-xs bg-blue-100 text-blue-700">
                <TrendingUp className="h-3 w-3" />
                Trending
              </Badge>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size={variant === "compact" ? "sm" : "default"}
                className={cn(
                  "gap-2 transition-all duration-200 group",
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
                      "h-4 w-4 transition-all duration-200 group-hover:scale-110",
                      post.viewerState.liked && "fill-current scale-110"
                    )}
                  />
                )}
                <span className={cn(
                  "font-medium transition-all",
                  variant === "minimal" && "sr-only"
                )}>
                  {variant === "minimal" ? "" : metrics.likes > 0 ? formatCount(metrics.likes) : "Like"}
                </span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {post.viewerState.liked ? "Remove appreciation" : "Show appreciation for this research"}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size={variant === "compact" ? "sm" : "default"}
                className={cn(
                  "gap-2 transition-all duration-200 group",
                  openComments
                    ? "text-blue-600 bg-blue-50 hover:bg-blue-100"
                    : "hover:text-blue-600 hover:bg-blue-50"
                )}
                onClick={handleToggleComments}
              >
                <MessageCircle className="h-4 w-4 group-hover:scale-110 transition-transform" />
                <span className={cn(
                  "font-medium",
                  variant === "minimal" && "sr-only"
                )}>
                  {variant === "minimal" ? "" : metrics.comments > 0 ? formatCount(metrics.comments) : "Discuss"}
                </span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Join the research discussion</TooltipContent>
          </Tooltip>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size={variant === "compact" ? "sm" : "default"}
                className="gap-2 hover:text-green-600 hover:bg-green-50 transition-all duration-200 group"
                disabled={isSharing}
              >
                {isSharing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Share2 className="h-4 w-4 group-hover:scale-110 transition-transform" />
                )}
                <span className={cn(
                  "font-medium",
                  variant === "minimal" && "sr-only"
                )}>
                  {variant === "minimal" ? "" : metrics.shares > 0 ? formatCount(metrics.shares) : "Share"}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52">
              <DropdownMenuItem onClick={() => handleShare()}>
                <Copy className="h-4 w-4 mr-2" />
                Copy link
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleShare('twitter')}>
                <Twitter className="h-4 w-4 mr-2" />
                Share on Twitter
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleShare('linkedin')}>
                <Linkedin className="h-4 w-4 mr-2" />
                Share on LinkedIn
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Quote className="h-4 w-4 mr-2" />
                Quote & comment
              </DropdownMenuItem>
              <DropdownMenuItem>
                <ExternalLink className="h-4 w-4 mr-2" />
                Open in new tab
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "transition-all duration-200 group",
                  isBookmarked
                    ? "text-yellow-600 bg-yellow-50 hover:bg-yellow-100"
                    : "hover:text-yellow-600 hover:bg-yellow-50"
                )}
                onClick={handleBookmark}
              >
                <Bookmark
                  className={cn(
                    "h-4 w-4 transition-all duration-200 group-hover:scale-110",
                    isBookmarked && "fill-current scale-110"
                  )}
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isBookmarked ? "Remove from library" : "Save to research library"}
            </TooltipContent>
          </Tooltip>

          {metrics.likes > 20 && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="hover:text-orange-600 hover:bg-orange-50 transition-all duration-200 group"
                >
                  <Award className="h-4 w-4 group-hover:scale-110 transition-transform" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Give research award</TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>

      {openComments && (
        <div className="space-y-4 pt-3 border-t">
          <div className="flex items-start gap-3">
            <Avatar className="h-8 w-8 flex-shrink-0">
              <AvatarImage src={post.author.profileImageUrl ?? undefined} alt="You" />
              <AvatarFallback className="bg-primary/10 text-xs">
                You
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-3">
              <textarea
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Share your thoughts on this research..."
                rows={3}
                className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all"
              />
              <div className="flex items-center justify-between">
                <div className="text-xs text-muted-foreground">
                  <span className={cn(
                    text.length > 400 && "text-orange-600",
                    text.length > 450 && "text-red-600"
                  )}>
                    {text.length}
                  </span>
                  <span>/500</span>
                </div>
                <Button
                  size="sm"
                  onClick={handleSubmitComment}
                  disabled={!canSubmit}
                  className="gap-2 transition-all"
                >
                  <Send className="h-3 w-3" />
                  Add to Discussion
                </Button>
              </div>
            </div>
          </div>

          {commentsLoading && comments.length === 0 && (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading discussion...
            </div>
          )}

          {comments.length > 0 && <CommentThread postId={post.id} />}

          {!commentsLoading && comments.length === 0 && post.commentPreview.length > 0 && (
            <EnhancedCommentPreviewList previews={post.commentPreview} />
          )}

          {post.commentsHasMore && (
            <div className="text-center">
              <Button
                variant="outline"
                size="sm"
                onClick={handleLoadMore}
                disabled={commentsLoading}
                className="gap-2"
              >
                {commentsLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4" />
                    Load more discussion
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
})

function EnhancedCommentPreviewList({ previews }: { previews: CommentPreview[] }) {
  return (
    <div className="space-y-3">
      {previews.map((preview) => {
        const authorName = getFullName(preview.author.firstName, preview.author.lastName)
        return (
          <div key={preview.id} className="flex gap-3 p-3 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors border">
            <Avatar className="h-7 w-7 flex-shrink-0">
              <AvatarImage
                src={preview.author.profileImageUrl || undefined}
                alt={authorName}
              />
              <AvatarFallback className="text-xs bg-primary/10">
                {getInitials(preview.author.firstName, preview.author.lastName)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">{authorName}</span>
                <span className="text-xs text-muted-foreground">{formatWhen(preview.createdAt)}</span>
                {preview.author.isVerified && (
                  <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                    ✓
                  </Badge>
                )}
              </div>
              <div className="text-sm leading-relaxed">{preview.content}</div>

              <div className="flex items-center gap-3 pt-1">
                <button className="text-xs text-muted-foreground hover:text-blue-600 transition-colors font-medium">
                  Reply
                </button>
                <button className="text-xs text-muted-foreground hover:text-red-500 transition-colors font-medium">
                  <Heart className="h-3 w-3 inline mr-1" />
                  Appreciate
                </button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
