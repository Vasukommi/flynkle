"use client"

import { memo, useEffect, useMemo, useState } from "react"
import {
  ChevronDown,
  ChevronUp,
  Hash,
  AtSign,
  Copy,
  Clock,
  BookOpen,
  Link
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface PostContentProps {
  content?: string | null
  enableFormatting?: boolean
  showReadingTime?: boolean
  onHashtagClick?: (hashtag: string) => void
  onMentionClick?: (mention: string) => void
  maxLines?: number
  variant?: "default" | "compact" | "expanded"
}

export const PostContent = memo(function PostContent({
  content,
  enableFormatting = true,
  showReadingTime = false,
  onHashtagClick,
  onMentionClick,
  maxLines = 6,
  variant = "default"
}: PostContentProps) {
  const trimmedContent = useMemo(() => (content ?? "").trim(), [content])
  const [expanded, setExpanded] = useState(false)

  const contentAnalysis = useMemo(() => {
    if (!trimmedContent) return null

    const lines = trimmedContent.split(/\r?\n/)
    const words = trimmedContent.split(/\s+/).filter(Boolean)
    const characters = trimmedContent.length
    const readingTime = Math.ceil(words.length / 200)

    const hashtags = [...trimmedContent.matchAll(/#(\w+)/g)].map(match => match[1])
    const mentions = [...trimmedContent.matchAll(/@(\w+)/g)].map(match => match[1])
    const urls = [...trimmedContent.matchAll(/https?:\/\/[^\s]+/g)].map(match => match[0])
    const dois = [...trimmedContent.matchAll(/10\.\d{4,}\/[^\s]+/g)].map(match => match[0])
    const citations = [...trimmedContent.matchAll(/\[(\d+)\]/g)].map(match => match[1])

    return {
      lines: lines.length,
      words: words.length,
      characters,
      readingTime,
      hashtags: [...new Set(hashtags)],
      mentions: [...new Set(mentions)],
      urls: [...new Set(urls)],
      dois: [...new Set(dois)],
      citations: [...new Set(citations)]
    }
  }, [trimmedContent])

  const shouldClamp = useMemo(() => {
    if (!trimmedContent || variant === "expanded") return false
    return trimmedContent.length > 300 || (contentAnalysis?.lines || 0) > maxLines
  }, [trimmedContent, contentAnalysis, maxLines, variant])

  useEffect(() => {
    setExpanded(false)
  }, [trimmedContent])

  if (!trimmedContent) {
    return null
  }

  const formatContent = (text: string) => {
    if (!enableFormatting) return text

    let formattedText = text

    formattedText = formattedText.replace(
      /#(\w+)/g,
      '<span class="hashtag text-primary font-medium cursor-pointer hover:text-primary/80 hover:underline transition-colors" data-hashtag="$1">#$1</span>'
    )

    formattedText = formattedText.replace(
      /@(\w+)/g,
      '<span class="mention text-blue-600 font-medium cursor-pointer hover:text-blue-500 hover:underline transition-colors" data-mention="$1">@$1</span>'
    )

    formattedText = formattedText.replace(
      /(10\.\d{4,}\/[^\s]+)/g,
      '<a href="https://doi.org/$1" target="_blank" rel="noopener noreferrer" class="doi text-green-600 font-medium hover:text-green-500 underline">doi:$1</a>'
    )

    formattedText = formattedText.replace(
      /(https?:\/\/[^\s]+)/g,
      '<a href="$1" target="_blank" rel="noopener noreferrer" class="url text-primary hover:text-primary/80 underline break-all">$1</a>'
    )

    formattedText = formattedText.replace(
      /\[(\d+)\]/g,
      '<span class="citation text-xs bg-muted px-1 py-0.5 rounded font-medium cursor-pointer hover:bg-muted/80" data-citation="$1">[$1]</span>'
    )

    return formattedText
  }

  const handleContentClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement

    if (target.classList.contains('hashtag')) {
      const hashtag = target.getAttribute('data-hashtag')
      if (hashtag && onHashtagClick) {
        e.preventDefault()
        onHashtagClick(hashtag)
      }
    }

    if (target.classList.contains('mention')) {
      const mention = target.getAttribute('data-mention')
      if (mention && onMentionClick) {
        e.preventDefault()
        onMentionClick(mention)
      }
    }

    if (target.classList.contains('citation')) {
      const citation = target.getAttribute('data-citation')
      if (citation) {
        toast.info(`Citation [${citation}] - Feature coming soon!`)
      }
    }
  }

  const copyContent = async () => {
    try {
      await navigator.clipboard.writeText(trimmedContent)
      toast.success("Content copied to clipboard")
    } catch (error) {
      toast.error("Failed to copy content")
    }
  }

  return (
    <div className={cn(
      "space-y-3",
      variant === "compact" && "space-y-2"
    )}>
      <div className="relative group">
        <div
          className={cn(
            "prose prose-sm max-w-none leading-relaxed text-foreground",
            "whitespace-pre-wrap break-words",
            variant === "compact" ? "text-sm" : "text-sm sm:text-base",
            !expanded && shouldClamp && `line-clamp-${maxLines}`,
            "selection:bg-primary/20"
          )}
          dangerouslySetInnerHTML={{
            __html: formatContent(trimmedContent)
          }}
          onClick={handleContentClick}
        />

        {!expanded && shouldClamp && (
          <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-background via-background/80 to-transparent pointer-events-none" />
        )}

        <div className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 bg-background/80 hover:bg-background shadow-sm"
                onClick={copyContent}
              >
                <Copy className="h-3 w-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Copy text</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {shouldClamp && (
        <div className="flex justify-start">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1 text-xs h-7 px-2 text-muted-foreground hover:text-foreground"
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
                Read more
              </>
            )}
          </Button>
        </div>
      )}

      {contentAnalysis && (contentAnalysis.hashtags.length > 0 || contentAnalysis.mentions.length > 0 || contentAnalysis.dois.length > 0) && (
        <div className="flex items-center gap-2 flex-wrap">
          {contentAnalysis.hashtags.slice(0, 3).map((hashtag) => (
            <Tooltip key={hashtag}>
              <TooltipTrigger asChild>
                <Badge
                  variant="secondary"
                  className="text-xs cursor-pointer hover:bg-primary/10 transition-colors"
                  onClick={() => onHashtagClick?.(hashtag)}
                >
                  <Hash className="h-2.5 w-2.5 mr-1" />
                  {hashtag}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>Explore #{hashtag}</TooltipContent>
            </Tooltip>
          ))}

          {contentAnalysis.hashtags.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{contentAnalysis.hashtags.length - 3}
            </Badge>
          )}

          {contentAnalysis.mentions.slice(0, 2).map((mention) => (
            <Badge
              key={mention}
              variant="outline"
              className="text-xs cursor-pointer hover:bg-blue-50 transition-colors"
              onClick={() => onMentionClick?.(mention)}
            >
              <AtSign className="h-2.5 w-2.5 mr-1" />
              {mention}
            </Badge>
          ))}

          {contentAnalysis.dois.length > 0 && (
            <Badge variant="outline" className="text-xs gap-1">
              <BookOpen className="h-2.5 w-2.5" />
              {contentAnalysis.dois.length} DOI{contentAnalysis.dois.length > 1 ? 's' : ''}
            </Badge>
          )}

          {showReadingTime && contentAnalysis.readingTime > 1 && (
            <Badge variant="outline" className="text-xs gap-1 ml-auto">
              <Clock className="h-2.5 w-2.5" />
              {contentAnalysis.readingTime}m
            </Badge>
          )}
        </div>
      )}

      {expanded && contentAnalysis && (
        <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span>{contentAnalysis.words} words</span>
              <span>{contentAnalysis.lines} lines</span>
              {contentAnalysis.readingTime > 0 && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {contentAnalysis.readingTime}m read
                </span>
              )}
            </div>

            {(contentAnalysis.urls.length > 0 || contentAnalysis.dois.length > 0 || contentAnalysis.citations.length > 0) && (
              <div className="flex items-center gap-3">
                {contentAnalysis.urls.length > 0 && (
                  <span className="flex items-center gap-1">
                    <Link className="h-3 w-3" />
                    {contentAnalysis.urls.length} link{contentAnalysis.urls.length > 1 ? 's' : ''}
                  </span>
                )}
                {contentAnalysis.dois.length > 0 && (
                  <span className="flex items-center gap-1">
                    <BookOpen className="h-3 w-3" />
                    {contentAnalysis.dois.length} DOI{contentAnalysis.dois.length > 1 ? 's' : ''}
                  </span>
                )}
                {contentAnalysis.citations.length > 0 && (
                  <span>{contentAnalysis.citations.length} citation{contentAnalysis.citations.length > 1 ? 's' : ''}</span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
})
