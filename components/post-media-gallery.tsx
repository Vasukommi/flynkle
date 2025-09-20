"use client"

import Image from "next/image"
import type { Attachment } from "@/store/posts-store"
import { cn } from "@/lib/utils"
import { VideoPlayer } from "@/components/video-player"
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { ChevronLeft, ChevronRight, X, Maximize2, Minimize2 } from "lucide-react"

const BASE_TILE_CLASSES = "relative overflow-hidden bg-muted/40" as const

function clampAspect(ratio: number) {
  return Math.min(Math.max(ratio, 0.7), 1.8)
}

function useAttachmentAspect(attachment: Attachment) {
  const [aspect, setAspect] = useState<number | null>(attachment.kind === "video" ? 16 / 9 : null)

  useEffect(() => {
    if (attachment.kind !== "image") return
    let cancelled = false
    const img = new Image()
    img.src = attachment.url
    if (img.complete) {
      const ratio = img.naturalWidth / img.naturalHeight || 1
      if (!cancelled) setAspect(clampAspect(ratio))
      return
    }

    img.onload = () => {
      if (cancelled) return
      const ratio = img.naturalWidth / img.naturalHeight || 1
      setAspect(clampAspect(ratio))
    }
    img.onerror = () => {
      if (!cancelled) setAspect(1)
    }
    return () => {
      cancelled = true
    }
  }, [attachment.kind, attachment.url])

  return aspect ?? 1
}

function getTileClass(count: number, index: number) {
  switch (count) {
    case 1:
      return BASE_TILE_CLASSES
    case 2:
      return BASE_TILE_CLASSES
    case 3:
      if (index === 0) {
        return cn(
          BASE_TILE_CLASSES,
          "col-span-1 row-span-2 min-h-[260px] sm:min-h-[360px]",
        )
      }
      return BASE_TILE_CLASSES
    default:
      return BASE_TILE_CLASSES
  }
}

interface PostMediaGalleryProps {
  attachments: Attachment[]
}

function PostMediaGalleryImpl({ attachments }: PostMediaGalleryProps) {
  const displayItems = useMemo(() => attachments.filter((a) => a.kind !== "file"), [attachments])
  const total = displayItems.length
  const maxTiles = total > 4 ? 4 : total
  const tiles = displayItems.slice(0, maxTiles)
  const remainder = total - maxTiles
  const [viewerIndex, setViewerIndex] = useState<number | null>(null)
  const viewerOpen = viewerIndex !== null

  const openViewer = useCallback((index: number) => {
    setViewerIndex(index)
  }, [])

  const closeViewer = useCallback(() => {
    setViewerIndex(null)
  }, [])

  const goToNext = useCallback(() => {
    setViewerIndex((prev) => {
      if (prev === null || total === 0) return prev
      return (prev + 1) % total
    })
  }, [total])

  const goToPrev = useCallback(() => {
    setViewerIndex((prev) => {
      if (prev === null || total === 0) return prev
      return (prev - 1 + total) % total
    })
  }, [total])

  useEffect(() => {
    if (viewerIndex === null || total <= 1) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") {
        e.preventDefault()
        goToNext()
      } else if (e.key === "ArrowLeft") {
        e.preventDefault()
        goToPrev()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [viewerIndex, total, goToNext, goToPrev])

  if (total === 0) return null

  const gridClasses = (() => {
    switch (total) {
      case 1:
        return "grid gap-2"
      case 2:
        return "grid grid-cols-2 gap-2"
      case 3:
        return "grid grid-cols-[2fr_1fr] grid-rows-2 gap-2"
      default:
        return "grid grid-cols-2 grid-rows-2 gap-2"
    }
  })()

  return (
    <>
      <div className="-mx-3 sm:-mx-4">
        <div className={cn(gridClasses)}>
          {tiles.map((attachment, index) => (
            <GalleryTile
              key={`${attachment.id}-${index}`}
              attachment={attachment}
              index={index}
              total={total}
              remainder={remainder}
              showOverlay={remainder > 0 && index === tiles.length - 1}
              onOpen={() => openViewer(index)}
            />
          ))}
        </div>
      </div>

      <MediaViewer
        open={viewerOpen}
        onOpenChange={(open) => {
          if (!open) closeViewer()
        }}
        attachments={displayItems}
        index={viewerIndex ?? 0}
        onNext={goToNext}
        onPrev={goToPrev}
      />
    </>
  )
}

interface GalleryTileProps {
  attachment: Attachment
  index: number
  total: number
  remainder: number
  showOverlay: boolean
  onOpen: () => void
}

function GalleryTile({ attachment, index, total, remainder, showOverlay, onOpen }: GalleryTileProps) {
  const tileClass = getTileClass(total, index)
  const aspect = useAttachmentAspect(attachment)
  const style: CSSProperties = {
    aspectRatio: total === 3 && index === 0 ? undefined : aspect,
  }
  const mediaClass = cn("absolute inset-0 h-full w-full object-cover object-center")
  const isImage = attachment.kind === "image"
  const canOpenViewer = (isImage && total > 1) || showOverlay
  const tileSizes =
    total === 1
      ? "100vw"
      : total === 2
        ? "(max-width: 768px) 100vw, 50vw"
        : "(max-width: 768px) 100vw, 33vw"

  return (
    <div className={cn(tileClass, "group relative")} style={style}>
      {attachment.kind === "image" ? (
        <Image
          src={attachment.url}
          alt={attachment.name || "attachment"}
          fill
          className={mediaClass}
          sizes={tileSizes}
          priority={index === 0}
        />
      ) : (
        <div className="absolute inset-0">
          <VideoPlayer url={attachment.url} className="h-full" />
        </div>
      )}

      {showOverlay && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-foreground/70 text-primary-foreground text-2xl font-semibold">
          +{remainder}
        </div>
      )}

      {canOpenViewer && (
        <button
          type="button"
          onClick={onOpen}
          className="absolute inset-0 z-10 flex items-center justify-center bg-black/0 transition-all duration-200 cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 group-hover:bg-black/20 group-hover:backdrop-blur-[1px]"
          aria-label="Open media viewer"
        >
          {isImage && total > 1 && !showOverlay && (
            <Maximize2 className="size-4 text-white/90 opacity-0 -translate-y-1 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100" />
          )}
        </button>
      )}
    </div>
  )
}

