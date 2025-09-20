import type { LucideIcon } from "lucide-react"
import { BarChart2, Film, FileText, PenSquare } from "lucide-react"

import type { PostType } from "@/store/posts-store"

export interface ComposerTypeConfig {
  type: PostType
  label: string
  helper: string
  icon: LucideIcon
}

export const COMPOSER_TYPES: ComposerTypeConfig[] = [
  {
    type: "QuickPost",
    label: "Quick post",
    helper: "Text & images",
    icon: PenSquare,
  },
  {
    type: "ShortVideo",
    label: "Short video",
    helper: "Share a clip",
    icon: Film,
  },
  {
    type: "Article",
    label: "Article",
    helper: "Long-form",
    icon: FileText,
  },
  {
    type: "Poll",
    label: "Poll",
    helper: "Ask & learn",
    icon: BarChart2,
  },
]
