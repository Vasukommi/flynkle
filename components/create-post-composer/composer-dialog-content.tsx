"use client"

import { memo } from "react"

import { Button } from "@/components/ui/button"
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { Globe, Loader2, Users } from "lucide-react"
import type { Audience, PostType } from "@/store/posts-store"

import type { CreatePostComposerState } from "./use-create-post-composer-state"
import { ComposerAvatar } from "./avatar"
import { ArticleComposerForm, PollComposerForm, QuickPostForm, ShortVideoForm } from "./composer-forms"

interface ComposerDialogContentProps {
  state: CreatePostComposerState
}

export const ComposerDialogContent = memo(function ComposerDialogContent({
  state,
}: ComposerDialogContentProps) {
  const {
    user,
    audience,
    setAudience,
    article,
    activeType,
    setComposerType,
    composerTypes,
    quickPost,
    shortVideo,
    poll,
    canPost,
    isSubmitting,
    onPost,
    helperText,
    close,
  } = state

  return (
    <DialogContent className="sm:max-w-4xl overflow-hidden p-0">
      <div className="flex max-h-[85vh] flex-col">
        <div className="space-y-4 overflow-y-auto px-6 py-6">
          <DialogHeader>
            <DialogTitle>Create a post</DialogTitle>
            <DialogDescription>
              Choose the format that fits best. Keep it short and focused for quick engagement.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-start gap-3">
            <ComposerAvatar user={user} className="h-10 w-10" />
            <div className="flex-1">
              <AudienceSelector
                audience={audience}
                onChange={(next) => {
                  setAudience(next)
                  article.setAudience(next)
                }}
              />
            </div>
          </div>

          <div className="rounded-lg border bg-muted/20 px-3 pb-3 pt-4 text-sm sm:px-4">
            <ComposerTypeSelector
              activeType={activeType}
              composerTypes={composerTypes}
              onSelect={setComposerType}
            />
          </div>

          <div className="space-y-4">
            {activeType === "QuickPost" && <QuickPostForm state={quickPost} />}
            {activeType === "ShortVideo" && <ShortVideoForm state={shortVideo} />}
            {activeType === "Article" && (
              <ArticleComposerForm state={article} fallbackAudience={audience} />
            )}
            {activeType === "Poll" && <PollComposerForm state={poll} />}
          </div>
        </div>

        <DialogFooter className="flex shrink-0 items-center justify-between gap-3 border-t bg-background px-6 py-4">
          <div className="text-xs text-muted-foreground">{helperText}</div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button type="button" onClick={onPost} disabled={!canPost || isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Posting…
                </>
              ) : (
                "Post"
              )}
            </Button>
          </div>
        </DialogFooter>
      </div>
    </DialogContent>
  )
})

interface AudienceSelectorProps {
  audience: Audience
  onChange: (audience: Audience) => void
}

const AudienceSelector = memo(function AudienceSelector({
  audience,
  onChange,
}: AudienceSelectorProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          {audience === "Anyone" ? <Globe className="h-4 w-4 opacity-80" /> : <Users className="h-4 w-4 opacity-80" />}
          {audience}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>Choose audience</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => onChange("Anyone")}>
          <Globe className="h-4 w-4" /> Anyone
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onChange("Connections")}>
          <Users className="h-4 w-4" /> Connections
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
})

interface ComposerTypeSelectorProps {
  activeType: PostType
  composerTypes: CreatePostComposerState["composerTypes"]
  onSelect: (type: PostType) => void
}

const ComposerTypeSelector = memo(function ComposerTypeSelector({
  activeType,
  composerTypes,
  onSelect,
}: ComposerTypeSelectorProps) {
  return (
    <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto">
      {composerTypes.map(({ type, label, helper, icon: Icon }) => (
        <button
          key={type}
          type="button"
          onClick={() => onSelect(type)}
          className={cn(
            "bg-background border text-left shadow-sm transition hover:border-primary/60 hover:text-primary",
            "flex min-w-[140px] flex-1 snap-center items-start gap-3 rounded-md border px-3 py-2",
            activeType === type && "border-primary text-primary"
          )}
        >
          <Icon className="mt-0.5 h-4 w-4" />
          <div className="space-y-0.5">
            <div className="text-sm font-medium leading-tight">{label}</div>
            <div className="text-xs text-muted-foreground leading-tight">{helper}</div>
          </div>
        </button>
      ))}
    </div>
  )
})
