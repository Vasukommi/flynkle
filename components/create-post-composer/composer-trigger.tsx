"use client"

import { memo } from "react"
import { Sparkles, TrendingUp, Calendar, Plus } from "lucide-react"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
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
  return (
    <Card className="bg-gradient-to-br from-background to-muted/30 border-2 border-border/50 hover:border-primary/20 transition-all duration-200 p-3 sm:p-4 shadow-sm hover:shadow-md">
      {/* Header Section */}
      <div className="flex items-center gap-3 mb-4">
        <ComposerAvatar
          user={user}
          className="h-10 w-10 ring-2 ring-primary/10"
          fallbackClassName="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground"
        />
        <div className="flex-1">
          <DialogTrigger asChild>
            <button className="w-full text-left group">
              <div className="bg-muted/60 hover:bg-muted/80 group-hover:bg-primary/5 group-hover:border-primary/20 rounded-full px-4 py-3 border border-border/50 transition-all duration-200">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground group-hover:text-foreground text-sm">
                    Share your research insights...
                  </span>
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                    <Plus className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </div>
              </div>
            </button>
          </DialogTrigger>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3" />
            <span>Weekly posts: 3</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            <span>Last: 2 days ago</span>
          </div>
        </div>
        <Badge variant="outline" className="text-xs">
          Research Network
        </Badge>
      </div>

      {/* Enhanced Post Type Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
        {composerTypes.map(({ type, label, icon: Icon, category, color, gradient }) => (
          <Tooltip key={type}>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => onOpen(type)}
                className={cn(
                  "relative group p-3 rounded-xl transition-all duration-200 overflow-hidden",
                  "bg-gradient-to-br from-muted/40 to-muted/60 hover:from-primary/5 hover:to-primary/10",
                  "border border-border/50 hover:border-primary/30 hover:shadow-md hover:scale-105"
                )}
              >
                {/* Background Gradient Overlay */}
                <div className={cn(
                  "absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-200 bg-gradient-to-br",
                  gradient
                )} />

                <div className="relative flex flex-col items-center gap-2 text-center">
                  <div className={cn(
                    "p-2 rounded-lg bg-background/80 group-hover:bg-background transition-colors",
                    "group-hover:shadow-sm"
                  )}>
                    <Icon className={cn("h-4 w-4 transition-colors", color)} />
                  </div>

                  <div>
                    <div className="text-xs font-medium text-foreground group-hover:text-primary transition-colors">
                      {label}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5 leading-tight">
                      {category === "research" ? "Research" : category === "content" ? "Content" : "Engage"}
                    </div>
                  </div>
                </div>

                {/* Category Badge */}
                <div className="absolute top-1 right-1">
                  <div className={cn(
                    "w-2 h-2 rounded-full transition-opacity opacity-0 group-hover:opacity-100",
                    category === "research" ? "bg-purple-500" :
                      category === "content" ? "bg-blue-500" : "bg-orange-500"
                  )} />
                </div>
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <div className="text-center">
                <div className="font-medium">{label}</div>
                <div className="text-xs text-muted-foreground">{type === "ResearchUpdate" ? "Share findings & progress" : type === "QuickPost" ? "Quick thoughts & images" : type === "Article" ? "Long-form content" : type === "Poll" ? "Gather community input" : "Video content"}</div>
              </div>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </Card>
  )
})
