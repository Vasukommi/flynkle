import type { Comment, Post } from "@/store/posts-store"

export const typeLabelMap: Record<Post["type"], string> = {
  QuickPost: "Quick post",
  ShortVideo: "Short video",
  Article: "Article",
  Poll: "Poll",
  ResearchUpdate: "Research update",
}

export function formatWhen(ts: string | number) {
  const d = new Date(ts)
  return d.toLocaleString()
}

export function getFullName(
  firstName?: string | null,
  lastName?: string | null,
  fallback = "Unknown",
) {
  const first = (firstName || "").trim()
  const last = (lastName || "").trim()
  const combined = [first, last].filter(Boolean).join(" ")
  return combined || fallback
}

export function getInitials(
  firstName?: string | null,
  lastName?: string | null,
  fallback = "U",
) {
  const first = (firstName || "").trim()
  const last = (lastName || "").trim()
  if (first || last) return `${first?.[0] ?? ""}${last?.[0] ?? ""}`.toUpperCase() || fallback
  return fallback
}

export function getCommentChildrenMap(comments: Comment[] | undefined) {
  const map = new Map<string | null, Comment[]>()
  if (!comments) {
    return map
  }

  for (const comment of comments) {
    const key = comment.parentId
    if (!map.has(key)) {
      map.set(key, [])
    }
    map.get(key)!.push(comment)
  }

  return map
}
