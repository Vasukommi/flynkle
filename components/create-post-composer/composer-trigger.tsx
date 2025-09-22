"use client"

import { memo } from "react"
import { Sparkles, Plus, Edit, FileText, BarChart3, Video, MessageSquare } from "lucide-react"

import { Card } from "@/components/ui/card"
import { DialogTrigger } from "@/components/ui/dialog"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from "@/components/ui/tooltip"
import type { AuthUser } from "@/lib/api/auth"
import type { PostType } from "@/store/posts-store"
import { cn } from "@/lib/utils"

import { ComposerAvatar } from "./avatar"
import type { ComposerTypeConfig } from "./constants"

interface ComposerTriggerProps {
  user: AuthUser | null
  composerTypes: ComposerTypeConfig[]
  onOpen: (type: PostType) => void
}

export const ComposerTrigger = memo(function ComposerTrigger({
  user,
  composerTypes,
  onOpen,
}: ComposerTriggerProps) {
  const quickActions = [
    { type: "QuickPost", icon: Edit, color: "text-blue-600" },
    { type: "Article", icon: FileText, color: "text-green-600" },
    { type: "ResearchUpdate", icon: BarChart3, color: "text-purple-600" },
    { type: "Poll", icon: MessageSquare, color: "text-orange-600" },
    { type: "VideoUpdate", icon: Video, color: "text-red-600" },
  ]

  return (
    <Card className="p-3 hover:shadow-md transition-all duration-200">
      <div className="flex items-center gap-3">
        <ComposerAvatar
          user={user}
          className="h-8 w-8"
          fallbackClassName="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground"
        />

        <div className="flex-1">
          <DialogTrigger asChild>
            <button className="w-full text-left group">
              <div className="bg-muted/60 hover:bg-muted/80 group-hover:bg-primary/5 rounded-full px-3 py-2 border border-border/50 transition-all duration-200">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground group-hover:text-foreground text-sm">
                    Share your research insights...
                  </span>
                  <Plus className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </div>
            </button>
          </DialogTrigger>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/30">
        <div className="flex items-center gap-1">
          {quickActions.map(({ type, icon: Icon, color }) => (
            <Tooltip key={type}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => onOpen(type as PostType)}
                  className="p-2 rounded-lg hover:bg-muted/50 transition-colors group"
                >
                  <Icon className={cn("h-4 w-4 transition-colors", color, "group-hover:scale-110")} />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <div className="text-xs">
                  {type === "QuickPost" ? "Quick Update" :
                    type === "Article" ? "Research Article" :
                      type === "ResearchUpdate" ? "Research Update" :
                        type === "Poll" ? "Community Poll" : "Video Update"}
                </div>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Sparkles className="h-3 w-3" />
          <span>3 posts this week</span>
        </div>
      </div>
    </Card>
  )
})