interface MediaViewerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  attachments: Attachment[]
  index: number
  onNext: () => void
  onPrev: () => void
}

function MediaViewer({ open, onOpenChange, attachments, index, onNext, onPrev }: MediaViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const clampedIndex = attachments.length > 0 ? Math.min(Math.max(index, 0), attachments.length - 1) : 0
  const active = attachments[clampedIndex]
  const viewerAspect = useAttachmentAspect(
    active ?? {
      id: "__fallback__",
      url: "",
      kind: "image",
    },
  )

  const exitFullscreen = useCallback(async () => {
    if (typeof document === "undefined") return
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen()
      } catch {
        // ignore
      }
    }
  }, [])

  const toggleFullscreen = useCallback(async () => {
    if (typeof document === "undefined") return
    const node = containerRef.current
    if (!node) return

    if (document.fullscreenElement === node) {
      await exitFullscreen()
    } else {
      try {
        await node.requestFullscreen()
      } catch {
        // ignore
      }
    }
  }, [exitFullscreen])

  useEffect(() => {
    if (typeof document === "undefined") return
    function handleFullscreenChange() {
      const node = containerRef.current
      setIsFullscreen(document.fullscreenElement === node)
    }
    document.addEventListener("fullscreenchange", handleFullscreenChange)
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange)
  }, [])

  useEffect(() => {
    if (!open) {
      void exitFullscreen()
      setIsFullscreen(false)
    }
  }, [open, exitFullscreen])

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "f" || e.key === "F") {
        e.preventDefault()
        void toggleFullscreen()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, toggleFullscreen])

  if (!active) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-w-[min(96vw,1100px)] w-full border-none bg-transparent p-0 shadow-none"
      >
        <div
          ref={containerRef}
          className={cn(
            "relative flex w-full flex-col items-center gap-3 bg-black/90 p-4 text-white",
            isFullscreen ? "h-full justify-center" : "rounded-lg",
          )}
          style={isFullscreen ? { width: "100vw", height: "100vh" } : undefined}
        >
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="absolute right-5 top-5 inline-flex items-center justify-center rounded-full bg-black/60 p-2 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            aria-label="Close viewer"
          >
            <X className="size-4" />
          </button>

          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            className="absolute right-16 top-5 inline-flex items-center justify-center rounded-full bg-black/60 p-2 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            aria-label={isFullscreen ? "Exit full screen" : "Enter full screen"}
          >
            {isFullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </button>

          {attachments.length > 1 && (
            <>
              <button
                type="button"
                onClick={onPrev}
                className="absolute left-5 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                aria-label="Previous media"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={onNext}
                className="absolute right-5 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                aria-label="Next media"
              >
                <ChevronRight className="size-5" />
              </button>
            </>
          )}

          <div className="flex w-full items-center justify-center">
            {active && active.kind === "image" ? (
              <div
                className="relative w-full max-w-[min(90vw,960px)]"
                style={{ aspectRatio: viewerAspect, maxHeight: "80vh" }}
              >
                <Image
                  src={active.url}
                  alt={active.name || "attachment"}
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 100vw, min(960px, 90vw)"
                  priority
                />
              </div>
            ) : active ? (
              <div className="w-full max-w-[min(90vw,960px)]">
                <VideoPlayer key={active.url} url={active.url} className="w-full" />
              </div>
            ) : null}
          </div>

          <div className="flex w-full items-center justify-between text-sm text-white/80">
            <span>
              {index + 1} / {attachments.length}
            </span>
            {active.name && <span className="truncate">{active.name}</span>}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export const PostMediaGallery = memo(PostMediaGalleryImpl)
