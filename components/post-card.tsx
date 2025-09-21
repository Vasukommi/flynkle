"use client"

import { useState, memo } from "react"
import {
  MoreHorizontal,
  Pin,
  Archive,
  Flag,
  ExternalLink,
  Award,
  Verified,
  Clock,
  TrendingUp,
  Users,
  Globe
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

  const getPostTypeColor = (type: string) => {
    const colors = {
      "QuickPost": "bg-blue-500",
      "Article": "bg-green-500",
      "ResearchUpdate": "bg-purple-500",
      "Poll": "bg-orange-500",
      "ShortVideo": "bg-pink-500"
    }
    return colors[type as keyof typeof colors] || "bg-gray-500"
  }

  const getEngagementLevel = () => {
    const total = (post.metrics?.likes || 0) + (post.metrics?.comments || 0) + (post.metrics?.shares || 0)
    if (total > 50) return { level: "high", color: "text-green-600", label: "High engagement" }
    if (total > 20) return { level: "medium", color: "text-yellow-600", label: "Good engagement" }
    return { level: "low", color: "text-gray-500", label: "Growing engagement" }
  }

  const engagement = getEngagementLevel()

  return (
    <Card className={cn(
      "group relative bg-background border transition-all duration-200 hover:shadow-lg hover:border-primary/20",
      variant === "compact" ? "p-3" : "p-4 sm:p-5",
      isPinned && "border-primary/50 shadow-md"
    )}>
      {/* Post Type Indicator */}
      <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-lg opacity-60">
        <div className={cn("w-full h-full rounded-l-lg", getPostTypeColor(post.type))} />
      </div>

      {/* Pinned Indicator */}
      {isPinned && (
        <div className="absolute -top-2 left-4">
          <Badge variant="default" className="gap-1 text-xs py-0.5">
            <Pin className="h-3 w-3" />
            Pinned
          </Badge>
        </div>
      )}

      <div className="space-y-4">
        {/* Header with Enhanced Actions */}
        <div className="flex items-start justify-between">
          <PostHeader post={post} variant={variant} />

          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            {/* Engagement Indicator */}
            {showEngagementBar && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className={cn("flex items-center gap-1 text-xs", engagement.color)}>
                    <TrendingUp className="h-3 w-3" />
                    <span className="sr-only">{engagement.label}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>{engagement.label}</TooltipContent>
              </Tooltip>
            )}

            {/* Post Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => setIsBookmarked(!isBookmarked)}>
                  <Archive className="h-4 w-4 mr-2" />
                  {isBookmarked ? "Remove bookmark" : "Bookmark post"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setIsPinned(!isPinned)}>
                  <Pin className="h-4 w-4 mr-2" />
                  {isPinned ? "Unpin post" : "Pin to profile"}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Open in new tab
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Flag className="h-4 w-4 mr-2" />
                  Report post
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Research-specific metadata */}
        {post.metadata && (
          <PostMetadata metadata={post.metadata} type={post.type} />
        )}

        {/* Attachments */}
        <PostAttachments attachments={post.attachments} />

        {/* Enhanced Engagement Bar */}
        {showEngagementBar && (
          <div className="flex items-center justify-between text-xs text-muted-foreground bg-muted/30 rounded-lg p-2">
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

        {/* Actions */}
        <div className="border-t pt-3">
          <PostActions post={post} />
        </div>
      </div>
    </Card>
  )
})

// Post Metadata Component for Research Context
function PostMetadata({ metadata, type }: { metadata: any; type: string }) {
  if (!metadata) return null

  return (
    <div className="flex flex-wrap gap-2">
      {/* Research Update Metadata */}
      {type === "ResearchUpdate" && metadata.researchUpdate && (
        <>
          {metadata.researchUpdate.researchArea && (
            <Badge variant="secondary" className="text-xs">
              {metadata.researchUpdate.researchArea}
            </Badge>
          )}
          {metadata.researchUpdate.updateType && (
            <Badge variant="outline" className="text-xs">
              {metadata.researchUpdate.updateType}
            </Badge>
          )}
          {metadata.researchUpdate.fundingSource && (
            <Badge variant="outline" className="text-xs gap-1">
              <Award className="h-3 w-3" />
              Funded
            </Badge>
          )}
        </>
      )}

      {/* Article Metadata */}
      {type === "Article" && metadata.article && (
        <>
          {metadata.article.tags?.map((tag: string) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              #{tag}
            </Badge>
          ))}
          {metadata.article.collaborators?.length > 0 && (
            <Badge variant="outline" className="text-xs gap-1">
              <Users className="h-3 w-3" />
              {metadata.article.collaborators.length} collaborators
            </Badge>
          )}
        </>
      )}

      {/* Poll Metadata */}
      {type === "Poll" && metadata.poll && (
        <>
          <Badge variant="outline" className="text-xs">
            {metadata.poll.options?.length || 0} options
          </Badge>
          {metadata.poll.anonymousVoting && (
            <Badge variant="secondary" className="text-xs">
              Anonymous
            </Badge>
          )}
        </>
      )}
    </div>
  )
}
