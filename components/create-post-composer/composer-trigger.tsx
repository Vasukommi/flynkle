"use client"

import { memo } from "react"

import { Card } from "@/components/ui/card"
import { DialogTrigger } from "@/components/ui/dialog"
import type { AuthUser } from "@/lib/api/auth"
import type { PostType } from "@/store/posts-store"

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
    <Card className="bg-background border p-2 sm:p-3">
      <div className="flex items-center gap-2.5">
        <ComposerAvatar user={user} className="h-8 w-8" />
        <DialogTrigger asChild>
          <button
            onClick={() => onOpen("QuickPost")}
            className="text-muted-foreground bg-muted/40 hover:bg-muted/60 w-full rounded-full px-3 py-1.5 text-left text-sm"
          >
            Share something with your network
          </button>
        </DialogTrigger>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {composerTypes.map(({ type, label, icon: Icon }) => (
          <button
            key={type}
            type="button"
            onClick={() => onOpen(type)}
            className="bg-muted/30 hover:bg-muted/50 text-muted-foreground flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition"
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>
    </Card>
  )
})
