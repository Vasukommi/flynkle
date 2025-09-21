import type { LucideIcon } from "lucide-react"
import { 
  BarChart2, 
  Film, 
  FileText, 
  PenSquare, 
  Target,
  Users,
  Lightbulb
} from "lucide-react"

import type { PostType } from "@/store/posts-store"

export interface ComposerTypeConfig {
  type: PostType
  label: string
  helper: string
  icon: LucideIcon
  category: "content" | "research" | "engagement"
  color: string
  gradient: string
}

export const COMPOSER_TYPES: ComposerTypeConfig[] = [
  {
    type: "QuickPost",
    label: "Quick Update",
    helper: "Share thoughts & images",
    icon: PenSquare,
    category: "content",
    color: "text-blue-600",
    gradient: "from-blue-500 to-cyan-500"
  },
  {
    type: "Article",
    label: "Research Article",
    helper: "Long-form content",
    icon: FileText,
    category: "research",
    color: "text-green-600", 
    gradient: "from-green-500 to-emerald-500"
  },
  {
    type: "ResearchUpdate",
    label: "Research Update",
    helper: "Share findings & progress",
    icon: Target,
    category: "research",
    color: "text-purple-600",
    gradient: "from-purple-500 to-indigo-500"
  },
  {
    type: "Poll",
    label: "Community Poll",
    helper: "Gather opinions",
    icon: BarChart2,
    category: "engagement",
    color: "text-orange-600",
    gradient: "from-orange-500 to-red-500"
  },
  {
    type: "ShortVideo",
    label: "Video Update",
    helper: "Share visual content",
    icon: Film,
    category: "content",
    color: "text-pink-600",
    gradient: "from-pink-500 to-rose-500"
  },
]
