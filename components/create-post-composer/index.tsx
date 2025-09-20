"use client"

import { Dialog } from "@/components/ui/dialog"

import { ComposerDialogContent } from "./composer-dialog-content"
import { ComposerTrigger } from "./composer-trigger"
import { useCreatePostComposerState } from "./use-create-post-composer-state"

export function CreatePostComposer() {
  const state = useCreatePostComposerState()

  return (
    <div className="w-full">
      <Dialog open={state.open} onOpenChange={state.handleOpenChange}>
        <ComposerTrigger
          user={state.user}
          composerTypes={state.composerTypes}
          onOpen={state.openComposerWithType}
        />
        <ComposerDialogContent state={state} />
      </Dialog>
    </div>
  )
}
