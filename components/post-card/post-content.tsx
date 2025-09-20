"use client"

import { memo, useEffect, useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface PostContentProps {
  content?: string | null
}

export const PostContent = memo(function PostContent({ content }: PostContentProps) {
  const trimmedContent = useMemo(() => (content ?? "").trim(), [content])

  const shouldClamp = useMemo(() => {
    if (!trimmedContent) return false
    const lineCount = trimmedContent.split(/\r?\n/).length
    return trimmedContent.length > 280 || lineCount > 6
  }, [trimmedContent])

  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    setExpanded(false)
  }, [trimmedContent])

  if (!trimmedContent) {
    return null
  }

  return (
    <div className="mt-2">
      <div
        className={cn(
          "whitespace-pre-wrap text-sm sm:text-base",
          !expanded && shouldClamp && "line-clamp-6",
        )}
      >
        {content}
      </div>
      {shouldClamp ? (
        <Button
          variant="link"
          size="sm"
          className="mt-1 h-auto px-0"
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? "Show less" : "Show more"}
        </Button>
      ) : null}
    </div>
  )
})
