"use client"

import {
  type CSSProperties,
  type ForwardRefExoticComponent,
  type RefAttributes,
  useEffect,
  useMemo,
  useRef,
} from "react"
import dynamic from "next/dynamic"
import type { APITypes, PlyrProps, PlyrSource } from "plyr-react"
import { cn } from "@/lib/utils"

const Plyr = dynamic(async () => (await import("plyr-react")).default, {
  ssr: false,
}) as ForwardRefExoticComponent<PlyrProps & RefAttributes<APITypes>>

const PLAYER_CONTROLS = [
  "play-large",
  "play",
  "progress",
  "current-time",
  "volume",
  "mute",
  "pip",
  "airplay",
  "settings",
  "fullscreen",
]

interface VideoPlayerProps {
  url: string
  poster?: string
  className?: string
}

export function VideoPlayer({ url, poster, className }: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const apiRef = useRef<APITypes | null>(null)
  const source = useMemo<PlyrSource>(() => ({
    type: "video",
    poster,
    sources: [{ src: url }],
  }), [poster, url])

  const options = useMemo(() => ({
    controls: PLAYER_CONTROLS,
    tooltips: { controls: true, seek: true },
    fullscreen: { enabled: true, fallback: true },
    youtube: { noCookie: true },
    hideControls: false,
  }), [])

  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) return
    const node = containerRef.current
    if (!node) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            apiRef.current?.plyr.pause()
          }
        }
      },
      { threshold: 0.25 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={containerRef}
      className={cn("relative w-full", className)}
      style={{ "--plyr-color-main": "var(--primary)", "--plyr-video-background": "transparent" } as CSSProperties}
    >
      <Plyr ref={apiRef} source={source} options={options} />
    </div>
  )
}
