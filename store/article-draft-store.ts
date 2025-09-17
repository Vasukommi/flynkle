import { create } from "zustand"

import type { Audience } from "@/store/posts-store"

type ArticleDraft = {
  title: string
  summary: string
  body: string
  coverFile: File | null
  audience: Audience
}

type ArticleDraftStore = {
  draft: ArticleDraft
  setTitle: (title: string) => void
  setSummary: (summary: string) => void
  setBody: (body: string) => void
  setCoverFile: (file: File | null) => void
  setAudience: (audience: Audience) => void
  reset: () => void
}

const emptyDraft: ArticleDraft = {
  title: "",
  summary: "",
  body: "",
  coverFile: null,
  audience: "Anyone",
}

export const useArticleDraftStore = create<ArticleDraftStore>((set) => ({
  draft: emptyDraft,
  setTitle: (title) =>
    set((state) => ({
      draft: { ...state.draft, title },
    })),
  setSummary: (summary) =>
    set((state) => ({
      draft: { ...state.draft, summary },
    })),
  setBody: (body) =>
    set((state) => ({
      draft: { ...state.draft, body },
    })),
  setCoverFile: (coverFile) =>
    set((state) => ({
      draft: { ...state.draft, coverFile },
    })),
  setAudience: (audience) =>
    set((state) => ({
      draft: { ...state.draft, audience },
    })),
  reset: () => set({ draft: { ...emptyDraft } }),
}))
