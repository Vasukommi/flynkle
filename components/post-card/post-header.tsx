"use client"

import { memo, useMemo, useState } from "react"
import {
  Verified,
  ExternalLink,
  Award,
  MapPin,
  Calendar,
  Users,
  BookOpen,
  Target,
  Sparkles
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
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
import type { Post } from "@/store/posts-store"
import { cn } from "@/lib/utils"

import { PostContent } from "./post-content"
import { formatWhen, getFullName, getInitials, typeLabelMap } from "./utils"

interface PostHeaderProps {
  post: Post
  variant?: "default" | "compact" | "detailed"
}

export const PostHeader = memo(function PostHeader({ post, variant = "default" }: PostHeaderProps) {
  const authorName = useMemo(
    () => getFullName(post.author.firstName, post.author.lastName),
    [post.author.firstName, post.author.lastName],
  )

  const articleSection = post.article
  const [isHovering, setIsHovering] = useState(false)

  const articleCoverAttachment = useMemo(() => {
    if (post.type !== "Article") return null
    return post.attachments.find((attachment) => attachment.kind === "image") ?? null
  }, [post.attachments, post.type])

  const getPostTypeIcon = (type: string) => {
    const icons = {
      "ResearchUpdate": Target,
      "Article": BookOpen,
      "Poll": Users,
      default: Sparkles
    }
    return icons[type as keyof typeof icons] || icons.default
  }

  const PostTypeIcon = getPostTypeIcon(post.type)

  return (
    <div className="flex items-start gap-3">
      {/* Enhanced Avatar with Hover Card */}
      <HoverCard openDelay={300} closeDelay={100}>
        <HoverCardTrigger asChild>
          <div
            className="relative cursor-pointer"
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
          >
            <Avatar className={cn(
              "ring-2 ring-transparent transition-all duration-200",
              variant === "compact" ? "h-8 w-8" : "h-10 w-10",
              isHovering && "ring-primary/20 scale-105"
            )}>
              <AvatarImage src={post.author.profileImageUrl || undefined} alt={authorName} />
              <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground font-semibold">
                {getInitials(post.author.firstName, post.author.lastName)}
              </AvatarFallback>
            </Avatar>

            {/* Verification Badge */}
            {post.author.isVerified && (
              <div className="absolute -bottom-1 -right-1 bg-background rounded-full p-0.5">
                <Verified className="h-3 w-3 text-primary fill-primary" />
              </div>
            )}

            {/* Online Status */}
            {post.author.isOnline && (
              <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-green-500 border-2 border-background rounded-full" />
            )}
          </div>
        </HoverCardTrigger>

        <HoverCardContent className="w-80" side="bottom" align="start">
          <AuthorHoverCard author={post.author} />
        </HoverCardContent>
      </HoverCard>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            {/* Author Info */}
            <div className="flex flex-wrap items-center gap-2 text-sm mb-1">
              <span className="font-semibold text-foreground hover:text-primary transition-colors cursor-pointer">
                {authorName}
              </span>

              {post.author.isVerified && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Verified className="h-4 w-4 text-primary fill-primary" />
                  </TooltipTrigger>
                  <TooltipContent>Verified researcher</TooltipContent>
                </Tooltip>
              )}

              {post.author.title && (
                <span className="text-muted-foreground">
                  • {post.author.title}
                </span>
              )}

              {post.author.institution && (
                <span className="text-muted-foreground">
                  at {post.author.institution}
                </span>
              )}

              <span className="text-muted-foreground">• {post.audience}</span>
            </div>

            {/* Post Metadata */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>{formatWhen(post.createdAt)}</span>

              <div className="flex items-center gap-1">
                <PostTypeIcon className="h-3 w-3" />
                <span className={cn(
                  "px-2 py-0.5 rounded-full text-xs font-medium",
                  "bg-muted text-muted-foreground border"
                )}>
                  {typeLabelMap[post.type] ?? post.type}
                </span>
              </div>

              {post.editedAt && (
                <span className="text-xs text-muted-foreground">
                  • edited
                </span>
              )}

              {post.location && (
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  <span>{post.location}</span>
                </div>
              )}
            </div>
          </div>

          {/* Article Read Button */}
          {post.type === "Article" && articleSection && (
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  <BookOpen className="h-4 w-4" />
                  Read Article
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full sm:w-[50vw] sm:max-w-[50vw] p-0">
                <EnhancedArticlePreview
                  article={articleSection}
                  coverAttachment={articleCoverAttachment}
                  author={post.author}
                  createdAt={post.createdAt}
                />
              </SheetContent>
            </Sheet>
          )}
        </div>

        {/* Post Content */}
        <PostContent content={post.content} />
      </div>
    </div>
  )
})

// Enhanced Author Hover Card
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
        <span className="flex items-center gap-1">
          <Users className="h-4 w-4" />
          {author.followersCount || 0} followers
        </span>
        <span className="flex items-center gap-1">
          <BookOpen className="h-4 w-4" />
          {author.publicationsCount || 0} publications
        </span>
      </div>

      <div className="flex gap-2">
        <Button size="sm" className="flex-1">
          Follow
        </Button>
        <Button size="sm" variant="outline" className="flex-1">
          Connect
        </Button>
      </div>
    </div>
  )
}

