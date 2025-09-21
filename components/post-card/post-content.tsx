"use client"

import { memo, useEffect, useMemo, useState } from "react"
import {
  ChevronDown,
  ChevronUp,
  Hash,
  AtSign,
  ExternalLink,
  Quote,
  Sparkles,
  Search
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

interface PostContentProps {
  content?: string | null
  enableFormatting?: boolean
  showReadingTime?: boolean
  onHashtagClick?: (hashtag: string) => void
  onMentionClick?: (mention: string) => void
}

export const PostContent = memo(function PostContent({
  content,
  enableFormatting = true,
  showReadingTime = false,
  onHashtagClick,
  onMentionClick
}: PostContentProps) {
  const trimmedContent = useMemo(() => (content ?? "").trim(), [content])
  const [expanded, setExpanded] = useState(false)
  const [isHighlighting, setIsHighlighting] = useState(false)

  // Content analysis
  const contentAnalysis = useMemo(() => {
    if (!trimmedContent) return null

    const lines = trimmedContent.split(/\r?\n/)
    const words = trimmedContent.split(/\s+/).filter(Boolean)
    const characters = trimmedContent.length
    const readingTime = Math.ceil(words.length / 200) // Average reading speed

    // Extract hashtags and mentions
    const hashtags = [...trimmedContent.matchAll(/#(\w+)/g)].map(match => match[1])
    const mentions = [...trimmedContent.matchAll(/@(\w+)/g)].map(match => match[1])

    // Extract URLs
    const urls = [...trimmedContent.matchAll(/https?:\/\/[^\s]+/g)].map(match => match[0])

    return {
      lines: lines.length,
      words: words.length,
      characters,
      readingTime,
      hashtags: [...new Set(hashtags)],
      mentions: [...new Set(mentions)],
      urls: [...new Set(urls)]
    }
  }, [trimmedContent])

  const shouldClamp = useMemo(() => {
    if (!trimmedContent) return false
    return trimmedContent.length > 400 || (contentAnalysis?.lines || 0) > 8
  }, [trimmedContent, contentAnalysis])

  useEffect(() => {
    setExpanded(false)
  }, [trimmedContent])

  if (!trimmedContent) {
    return null
  }

  // Format content with hashtags, mentions, and links
  const formatContent = (text: string) => {
    if (!enableFormatting) return text

    let formattedText = text

    // Replace hashtags
    formattedText = formattedText.replace(
      /#(\w+)/g,
      '<span class="hashtag text-primary font-medium cursor-pointer hover:text-primary/80" data-hashtag="$1">#$1</span>'
    )

    // Replace mentions
    formattedText = formattedText.replace(
      /@(\w+)/g,
      '<span class="mention text-blue-600 font-medium cursor-pointer hover:text-blue-500" data-mention="$1">@$1</span>'
    )

    // Replace URLs
    formattedText = formattedText.replace(
      /(https?:\/\/[^\s]+)/g,
      '<a href="$1" target="_blank" rel="noopener noreferrer" class="text-primary underline hover:text-primary/80 inline-flex items-center gap-1">$1 <svg class="h-3 w-3" fill="currentColor" viewBox="0 0 20 20"><path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z"></path><path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z"></path></svg></a>'
    )

    return formattedText
  }

  const handleContentClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement

    if (target.classList.contains('hashtag')) {
      const hashtag = target.getAttribute('data-hashtag')
      if (hashtag && onHashtagClick) {
        onHashtagClick(hashtag)
      }
    }

    if (target.classList.contains('mention')) {
      const mention = target.getAttribute('data-mention')
      if (mention && onMentionClick) {
        onMentionClick(mention)
      }
    }
  }

  return (
    <div className="mt-3 space-y-3">
      {/* Content */}
      <div className="relative">
        <div
          className={cn(
            "prose prose-sm max-w-none text-sm sm:text-base leading-relaxed",
            "whitespace-pre-wrap break-words",
            !expanded && shouldClamp && "line-clamp-8",
            isHighlighting && "select-all"
          )}
          dangerouslySetInnerHTML={{
            __html: formatContent(trimmedContent)
          }}
          onClick={handleContentClick}
        />

        {/* Fade overlay for clamped content */}
        {!expanded && shouldClamp && (
          <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-background to-transparent pointer-events-none" />
        )}
      </div>

      {/* Content Metadata */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Reading Time */}
          {showReadingTime && contentAnalysis && contentAnalysis.readingTime > 1 && (
            <Badge variant="outline" className="text-xs gap-1">
              <Sparkles className="h-3 w-3" />
              {contentAnalysis.readingTime}m read
            </Badge>
          )}

          {/* Hashtags */}
          {contentAnalysis?.hashtags.slice(0, 3).map((hashtag) => (
            <Tooltip key={hashtag}>
              <TooltipTrigger asChild>
                <Badge
                  variant="secondary"
                  className="text-xs cursor-pointer hover:bg-primary/10"
                  onClick={() => onHashtagClick?.(hashtag)}
                >
                  <Hash className="h-3 w-3 mr-0.5" />
                  {hashtag}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>Explore #{hashtag}</TooltipContent>
            </Tooltip>
          ))}

          {/* More hashtags indicator */}
          {contentAnalysis && contentAnalysis.hashtags.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{contentAnalysis.hashtags.length - 3} more tags
            </Badge>
          )}

          {/* Mentions */}
          {contentAnalysis?.mentions.slice(0, 2).map((mention) => (
            <Badge
              key={mention}
              variant="outline"
              className="text-xs cursor-pointer hover:bg-blue-50"
              onClick={() => onMentionClick?.(mention)}
            >
              <AtSign className="h-3 w-3 mr-0.5" />
              {mention}
            </Badge>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1">
          {/* Text Selection Helper */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                onMouseDown={() => setIsHighlighting(true)}
                onMouseUp={() => setIsHighlighting(false)}
              >
                <Search className="h-3 w-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Select text to search</TooltipContent>
          </Tooltip>

          {/* Expand/Collapse Button */}
          {shouldClamp && (
            <Button
              variant="ghost"
              size="sm"
              className="gap-1 text-xs h-6"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? (
                <>
                  <ChevronUp className="h-3 w-3" />
                  Show less
                </>
              ) : (
                <>
                  <ChevronDown className="h-3 w-3" />
                  Show more
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Content Statistics */}
      {expanded && contentAnalysis && (
        <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span>{contentAnalysis.words} words</span>
            <span>{contentAnalysis.characters} characters</span>
            <span>{contentAnalysis.lines} lines</span>
          </div>
          {contentAnalysis.readingTime > 1 && (
            <span>{contentAnalysis.readingTime} minute read</span>
          )}
        </div>
      )}
    </div>
  )
})
