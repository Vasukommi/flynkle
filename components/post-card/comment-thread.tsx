"use client"

import { memo, useCallback, useMemo, useState } from "react"
import {
  Heart,
  Reply,
  MoreHorizontal,
  Flag,
  Edit,
  Trash2,
  Award,
  Verified,
  Pin,
  Clock,
  ChevronDown,
  ChevronUp,
  Loader2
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
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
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
    <div className="space-y-4">
      {rootComments.map((comment, index) => (
        <CommentNode
          key={comment.id}
          comment={comment}
          byParent={byParent}
          depth={0}
          isFirst={index === 0}
          isLast={index === rootComments.length - 1}
        />
      ))}
    </div>
  )
})

interface CommentNodeProps {
  comment: Comment
  byParent: Map<string | null, Comment[]>
  depth: number
  isFirst?: boolean
  isLast?: boolean
}

const CommentNode = memo(function CommentNode({
  comment,
  byParent,
  depth,
  isFirst = false,
  isLast = false
}: CommentNodeProps) {
  const addComment = usePostsStore((state) => state.addComment)
  const [showReply, setShowReply] = useState(false)
  const [text, setText] = useState("")
  const [liked, setLiked] = useState(comment.viewerState?.liked || false)
  const [likes, setLikes] = useState(comment.metrics?.likes || 0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isHovering, setIsHovering] = useState(false)

  const children = byParent.get(comment.id) ?? []
  const canSubmit = text.trim().length > 0 && text.trim().length <= 500
  const hasChildren = children.length > 0
  const maxDepth = 5 // Limit nesting depth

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

      toast.success(newLiked ? "Comment liked!" : "Like removed", {
        duration: 1500
      })

      return newLiked
    })
  }, [])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      handleSubmit()
    }
  }, [handleSubmit])

  // Get comment type indicator
  const getCommentIndicator = () => {
    if (comment.isPinned) return { icon: Pin, color: "text-yellow-600", label: "Pinned" }
    if (comment.author.isVerified) return { icon: Verified, color: "text-primary", label: "Verified Author" }
    if (likes > 10) return { icon: Award, color: "text-orange-500", label: "Popular Comment" }
    return null
  }

  const indicator = getCommentIndicator()

  return (
    <div className={cn(
      "group relative transition-all duration-200",
      depth === 0 && !isLast && "border-b border-border/30 pb-4",
      comment.isPinned && "bg-yellow-50 dark:bg-yellow-950/10 rounded-lg p-3 border border-yellow-200 dark:border-yellow-800"
    )}>
      {/* Thread Connector */}
      {depth > 0 && (
        <div className="absolute left-4 top-0 bottom-0 w-px bg-border/50" />
      )}

      <div
        className={cn(
          "flex items-start gap-3 transition-all duration-200",
          depth > 0 && "ml-6",
          isHovering && "bg-muted/30 rounded-lg p-2 -m-2"
        )}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        {/* Avatar with Enhanced Hover */}
        <HoverCard openDelay={500} closeDelay={100}>
          <HoverCardTrigger asChild>
            <div className="relative cursor-pointer">
              <Avatar className={cn(
                "ring-2 ring-transparent transition-all duration-200",
                depth === 0 ? "h-9 w-9" : "h-8 w-8",
                isHovering && "ring-primary/20 scale-105"
              )}>
                <AvatarImage src={comment.author.profileImageUrl || undefined} alt={authorName} />
                <AvatarFallback className="bg-gradient-to-br from-muted to-muted-foreground/20 text-xs font-semibold">
                  {getInitials(comment.author.firstName, comment.author.lastName)}
                </AvatarFallback>
              </Avatar>

              {/* Status Indicators */}
              {comment.author.isVerified && (
                <div className="absolute -bottom-0.5 -right-0.5">
                  <Verified className="h-3 w-3 text-primary fill-primary bg-background rounded-full" />
                </div>
              )}

              {comment.author.isOnline && (
                <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-green-500 border-2 border-background rounded-full" />
              )}
            </div>
          </HoverCardTrigger>

          <HoverCardContent className="w-72" side="right">
            <AuthorHoverCard author={comment.author} />
          </HoverCardContent>
        </HoverCard>

        <div className="flex-1 min-w-0 space-y-2">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-semibold text-sm hover:text-primary cursor-pointer transition-colors truncate">
                {authorName}
              </span>

              {comment.author.isVerified && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Verified className="h-4 w-4 text-primary fill-primary flex-shrink-0" />
                  </TooltipTrigger>
                  <TooltipContent>Verified researcher</TooltipContent>
                </Tooltip>
              )}

              {comment.author.title && (
                <span className="text-xs text-muted-foreground truncate">
                  • {comment.author.title}
                </span>
              )}

              <span className="text-xs text-muted-foreground flex items-center gap-1 flex-shrink-0">
                <Clock className="h-3 w-3" />
                {formatWhen(comment.createdAt)}
              </span>

              {comment.editedAt && (
                <Badge variant="outline" className="text-xs px-1">
                  edited
                </Badge>
              )}

              {indicator && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <indicator.icon className={cn("h-3 w-3", indicator.color)} />
                  </TooltipTrigger>
                  <TooltipContent>{indicator.label}</TooltipContent>
                </Tooltip>
              )}
            </div>

            {/* Comment Actions Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit comment
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Pin className="h-4 w-4 mr-2" />
                  Pin comment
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

          {/* Comment Content */}
          {!isCollapsed && (
            <div className="space-y-3">
              <div className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                {comment.content}
              </div>

              {/* Comment Actions */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleToggleLike}
                    className={cn(
                      "h-7 px-2 gap-1.5 transition-all duration-200",
                      liked
                        ? "text-red-500 bg-red-50 hover:bg-red-100"
                        : "hover:text-red-500 hover:bg-red-50"
                    )}
                  >
                    <Heart
                      className={cn(
                        "h-3 w-3 transition-transform hover:scale-110",
                        liked && "fill-current"
                      )}
                    />
                    <span className="text-xs font-medium">
                      {likes > 0 ? likes : "Like"}
                    </span>
                  </Button>

                  {depth < maxDepth && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowReply(!showReply)}
                      className="h-7 px-2 gap-1.5 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200"
                    >
                      <Reply className="h-3 w-3" />
                      <span className="text-xs font-medium">Reply</span>
                    </Button>
                  )}

                  {hasChildren && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsCollapsed(!isCollapsed)}
                      className="h-7 px-2 gap-1.5 hover:text-gray-600 hover:bg-gray-50 transition-all duration-200"
                    >
                      {isCollapsed ? (
                        <ChevronDown className="h-3 w-3" />
                      ) : (
                        <ChevronUp className="h-3 w-3" />
                      )}
                      <span className="text-xs font-medium">
                        {children.length} {children.length === 1 ? 'reply' : 'replies'}
                      </span>
                    </Button>
                  )}
                </div>

                {/* Engagement Indicators */}
                {likes > 5 && (
                  <Badge variant="secondary" className="gap-1 text-xs">
                    <Award className="h-3 w-3" />
                    Popular
                  </Badge>
                )}
              </div>

              {/* Reply Form */}
              {showReply && (
                <div className="space-y-3 bg-muted/30 rounded-lg p-3 border">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-7 w-7">
                      <AvatarImage src="/default-avatar.jpg" alt="You" />
                      <AvatarFallback className="text-xs">You</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-2">
                      <textarea
                        value={text}
                        onChange={(event) => setText(event.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={`Reply to ${authorName}...`}
                        rows={2}
                        maxLength={500}
                        className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all"
                      />
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                          {text.length}/500 • Press ⌘+Enter to post
                        </span>
                        <div className="flex items-center gap-2">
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
                            className="gap-2"
                          >
                            {isSubmitting ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Reply className="h-3 w-3" />
                            )}
                            Reply
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Child Comments */}
      {hasChildren && !isCollapsed && (
        <div className={cn(
          "mt-3 space-y-3",
          depth < maxDepth && "ml-8 border-l border-border/30 pl-4"
        )}>
          {children.map((child, index) => (
            <CommentNode
              key={child.id}
              comment={child}
              byParent={byParent}
              depth={depth + 1}
              isLast={index === children.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  )
})

// Author Hover Card Component
function AuthorHoverCard({ author }: { author: any }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Avatar className="h-12 w-12">
          <AvatarImage src={author.profileImageUrl} alt={getFullName(author.firstName, author.lastName)} />
          <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
            {getInitials(author.firstName, author.lastName)}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold">{getFullName(author.firstName, author.lastName)}</h4>
            {author.isVerified && <Verified className="h-4 w-4 text-primary fill-primary" />}
          </div>
          {author.title && <p className="text-sm text-muted-foreground">{author.title}</p>}
          {author.institution && <p className="text-sm text-muted-foreground">{author.institution}</p>}
        </div>
      </div>

      {author.bio && (
        <p className="text-sm leading-relaxed">{author.bio}</p>
      )}

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{author.commentsCount || 0} comments</span>
        <span>{author.likesReceived || 0} likes received</span>
      </div>

      <div className="flex gap-2">
        <Button size="sm" className="flex-1">
          View Profile
        </Button>
        <Button size="sm" variant="outline" className="flex-1">
          Connect
        </Button>
      </div>
    </div>
  )
}
