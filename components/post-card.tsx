"use client"

import { useEffect, useState, memo } from "react"
import {
  MoreHorizontal,
  Pin,
  Flag,
  ExternalLink,
  Award,
  Clock,
  TrendingUp,
  Users,
  Bookmark,
  Share2,
  Pencil,
  Trash2,
  Loader2
} from "lucide-react"

import { Card } from "@/components/ui/card"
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
import type { Post } from "@/store/posts-store"
import { cn } from "@/lib/utils"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { usePostsStore } from "@/store/posts-store"
import { useAuthStore } from "@/store/auth-store"
import { toast } from "sonner"

import { PostActions } from "./post-card/post-actions"
import { PostAttachments } from "./post-card/post-attachments"
import { PostHeader } from "./post-card/post-header"

interface PostCardProps {
  post: Post
  variant?: "default" | "compact" | "detailed"
  showEngagementBar?: boolean
}

export const PostCard = memo(function PostCard({
  post,
  variant = "default",
  showEngagementBar = false
}: PostCardProps) {
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [isPinned, setIsPinned] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const currentUser = useAuthStore((state) => state.user)
  const canManagePost = currentUser?.id === post.author.id

  const getEngagementLevel = () => {
    const total = (post.metrics?.likes || 0) + (post.metrics?.comments || 0) + (post.metrics?.shares || 0)
    if (total > 50) return { level: "high", color: "text-green-600", label: "High engagement" }
    if (total > 20) return { level: "medium", color: "text-yellow-600", label: "Good engagement" }
    return { level: "low", color: "text-gray-500", label: "Growing engagement" }
  }

  const engagement = getEngagementLevel()

  return (
    <>
      <Card
        className={cn(
          "group relative bg-background border transition-all duration-200 hover:shadow-md hover:border-primary/20",
          variant === "compact" ? "p-3" : "p-4 sm:p-5",
          isPinned && "border-primary/30 shadow-sm bg-primary/[0.02]"
        )}
      >
        {isPinned && (
          <div className="absolute -top-2 left-4">
            <Badge variant="default" className="gap-1 text-xs py-0.5 h-5">
              <Pin className="h-3 w-3" />
              Pinned
            </Badge>
          </div>
        )}

        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <PostHeader post={post} variant={variant} />
            </div>

            <div className="opacity-0 group-hover:opacity-100 transition-opacity ml-2">
              {showEngagementBar && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className={cn("flex items-center gap-1 text-xs mr-2", engagement.color)}>
                      <TrendingUp className="h-3 w-3" />
                      <span className="sr-only">{engagement.label}</span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>{engagement.label}</TooltipContent>
                </Tooltip>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  {canManagePost && (
                    <>
                      <DropdownMenuItem onClick={() => setIsEditOpen(true)}>
                        <Pencil className="h-4 w-4 mr-2" />
                        Edit post
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-red-600 focus:text-red-600"
                        onClick={() => setIsDeleteOpen(true)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete post
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  <DropdownMenuItem onClick={() => setIsBookmarked(!isBookmarked)}>
                    <Bookmark className="h-4 w-4 mr-2" />
                    {isBookmarked ? "Remove bookmark" : "Save post"}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setIsPinned(!isPinned)}>
                    <Pin className="h-4 w-4 mr-2" />
                    {isPinned ? "Unpin post" : "Pin to profile"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Share2 className="h-4 w-4 mr-2" />
                    Share post
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Open in new tab
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-red-600">
                    <Flag className="h-4 w-4 mr-2" />
                    Report post
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {post.metadata && (
            <PostMetadata metadata={post.metadata} type={post.type} />
          )}

          <PostAttachments attachments={post.attachments} variant={variant === "compact" ? "minimal" : "default"} />

          {showEngagementBar && (
            <div className="flex items-center justify-between text-xs text-muted-foreground bg-muted/20 rounded-lg p-3 border">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  {post.metrics?.reach || 0} reach
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {((post.metrics?.likes || 0) + (post.metrics?.comments || 0))} interactions
                </span>
              </div>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {post.metrics?.readTime || 1}m read
              </span>
            </div>
          )}

          <div className="border-t pt-3">
            <PostActions
              post={post}
              variant={variant === "compact" ? "compact" : "default"}
              showEngagementBar={showEngagementBar}
            />
          </div>
        </div>
      </Card>
      {canManagePost && (
        <>
          <EditPostDialog post={post} open={isEditOpen} onOpenChange={setIsEditOpen} />
          <DeletePostDialog post={post} open={isDeleteOpen} onOpenChange={setIsDeleteOpen} />
        </>
      )}
    </>
  )
})

function PostMetadata({ metadata, type }: { metadata: Post["metadata"]; type: string }) {
  if (!metadata || typeof metadata !== "object") return null

  const researchUpdate = (
    metadata as {
      researchUpdate?: {
        researchArea?: string | null
        updateType?: string | null
        fundingSource?: string | null
      } | null
    }
  ).researchUpdate

  const article = (
    metadata as {
      article?: {
        tags?: string[]
        collaborators?: string[]
      } | null
    }
  ).article

  const poll = (
    metadata as {
      poll?: {
        options?: string[]
        anonymousVoting?: boolean
      } | null
    }
  ).poll

  return (
    <div className="flex flex-wrap gap-2">
      {type === "ResearchUpdate" && researchUpdate && (
        <>
          {researchUpdate.researchArea && (
            <Badge variant="secondary" className="text-xs">
              {researchUpdate.researchArea}
            </Badge>
          )}
          {researchUpdate.updateType && (
            <Badge variant="outline" className="text-xs">
              {researchUpdate.updateType}
            </Badge>
          )}
          {researchUpdate.fundingSource && (
            <Badge variant="outline" className="text-xs gap-1">
              <Award className="h-3 w-3" />
              Funded
            </Badge>
          )}
        </>
      )}

      {type === "Article" && article && (
        <>
          {article.tags?.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              #{tag}
            </Badge>
          ))}
          {article.collaborators && article.collaborators.length > 0 && (
            <Badge variant="outline" className="text-xs gap-1">
              <Users className="h-3 w-3" />
              {article.collaborators.length} collaborators
            </Badge>
          )}
        </>
      )}

      {type === "Poll" && poll && (
        <>
          <Badge variant="outline" className="text-xs">
            {poll.options?.length || 0} options
          </Badge>
          {poll.anonymousVoting && (
            <Badge variant="secondary" className="text-xs">
              Anonymous
            </Badge>
          )}
        </>
      )}
    </div>
  )
}

interface PostManagementDialogProps {
  post: Post
  open: boolean
  onOpenChange: (open: boolean) => void
}

function EditPostDialog({ post, open, onOpenChange }: PostManagementDialogProps) {
  const updatePost = usePostsStore((state) => state.updatePost)
  const [content, setContent] = useState(post.content)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (open) {
      setContent(post.content)
    }
  }, [open, post.content])

  const originalContent = post.content.trim()
  const trimmedContent = content.trim()
  const hasChanges = trimmedContent !== originalContent

  const handleSubmit = async () => {
    if (isSubmitting || !hasChanges) return
    setIsSubmitting(true)
    try {
      await updatePost(post.id, {
        type: post.type,
        audience: post.audience,
        content: trimmedContent || null,
      })
      toast.success("Post updated", {
        description: "Your changes are now live in the feed.",
      })
      onOpenChange(false)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update the post."
      toast.error("Failed to update", { description: message })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit post</DialogTitle>
          <DialogDescription>
            Update the content of your post and share the latest version with your network.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          rows={6}
          placeholder="What would you like to share?"
        />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={isSubmitting}>
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={handleSubmit} disabled={isSubmitting || !hasChanges}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function DeletePostDialog({ post, open, onOpenChange }: PostManagementDialogProps) {
  const deletePost = usePostsStore((state) => state.deletePost)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (isDeleting) return
    setIsDeleting(true)
    try {
      await deletePost(post.id)
      toast.success("Post deleted", {
        description: "We removed this post from the discovery feed.",
      })
      onOpenChange(false)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to delete the post."
      toast.error("Failed to delete", { description: message })
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete post</DialogTitle>
          <DialogDescription>
            This action cannot be undone. Deleting the post will remove it and all of its engagement data.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={isDeleting}>
              Cancel
            </Button>
          </DialogClose>
          <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
            {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Delete post
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
