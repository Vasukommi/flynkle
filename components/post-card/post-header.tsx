"use client"

import { memo, useMemo } from "react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import type { Post } from "@/store/posts-store"

import { PostContent } from "./post-content"
import { formatWhen, getFullName, getInitials, typeLabelMap } from "./utils"

export const PostHeader = memo(function PostHeader({ post }: { post: Post }) {
  const authorName = useMemo(
    () => getFullName(post.author.firstName, post.author.lastName),
    [post.author.firstName, post.author.lastName],
  )

  const articleSection = post.article

  const articleCoverAttachment = useMemo(() => {
    if (post.type !== "Article") return null
    return post.attachments.find((attachment) => attachment.kind === "image") ?? null
  }, [post.attachments, post.type])

  return (
    <div className="flex items-start gap-3">
      <Avatar className="h-9 w-9">
        <AvatarImage src={post.author.profileImageUrl || undefined} alt={authorName} />
        <AvatarFallback className="uppercase">
          {getInitials(post.author.firstName, post.author.lastName)}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-medium leading-tight">{authorName}</span>
              <span className="text-muted-foreground">• {post.audience}</span>
              <span className="border text-muted-foreground rounded px-1.5 py-0.5 text-xs">
                {typeLabelMap[post.type] ?? post.type}
              </span>
            </div>
            <span className="text-xs text-muted-foreground">{formatWhen(post.createdAt)}</span>
          </div>
          {post.type === "Article" && articleSection ? (
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm">
                  Read article
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full sm:w-[40vw] sm:max-w-[40vw] p-0">
                <SheetHeader className="border-b px-4 py-3">
                  <SheetTitle>{articleSection.title || "Untitled article"}</SheetTitle>
                  <SheetDescription>
                    Preview the full article without leaving your feed.
                  </SheetDescription>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto px-4 pb-6">
                  <div className="space-y-6">
                    {articleCoverAttachment ? (
                      <div className="overflow-hidden rounded-md border">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={articleCoverAttachment.url}
                          alt={articleSection.title || "Article cover"}
                          className="h-48 w-full object-cover"
                        />
                      </div>
                    ) : null}
                    {articleSection.summary ? (
                      <p className="text-muted-foreground text-base leading-relaxed">
                        {articleSection.summary}
                      </p>
                    ) : null}
                    <div className="rich-article-content space-y-4">
                      {articleSection.bodyPreview.length > 0 ? (
                        articleSection.bodyPreview.map((block, index) => (
                          <p key={`article-body-${post.id}-${index}`} className="text-base leading-relaxed">
                            {block.split(/\n/).map((line, lineIndex, lines) => (
                              <span key={`article-body-${post.id}-${index}-${lineIndex}`}>
                                {line}
                                {lineIndex < lines.length - 1 && <br />}
                              </span>
                            ))}
                          </p>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          This article has not added body content yet.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          ) : null}
        </div>
        <PostContent content={post.content} />
      </div>
    </div>
  )
})
