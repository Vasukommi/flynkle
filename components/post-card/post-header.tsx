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
  Sparkles,
  Clock,
  ArrowUpRight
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

  const getPostTypeConfig = (type: string) => {
    const configs = {
      "ResearchUpdate": {
        icon: Target,
        color: "text-purple-600",
        bgColor: "bg-purple-50",
        borderColor: "border-purple-200",
        label: "Research Update"
      },
      "Article": {
        icon: BookOpen,
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
        label: "Article"
      },
      "Poll": {
        icon: Users,
        color: "text-orange-600",
        bgColor: "bg-orange-50",
        borderColor: "border-orange-200",
        label: "Poll"
      },
      "QuickPost": {
        icon: Sparkles,
        color: "text-emerald-600",
        bgColor: "bg-emerald-50",
        borderColor: "border-emerald-200",
        label: "Quick Post"
      }
    }
    return configs[type as keyof typeof configs] || {
      icon: Sparkles,
      color: "text-gray-600",
      bgColor: "bg-gray-50",
      borderColor: "border-gray-200",
      label: type
    }
  }

  const postTypeConfig = getPostTypeConfig(post.type)
  const PostTypeIcon = postTypeConfig.icon

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <HoverCard openDelay={300} closeDelay={100}>
          <HoverCardTrigger asChild>
            <div
              className="relative cursor-pointer group"
              onMouseEnter={() => setIsHovering(true)}
              onMouseLeave={() => setIsHovering(false)}
            >
              <Avatar className={cn(
                "ring-2 ring-transparent transition-all duration-200",
                variant === "compact" ? "h-9 w-9" : "h-10 w-10",
                "group-hover:ring-primary/20 group-hover:scale-105"
              )}>
                <AvatarImage src={post.author.profileImageUrl || undefined} alt={authorName} />
                <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground font-semibold text-sm">
                  {getInitials(post.author.firstName, post.author.lastName)}
                </AvatarFallback>
              </Avatar>

              {post.author.isVerified && (
                <div className="absolute -bottom-0.5 -right-0.5 bg-background rounded-full p-0.5 shadow-sm">
                  <Verified className="h-3.5 w-3.5 text-primary fill-primary" />
                </div>
              )}

              {post.author.isOnline && (
                <div className="absolute top-0 right-0 h-3 w-3 bg-green-500 border-2 border-background rounded-full" />
              )}
            </div>
          </HoverCardTrigger>

          <HoverCardContent className="w-80" side="bottom" align="start">
            <AuthorHoverCard author={post.author} />
          </HoverCardContent>
        </HoverCard>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <button className="font-semibold text-foreground hover:text-primary transition-colors text-sm">
              {authorName}
            </button>

            {post.author.isVerified && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Verified className="h-4 w-4 text-primary fill-primary" />
                </TooltipTrigger>
                <TooltipContent>Verified researcher</TooltipContent>
              </Tooltip>
            )}

            {post.author.title && (
              <span className="text-xs text-muted-foreground">
                • {post.author.title}
              </span>
            )}

            {post.author.institution && (
              <span className="text-xs text-muted-foreground">
                at {post.author.institution}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
            <span>{formatWhen(post.createdAt)}</span>
            <span>•</span>
            <span>{post.audience}</span>

            {post.location && (
              <>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  <span>{post.location}</span>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border",
              postTypeConfig.color,
              postTypeConfig.bgColor,
              postTypeConfig.borderColor
            )}>
              <PostTypeIcon className="h-3.5 w-3.5" />
              <span>{postTypeConfig.label}</span>
            </div>

            {post.type === "Article" && articleSection && (
              <Sheet>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 hover:bg-primary hover:text-primary-foreground transition-all group"
                  >
                    <BookOpen className="h-4 w-4" />
                    Read Article
                    <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-full sm:w-[60vw] sm:max-w-[60vw] p-0">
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
        </div>
      </div>

      {post.type === "Article" && articleSection && (
        <div className="rounded-lg border bg-gradient-to-r from-blue-50/30 to-indigo-50/30 p-4">
          <div className="flex gap-4">
            {articleCoverAttachment && (
              <div className="w-20 h-20 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                <img
                  src={articleCoverAttachment.url}
                  alt={articleSection.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground mb-2 line-clamp-2 leading-tight">
                {articleSection.title || "Untitled Article"}
              </h3>
              {articleSection.summary && (
                <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                  {articleSection.summary}
                </p>
              )}
              <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>{articleSection.readTime || 5} min read</span>
                {articleSection.tags?.length > 0 && (
                  <>
                    <span>•</span>
                    <span>{articleSection.tags.slice(0, 2).map((tag: string) => `#${tag}`).join(", ")}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {post.type !== "Article" && (
        <div className="prose prose-sm max-w-none">
          <div className="whitespace-pre-wrap leading-relaxed text-sm">
            {post.content}
          </div>
        </div>
      )}
    </div>
  )
})

function AuthorHoverCard({ author }: { author: any }) {
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <Avatar className="h-12 w-12">
          <AvatarImage src={author.profileImageUrl} alt={getFullName(author.firstName, author.lastName)} />
          <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
            {getInitials(author.firstName, author.lastName)}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-sm">{getFullName(author.firstName, author.lastName)}</h4>
            {author.isVerified && <Verified className="h-4 w-4 text-primary fill-primary" />}
          </div>
          {author.title && <p className="text-xs text-muted-foreground">{author.title}</p>}
          {author.institution && <p className="text-xs text-muted-foreground">{author.institution}</p>}
        </div>
      </div>

      {author.bio && (
        <p className="text-sm leading-relaxed text-muted-foreground">{author.bio}</p>
      )}

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <Users className="h-3 w-3" />
          <span>{author.followersCount || 0} followers</span>
        </div>
        <div className="flex items-center gap-1">
          <BookOpen className="h-3 w-3" />
          <span>{author.publicationsCount || 0} publications</span>
        </div>
      </div>

      <div className="flex gap-2">
        <Button size="sm" className="flex-1 text-xs h-8">
          Follow
        </Button>
        <Button size="sm" variant="outline" className="flex-1 text-xs h-8">
          Connect
        </Button>
      </div>
    </div>
  )
}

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
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-100">
            <BookOpen className="h-5 w-5 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <SheetTitle className="text-xl leading-tight">
              {article.title || "Untitled Article"}
            </SheetTitle>
            <SheetDescription className="flex items-center gap-2 mt-1">
              <span>By {getFullName(author.firstName, author.lastName)}</span>
              <span>•</span>
              <span>{formatWhen(createdAt)}</span>
              <span>•</span>
              <span>{article.readTime || 5} min read</span>
            </SheetDescription>
          </div>
        </div>
      </SheetHeader>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        <article className="prose prose-lg max-w-none">
          {coverAttachment && (
            <div className="relative overflow-hidden rounded-xl border shadow-sm mb-8">
              <img
                src={coverAttachment.url}
                alt={article.title || "Article cover"}
                className="w-full h-64 object-cover"
              />
            </div>
          )}

          <header className="mb-8">
            {article.summary && (
              <div className="text-xl text-muted-foreground leading-relaxed mb-6 p-4 bg-muted/30 rounded-lg border-l-4 border-primary">
                {article.summary}
              </div>
            )}

            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={author.profileImageUrl} />
                  <AvatarFallback className="text-xs">{getInitials(author.firstName, author.lastName)}</AvatarFallback>
                </Avatar>
                <span>{getFullName(author.firstName, author.lastName)}</span>
              </div>
              <span>•</span>
              <span>{formatWhen(createdAt)}</span>
              <span>•</span>
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>{article.readTime || 5} min read</span>
              </div>
            </div>
          </header>

          <div className="prose-content space-y-6">
            {article.bodyPreview?.length > 0 ? (
              article.bodyPreview.map((block: string, index: number) => (
                <p key={`article-body-${index}`} className="text-base leading-relaxed">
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