// Enhanced Article Preview
function EnhancedArticlePreview({
  article,
  coverAttachment,
  author,
  createdAt
}: {
  article: any
  coverAttachment: any
  author: any
  createdAt: string
}) {
  return (
    <>
      <SheetHeader className="border-b px-6 py-4 bg-gradient-to-r from-background to-muted/20">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          <div className="flex-1">
            <SheetTitle className="text-xl leading-tight">
              {article.title || "Untitled article"}
            </SheetTitle>
            <SheetDescription className="flex items-center gap-2 mt-1">
              Preview the full article • {formatWhen(createdAt)}
              <Badge variant="outline" className="ml-auto">Research Article</Badge>
            </SheetDescription>
          </div>
        </div>
      </SheetHeader>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        <article className="prose prose-lg max-w-none">
          {/* Cover Image */}
          {coverAttachment && (
            <div className="relative overflow-hidden rounded-xl border shadow-sm mb-8">
              <img
                src={coverAttachment.url}
                alt={article.title || "Article cover"}
                className="w-full h-64 object-cover"
              />
            </div>
          )}

          {/* Article Header */}
          <header className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight mb-4">
              {article.title || "Untitled article"}
            </h1>

            {article.summary && (
              <div className="text-xl text-muted-foreground leading-relaxed border-l-4 border-primary/20 pl-6 mb-6">
                {article.summary}
              </div>
            )}

            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={author.profileImageUrl} />
                  <AvatarFallback>{getInitials(author.firstName, author.lastName)}</AvatarFallback>
                </Avatar>
                <span>{getFullName(author.firstName, author.lastName)}</span>
              </div>
              <span>•</span>
              <span>{formatWhen(createdAt)}</span>
              <span>•</span>
              <span>{article.readTime || 5} min read</span>
            </div>
          </header>

          {/* Article Body */}
          <div className="prose-content space-y-6">
            {article.bodyPreview?.length > 0 ? (
              article.bodyPreview.map((block: string, index: number) => (
                <p key={`article-body-${index}`} className="text-lg leading-relaxed">
                  {block.split(/\n/).map((line: string, lineIndex: number, lines: string[]) => (
                    <span key={`article-body-${index}-${lineIndex}`}>
                      {line}
                      {lineIndex < lines.length - 1 && <br />}
                    </span>
                  ))}
                </p>
              ))
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>This article is still being written.</p>
                <p className="text-sm">Check back soon for the full content.</p>
              </div>
            )}
          </div>

          {/* Article Footer */}
          {(article.tags?.length > 0 || article.collaborators?.length > 0) && (
            <footer className="mt-12 pt-6 border-t">
              {article.tags?.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {article.tags.map((tag: string) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {article.collaborators?.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Collaborators</h3>
                  <div className="flex flex-wrap gap-2">
                    {article.collaborators.map((collaborator: string) => (
                      <Badge key={collaborator} variant="outline" className="text-xs">
                        {collaborator}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </footer>
          )}
        </article>
      </div>
    </>
  )
}
