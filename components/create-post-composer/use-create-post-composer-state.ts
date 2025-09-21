"use client"

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type MutableRefObject,
} from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { uploadFileToMedia } from "@/lib/media-upload"
import type { AuthUser } from "@/lib/api/auth"
import type { MediaAttachmentState } from "@/types/media"
import { useAuthStore } from "@/store/auth-store"
import { useArticleDraftStore } from "@/store/article-draft-store"
import { usePostsStore, type Audience, type PostType } from "@/store/posts-store"

import { COMPOSER_TYPES, type ComposerTypeConfig } from "./constants"

function makeLocalId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

// Enhanced interfaces for better analytics and features
export interface PostAnalytics {
  wordCount: number
  characterCount: number
  readingTime: number
  engagementPotential: number
  sentiment: "positive" | "neutral" | "professional"
}

export interface WritingTip {
  type: "info" | "warning" | "suggestion" | "success"
  text: string
  icon: string
}

export interface QuickPostUploadState {
  uploading: boolean
  errored: boolean
  uploadedCount: number
}

export interface QuickPostComposerState {
  text: string
  setText: (value: string) => void
  attachments: MediaAttachmentState[]
  uploadState: QuickPostUploadState
  fileInputRef: MutableRefObject<HTMLInputElement | null>
  onImagesChange: (event: ChangeEvent<HTMLInputElement>) => void
  removeAttachment: (id: string) => void
  // Enhanced features
  analytics: PostAnalytics
  tags: string[]
  addTag: (tag: string) => void
  removeTag: (tag: string) => void
  mentionedUsers: string[]
  addMention: (user: string) => void
  removeMention: (user: string) => void
}

export interface ShortVideoComposerState {
  caption: string
  setCaption: (value: string) => void
  attachment: MediaAttachmentState | null
  uploadStatus: MediaAttachmentState["status"] | "idle"
  fileInputRef: MutableRefObject<HTMLInputElement | null>
  onVideoChange: (event: ChangeEvent<HTMLInputElement>) => void
  clear: () => void
  // Enhanced features
  analytics: PostAnalytics
  tags: string[]
  addTag: (tag: string) => void
  removeTag: (tag: string) => void
}

export interface ArticleComposerState {
  title: string
  summary: string
  body: string
  setTitle: (value: string) => void
  setSummary: (value: string) => void
  setBody: (value: string) => void
  audience: Audience
  setAudience: (value: Audience) => void
  coverFile: File | null
  coverUpload: MediaAttachmentState | null
  coverDisplayUrl: string | null
  isCoverUploading: boolean
  coverHasError: boolean
  fileInputRef: MutableRefObject<HTMLInputElement | null>
  onCoverChange: (event: ChangeEvent<HTMLInputElement>) => void
  clearCover: () => void
  bodyPreviewBlocks: string[][]
  openFullComposer: () => void
  // Enhanced features
  analytics: PostAnalytics
  tags: string[]
  collaborators: string[]
  addTag: (tag: string) => void
  removeTag: (tag: string) => void
  addCollaborator: (collaborator: string) => void
  removeCollaborator: (collaborator: string) => void
  scheduledDate: Date | null
  setScheduledDate: (date: Date | null) => void
  linkedPublications: string[]
  addLinkedPublication: (publication: string) => void
  removeLinkedPublication: (publication: string) => void
}

export interface PollComposerState {
  question: string
  setQuestion: (value: string) => void
  options: string[]
  addOption: () => void
  updateOption: (index: number, value: string) => void
  removeOption: (index: number) => void
  // Enhanced features
  analytics: PostAnalytics
  expirationDays: number
  setExpirationDays: (days: number) => void
  allowMultipleChoice: boolean
  setAllowMultipleChoice: (allow: boolean) => void
  anonymousVoting: boolean
  setAnonymousVoting: (anonymous: boolean) => void
}

// New interface for research updates
export interface ResearchUpdateComposerState {
  content: string
  setContent: (value: string) => void
  updateType: "progress" | "finding" | "methodology" | "publication" | "collaboration"
  setUpdateType: (type: ResearchUpdateComposerState["updateType"]) => void
  attachments: MediaAttachmentState[]
  uploadState: QuickPostUploadState
  fileInputRef: MutableRefObject<HTMLInputElement | null>
  onFilesChange: (event: ChangeEvent<HTMLInputElement>) => void
  removeAttachment: (id: string) => void
  // Research-specific features
  researchArea: string
  setResearchArea: (area: string) => void
  collaborators: string[]
  addCollaborator: (collaborator: string) => void
  removeCollaborator: (collaborator: string) => void
  linkedPublications: string[]
  addLinkedPublication: (publication: string) => void
  removeLinkedPublication: (publication: string) => void
  fundingSource: string
  setFundingSource: (funding: string) => void
  analytics: PostAnalytics
}

export interface CreatePostComposerState {
  open: boolean
  handleOpenChange: (open: boolean) => void
  close: () => void
  openComposerWithType: (type: PostType) => void
  setComposerType: (type: PostType) => void
  activeType: PostType
  activeTypeMeta?: ComposerTypeConfig
  composerTypes: ComposerTypeConfig[]
  audience: Audience
  setAudience: (audience: Audience) => void
  user: AuthUser | null
  quickPost: QuickPostComposerState
  shortVideo: ShortVideoComposerState
  article: ArticleComposerState
  poll: PollComposerState
  researchUpdate: ResearchUpdateComposerState
  canPost: boolean
  isSubmitting: boolean
  onPost: () => Promise<void>
  helperText?: string
  // Enhanced features
  currentAnalytics: PostAnalytics
  writingTips: WritingTip[]
  postProgress: number
  isDraft: boolean
  saveDraft: () => void
  loadDraft: () => void
}

// Helper function to calculate analytics
function calculateAnalytics(content: string, type: PostType): PostAnalytics {
  const words = content.trim().split(/\s+/).filter(Boolean)
  const wordCount = words.length
  const characterCount = content.length
  const readingTime = Math.max(1, Math.ceil(wordCount / 200))

  // Calculate engagement potential based on post type and content
  let engagementPotential = 0
  switch (type) {
    case "QuickPost":
      engagementPotential = Math.min(100, Math.max(20, (wordCount / 50) * 100))
      break
    case "Article":
      engagementPotential = Math.min(100, Math.max(30, (wordCount / 200) * 100))
      break
    case "Poll":
      engagementPotential = Math.min(100, Math.max(40, wordCount * 8))
      break
    case "ShortVideo":
      engagementPotential = Math.min(100, Math.max(50, (wordCount / 20) * 100 + 30))
      break
    case "ResearchUpdate":
      engagementPotential = Math.min(100, Math.max(25, (wordCount / 75) * 100))
      break
    default:
      engagementPotential = Math.min(100, (wordCount / 30) * 100)
  }

  // Simple sentiment analysis
  const lowerContent = content.toLowerCase()
  const professionalKeywords = ["research", "study", "analysis", "findings", "methodology", "publication", "data", "results"]
  const positiveKeywords = ["excited", "proud", "breakthrough", "successful", "excellent", "amazing", "great", "wonderful"]

  let sentiment: PostAnalytics["sentiment"] = "neutral"
  const professionalScore = professionalKeywords.filter(word => lowerContent.includes(word)).length
  const positiveScore = positiveKeywords.filter(word => lowerContent.includes(word)).length

  if (professionalScore >= 2 || (professionalScore >= 1 && type === "Article")) {
    sentiment = "professional"
  } else if (positiveScore >= 1) {
    sentiment = "positive"
  }

  return {
    wordCount,
    characterCount,
    readingTime,
    engagementPotential,
    sentiment
  }
}

// Helper function to generate writing tips
function generateWritingTips(content: string, type: PostType, analytics: PostAnalytics): WritingTip[] {
  const tips: WritingTip[] = []
  const { wordCount, engagementPotential } = analytics

  // Universal tips
  if (wordCount === 0) {
    tips.push({
      type: "info",
      text: "Start with a compelling opening to grab attention",
      icon: "Lightbulb"
    })
  }

  // Type-specific tips
  switch (type) {
    case "Article":
      if (wordCount > 0 && wordCount < 100) {
        tips.push({
          type: "suggestion",
          text: "Articles perform better with 300+ words for depth and engagement",
          icon: "Target"
        })
      }
      if (wordCount > 2000) {
        tips.push({
          type: "info",
          text: "Consider breaking long articles into sections with headings",
          icon: "BookOpen"
        })
      }
      if (!content.toLowerCase().includes("research") && !content.toLowerCase().includes("study")) {
        tips.push({
          type: "suggestion",
          text: "Consider adding research context to increase academic engagement",
          icon: "Target"
        })
      }
      break

    case "QuickPost":
      if (wordCount > 100) {
        tips.push({
          type: "suggestion",
          text: "Consider converting this to an Article for better reach",
          icon: "Sparkles"
        })
      }
      if (wordCount > 0 && wordCount < 10) {
        tips.push({
          type: "info",
          text: "Adding more context can improve engagement",
          icon: "MessageSquare"
        })
      }
      break

    case "Poll":
      if (!content.includes("?") && content.length > 0) {
        tips.push({
          type: "info",
          text: "Add a clear question to improve poll engagement",
          icon: "HelpCircle"
        })
      }
      break

    case "ResearchUpdate":
      if (wordCount > 0 && !content.toLowerCase().includes("finding") && !content.toLowerCase().includes("progress")) {
        tips.push({
          type: "suggestion",
          text: "Mention specific findings or progress for better engagement",
          icon: "TrendingUp"
        })
      }
      break
  }

  // Engagement-based tips
  if (engagementPotential < 30 && wordCount > 0) {
    tips.push({
      type: "warning",
      text: "Consider adding more detail or context to improve engagement",
      icon: "AlertTriangle"
    })
  } else if (engagementPotential > 80) {
    tips.push({
      type: "success",
      text: "Great! This content has high engagement potential",
      icon: "CheckCircle"
    })
  }

  return tips.slice(0, 3) // Limit to 3 tips
}

export function useCreatePostComposerState(): CreatePostComposerState {
  const router = useRouter()
  const { user } = useAuthStore()
  const createPost = usePostsStore((state) => state.createPost)

  const [open, setOpen] = useState(false)
  const [audience, setAudience] = useState<Audience>("Anyone")
  const [activeType, setActiveType] = useState<PostType>("QuickPost")

  // Quick Post State
  const [quickPostText, setQuickPostText] = useState("")
  const [quickPostAttachments, setQuickPostAttachments] = useState<MediaAttachmentState[]>([])
  const [quickPostTags, setQuickPostTags] = useState<string[]>([])
  const [quickPostMentions, setQuickPostMentions] = useState<string[]>([])

  // Video State
  const [videoAttachment, setVideoAttachment] = useState<MediaAttachmentState | null>(null)
  const [videoCaption, setVideoCaption] = useState("")
  const [videoTags, setVideoTags] = useState<string[]>([])

  // Article State (from existing store)
  const articleTitle = useArticleDraftStore((state) => state.draft.title)
  const articleSummary = useArticleDraftStore((state) => state.draft.summary)
  const articleBody = useArticleDraftStore((state) => state.draft.body)
  const articleCover = useArticleDraftStore((state) => state.draft.coverFile)
  const articleAudience = useArticleDraftStore((state) => state.draft.audience)
  const setArticleTitle = useArticleDraftStore((state) => state.setTitle)
  const setArticleSummary = useArticleDraftStore((state) => state.setSummary)
  const setArticleBody = useArticleDraftStore((state) => state.setBody)
  const setArticleCover = useArticleDraftStore((state) => state.setCoverFile)
  const setArticleAudience = useArticleDraftStore((state) => state.setAudience)
  const resetArticleDraft = useArticleDraftStore((state) => state.reset)

  // Enhanced Article State
  const [articleTags, setArticleTags] = useState<string[]>([])
  const [articleCollaborators, setArticleCollaborators] = useState<string[]>([])
  const [articleScheduledDate, setArticleScheduledDate] = useState<Date | null>(null)
  const [articleLinkedPublications, setArticleLinkedPublications] = useState<string[]>([])

  // Poll State
  const [pollQuestion, setPollQuestion] = useState("")
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""])
  const [pollExpirationDays, setPollExpirationDays] = useState(7)
  const [pollAllowMultipleChoice, setPollAllowMultipleChoice] = useState(false)
  const [pollAnonymousVoting, setPollAnonymousVoting] = useState(false)

  // Research Update State
  const [researchContent, setResearchContent] = useState("")
  const [researchUpdateType, setResearchUpdateType] = useState<ResearchUpdateComposerState["updateType"]>("progress")
  const [researchAttachments, setResearchAttachments] = useState<MediaAttachmentState[]>([])
  const [researchArea, setResearchArea] = useState("")
  const [researchCollaborators, setResearchCollaborators] = useState<string[]>([])
  const [researchLinkedPublications, setResearchLinkedPublications] = useState<string[]>([])
  const [researchFundingSource, setResearchFundingSource] = useState("")

  // Other existing state
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [articleCoverUpload, setArticleCoverUpload] = useState<MediaAttachmentState | null>(null)
  const [articleCoverPreview, setArticleCoverPreview] = useState<string | null>(null)
  const [isDraft, setIsDraft] = useState(false)

  // Refs
  const quickImageInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)
  const articleCoverInputRef = useRef<HTMLInputElement>(null)
  const researchFilesInputRef = useRef<HTMLInputElement>(null)
  const skipResetRef = useRef(false)

  // Analytics calculations
  const quickPostAnalytics = useMemo(() =>
    calculateAnalytics(quickPostText, "QuickPost"), [quickPostText]
  )

  const videoAnalytics = useMemo(() =>
    calculateAnalytics(videoCaption, "ShortVideo"), [videoCaption]
  )

  const articleAnalytics = useMemo(() =>
    calculateAnalytics(`${articleTitle} ${articleSummary} ${articleBody}`.trim(), "Article"),
    [articleTitle, articleSummary, articleBody]
  )

  const pollAnalytics = useMemo(() =>
    calculateAnalytics(pollQuestion, "Poll"), [pollQuestion]
  )

  const researchAnalytics = useMemo(() =>
    calculateAnalytics(researchContent, "ResearchUpdate"), [researchContent]
  )

  // Current analytics based on active type
  const currentAnalytics = useMemo(() => {
    switch (activeType) {
      case "QuickPost": return quickPostAnalytics
      case "ShortVideo": return videoAnalytics
      case "Article": return articleAnalytics
      case "Poll": return pollAnalytics
      case "ResearchUpdate": return researchAnalytics
      default: return quickPostAnalytics
    }
  }, [activeType, quickPostAnalytics, videoAnalytics, articleAnalytics, pollAnalytics, researchAnalytics])

  // Writing tips based on current content
  const writingTips = useMemo(() => {
    const content = (() => {
      switch (activeType) {
        case "QuickPost": return quickPostText
        case "ShortVideo": return videoCaption
        case "Article": return `${articleTitle} ${articleSummary} ${articleBody}`.trim()
        case "Poll": return pollQuestion
        case "ResearchUpdate": return researchContent
        default: return ""
      }
    })()

    return generateWritingTips(content, activeType, currentAnalytics)
  }, [activeType, quickPostText, videoCaption, articleTitle, articleSummary, articleBody, pollQuestion, researchContent, currentAnalytics])

  // Post progress calculation
  const postProgress = useMemo(() => {
    switch (activeType) {
      case "QuickPost": {
        let progress = 0
        if (quickPostText.trim().length > 0) progress += 60
        if (quickPostAttachments.length > 0) progress += 25
        if (quickPostTags.length > 0) progress += 10
        if (quickPostMentions.length > 0) progress += 5
        return Math.min(100, progress)
      }
      case "Article": {
        let progress = 0
        if (articleTitle.trim().length > 0) progress += 25
        if (articleSummary.trim().length > 0) progress += 15
        if (articleBody.trim().length > 0) progress += 40
        if (articleCover) progress += 10
        if (articleTags.length > 0) progress += 5
        if (articleCollaborators.length > 0) progress += 5
        return Math.min(100, progress)
      }
      case "Poll": {
        let progress = 0
        if (pollQuestion.trim().length > 0) progress += 50
        const filledOptions = pollOptions.filter(opt => opt.trim().length > 0).length
        progress += Math.min(40, (filledOptions / 2) * 40)
        if (pollExpirationDays > 0) progress += 10
        return Math.min(100, progress)
      }
      case "ResearchUpdate": {
        let progress = 0
        if (researchContent.trim().length > 0) progress += 40
        if (researchArea.trim().length > 0) progress += 20
        if (researchUpdateType !== "progress") progress += 10
        if (researchCollaborators.length > 0) progress += 15
        if (researchAttachments.length > 0 || researchLinkedPublications.length > 0) progress += 15
        return Math.min(100, progress)
      }
      case "ShortVideo": {
        let progress = 0
        if (videoAttachment) progress += 70
        if (videoCaption.trim().length > 0) progress += 20
        if (videoTags.length > 0) progress += 10
        return Math.min(100, progress)
      }
      default:
        return 0
    }
  }, [activeType, quickPostText, quickPostAttachments, quickPostTags, quickPostMentions, articleTitle, articleSummary, articleBody, articleCover, articleTags, articleCollaborators, pollQuestion, pollOptions, pollExpirationDays, researchContent, researchArea, researchUpdateType, researchCollaborators, researchAttachments, researchLinkedPublications, videoAttachment, videoCaption, videoTags])

  const activeTypeMeta = useMemo(
    () => COMPOSER_TYPES.find((config) => config.type === activeType),
    [activeType]
  )

  const articleBodyPreviewBlocks = useMemo(() => {
    const trimmed = articleBody.trim()
    if (!trimmed) return [] as string[][]
    return trimmed.split(/\n{2,}/).map((block) => block.trim().split(/\n/))
  }, [articleBody])

  const quickPostUploadState = useMemo<QuickPostUploadState>(() => {
    const uploading = quickPostAttachments.some((attachment) => attachment.status === "uploading")
    const errored = quickPostAttachments.some((attachment) => attachment.status === "error")
    const uploadedCount = quickPostAttachments.filter((attachment) => attachment.status === "uploaded").length
    return { uploading, errored, uploadedCount }
  }, [quickPostAttachments])

  const researchUploadState = useMemo<QuickPostUploadState>(() => {
    const uploading = researchAttachments.some((attachment) => attachment.status === "uploading")
    const errored = researchAttachments.some((attachment) => attachment.status === "error")
    const uploadedCount = researchAttachments.filter((attachment) => attachment.status === "uploaded").length
    return { uploading, errored, uploadedCount }
  }, [researchAttachments])

  const videoUploadStatus = videoAttachment?.status ?? "idle"
  const articleCoverDisplayUrl = articleCoverUpload?.previewUrl ?? articleCoverPreview
  const articleCoverIsUploading = articleCoverUpload?.status === "uploading"
  const articleCoverHasError = articleCoverUpload?.status === "error"

  // Enhanced tag management functions
  const addQuickPostTag = useCallback((tag: string) => {
    const trimmedTag = tag.trim()
    if (trimmedTag && !quickPostTags.includes(trimmedTag)) {
      setQuickPostTags(prev => [...prev, trimmedTag])
    }
  }, [quickPostTags])

  const removeQuickPostTag = useCallback((tag: string) => {
    setQuickPostTags(prev => prev.filter(t => t !== tag))
  }, [])

  const addQuickPostMention = useCallback((user: string) => {
    const trimmedUser = user.trim()
    if (trimmedUser && !quickPostMentions.includes(trimmedUser)) {
      setQuickPostMentions(prev => [...prev, trimmedUser])
    }
  }, [quickPostMentions])

  const removeQuickPostMention = useCallback((user: string) => {
    setQuickPostMentions(prev => prev.filter(u => u !== user))
  }, [])

  const addVideoTag = useCallback((tag: string) => {
    const trimmedTag = tag.trim()
    if (trimmedTag && !videoTags.includes(trimmedTag)) {
      setVideoTags(prev => [...prev, trimmedTag])
    }
  }, [videoTags])

  const removeVideoTag = useCallback((tag: string) => {
    setVideoTags(prev => prev.filter(t => t !== tag))
  }, [])

  // Enhanced article management functions
  const addArticleTag = useCallback((tag: string) => {
    const trimmedTag = tag.trim()
    if (trimmedTag && !articleTags.includes(trimmedTag)) {
      setArticleTags(prev => [...prev, trimmedTag])
    }
  }, [articleTags])

  const removeArticleTag = useCallback((tag: string) => {
    setArticleTags(prev => prev.filter(t => t !== tag))
  }, [])

  const addArticleCollaborator = useCallback((collaborator: string) => {
    const trimmedCollaborator = collaborator.trim()
    if (trimmedCollaborator && !articleCollaborators.includes(trimmedCollaborator)) {
      setArticleCollaborators(prev => [...prev, trimmedCollaborator])
    }
  }, [articleCollaborators])

  const removeArticleCollaborator = useCallback((collaborator: string) => {
    setArticleCollaborators(prev => prev.filter(c => c !== collaborator))
  }, [])

  const addArticleLinkedPublication = useCallback((publication: string) => {
    const trimmedPublication = publication.trim()
    if (trimmedPublication && !articleLinkedPublications.includes(trimmedPublication)) {
      setArticleLinkedPublications(prev => [...prev, trimmedPublication])
    }
  }, [articleLinkedPublications])

  const removeArticleLinkedPublication = useCallback((publication: string) => {
    setArticleLinkedPublications(prev => prev.filter(p => p !== publication))
  }, [])

  // Research update management functions
  const addResearchCollaborator = useCallback((collaborator: string) => {
    const trimmedCollaborator = collaborator.trim()
    if (trimmedCollaborator && !researchCollaborators.includes(trimmedCollaborator)) {
      setResearchCollaborators(prev => [...prev, trimmedCollaborator])
    }
  }, [researchCollaborators])

  const removeResearchCollaborator = useCallback((collaborator: string) => {
    setResearchCollaborators(prev => prev.filter(c => c !== collaborator))
  }, [])

  const addResearchLinkedPublication = useCallback((publication: string) => {
    const trimmedPublication = publication.trim()
    if (trimmedPublication && !researchLinkedPublications.includes(trimmedPublication)) {
      setResearchLinkedPublications(prev => [...prev, trimmedPublication])
    }
  }, [researchLinkedPublications])

  const removeResearchLinkedPublication = useCallback((publication: string) => {
    setResearchLinkedPublications(prev => prev.filter(p => p !== publication))
  }, [])

  // Draft management
  const saveDraft = useCallback(() => {
    const draftData = {
      activeType,
      quickPostText,
      quickPostTags,
      quickPostMentions,
      videoCaption,
      videoTags,
      articleTags,
      articleCollaborators,
      articleLinkedPublications,
      pollQuestion,
      pollOptions,
      pollExpirationDays,
      pollAllowMultipleChoice,
      pollAnonymousVoting,
      researchContent,
      researchUpdateType,
      researchArea,
      researchCollaborators,
      researchLinkedPublications,
      researchFundingSource,
      audience,
    }
    localStorage.setItem('post-composer-draft', JSON.stringify(draftData))
    setIsDraft(true)
    toast.success("Draft saved")
  }, [activeType, quickPostText, quickPostTags, quickPostMentions, videoCaption, videoTags, articleTags, articleCollaborators, articleLinkedPublications, pollQuestion, pollOptions, pollExpirationDays, pollAllowMultipleChoice, pollAnonymousVoting, researchContent, researchUpdateType, researchArea, researchCollaborators, researchLinkedPublications, researchFundingSource, audience])

  const loadDraft = useCallback(() => {
    try {
      const savedDraft = localStorage.getItem('post-composer-draft')
      if (savedDraft) {
        const draftData = JSON.parse(savedDraft)
        setActiveType(draftData.activeType || "QuickPost")
        setQuickPostText(draftData.quickPostText || "")
        setQuickPostTags(draftData.quickPostTags || [])
        setQuickPostMentions(draftData.quickPostMentions || [])
        setVideoCaption(draftData.videoCaption || "")
        setVideoTags(draftData.videoTags || [])
        setArticleTags(draftData.articleTags || [])
        setArticleCollaborators(draftData.articleCollaborators || [])
        setArticleLinkedPublications(draftData.articleLinkedPublications || [])
        setPollQuestion(draftData.pollQuestion || "")
        setPollOptions(draftData.pollOptions || ["", ""])
        setPollExpirationDays(draftData.pollExpirationDays || 7)
        setPollAllowMultipleChoice(draftData.pollAllowMultipleChoice || false)
        setPollAnonymousVoting(draftData.pollAnonymousVoting || false)
        setResearchContent(draftData.researchContent || "")
        setResearchUpdateType(draftData.researchUpdateType || "progress")
        setResearchArea(draftData.researchArea || "")
        setResearchCollaborators(draftData.researchCollaborators || [])
        setResearchLinkedPublications(draftData.researchLinkedPublications || [])
        setResearchFundingSource(draftData.researchFundingSource || "")
        setAudience(draftData.audience || "Anyone")
        setIsDraft(true)
        toast.success("Draft loaded")
      }
    } catch (error) {
      toast.error("Failed to load draft")
    }
  }, [])

  useEffect(() => {
    if (!articleCover) {
      setArticleCoverPreview(null)
      return
    }
    const url = URL.createObjectURL(articleCover)
    setArticleCoverPreview(url)
    return () => {
      URL.revokeObjectURL(url)
    }
  }, [articleCover])

  const resetComposer = useCallback(() => {
    setQuickPostText("")
    setQuickPostTags([])
    setQuickPostMentions([])
    setQuickPostAttachments((previous) => {
      previous.forEach((attachment) => {
        if (attachment.localPreviewUrl) {
          URL.revokeObjectURL(attachment.localPreviewUrl)
        }
      })
      return []
    })

    setVideoAttachment((current) => {
      if (current?.localPreviewUrl) {
        URL.revokeObjectURL(current.localPreviewUrl)
      }
      return null
    })
    setVideoCaption("")
    setVideoTags([])

    resetArticleDraft()
    setArticleTags([])
    setArticleCollaborators([])
    setArticleScheduledDate(null)
    setArticleLinkedPublications([])
    setArticleCoverUpload((current) => {
      if (current?.localPreviewUrl) {
        URL.revokeObjectURL(current.localPreviewUrl)
      }
      return null
    })

    setPollQuestion("")
    setPollOptions(["", ""])
    setPollExpirationDays(7)
    setPollAllowMultipleChoice(false)
    setPollAnonymousVoting(false)

    setResearchContent("")
    setResearchUpdateType("progress")
    setResearchArea("")
    setResearchCollaborators([])
    setResearchLinkedPublications([])
    setResearchFundingSource("")
    setResearchAttachments([])

    setActiveType("QuickPost")
    setIsDraft(false)

    if (quickImageInputRef.current) quickImageInputRef.current.value = ""
    if (videoInputRef.current) videoInputRef.current.value = ""
    if (articleCoverInputRef.current) articleCoverInputRef.current.value = ""
    if (researchFilesInputRef.current) researchFilesInputRef.current.value = ""

    localStorage.removeItem('post-composer-draft')
  }, [resetArticleDraft])

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      setOpen(nextOpen)
      if (!nextOpen) {
        if (skipResetRef.current) {
          skipResetRef.current = false
          return
        }
        resetComposer()
      }
    },
    [resetComposer]
  )

  const closeComposer = useCallback(() => handleOpenChange(false), [handleOpenChange])

  const handleQuickImagesChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const input = event.target
      const files = input.files
      if (!files || files.length === 0) return

      Array.from(files).forEach((file) => {
        if (!file.type.startsWith("image/")) {
          toast.error(`Unsupported file type for ${file.name}. Please choose an image.`)
          return
        }

        const id = makeLocalId()
        const localPreview = URL.createObjectURL(file)
        const attachment: MediaAttachmentState = {
          id,
          kind: "image",
          name: file.name,
          mime: file.type || "image/*",
          size: file.size,
          status: "uploading",
          previewUrl: localPreview,
          localPreviewUrl: localPreview,
        }

        setQuickPostAttachments((previous) => [...previous, attachment])

        uploadFileToMedia(file, "image")
          .then((result) => {
            if (result.status === "failed") {
              setQuickPostAttachments((previous) =>
                previous.map((item) =>
                  item.id === id
                    ? {
                      ...item,
                      status: "error",
                      error: "Upload failed",
                    }
                    : item
                )
              )
              toast.error(`Failed to upload ${file.name}`)
              return
            }

            setQuickPostAttachments((previous) =>
              previous.map((item) =>
                item.id === id
                  ? {
                    ...item,
                    status: "uploaded",
                    uploadId: result.uploadId,
                    attachmentUrl: result.attachmentUrl ?? null,
                    previewUrl: result.attachmentUrl ?? item.previewUrl,
                  }
                  : item
              )
            )
          })
          .catch((error) => {
            const message = error instanceof Error ? error.message : "Failed to upload image"
            setQuickPostAttachments((previous) =>
              previous.map((item) =>
                item.id === id
                  ? {
                    ...item,
                    status: "error",
                    error: message,
                  }
                  : item
              )
            )
            toast.error(message)
          })
      })

      input.value = ""
    },
    []
  )

  const removeQuickAttachment = useCallback((id: string) => {
    setQuickPostAttachments((previous) => {
      const removed = previous.find((item) => item.id === id)
      if (removed?.localPreviewUrl) {
        URL.revokeObjectURL(removed.localPreviewUrl)
      }
      return previous.filter((item) => item.id !== id)
    })
  }, [])

  // Research files upload handler
  const handleResearchFilesChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const input = event.target
      const files = input.files
      if (!files || files.length === 0) return

      Array.from(files).forEach((file) => {
        const id = makeLocalId()
        const localPreview = URL.createObjectURL(file)
        const attachment: MediaAttachmentState = {
          id,
          kind: file.type.startsWith("image/") ? "image" : "document",
          name: file.name,
          mime: file.type || "application/octet-stream",
          size: file.size,
          status: "uploading",
          previewUrl: localPreview,
          localPreviewUrl: localPreview,
        }

        setResearchAttachments((previous) => [...previous, attachment])

        uploadFileToMedia(file, file.type.startsWith("image/") ? "image" : "document")
          .then((result) => {
            if (result.status === "failed") {
              setResearchAttachments((previous) =>
                previous.map((item) =>
                  item.id === id
                    ? {
                      ...item,
                      status: "error",
                      error: "Upload failed",
                    }
                    : item
                )
              )
              toast.error(`Failed to upload ${file.name}`)
              return
            }

            setResearchAttachments((previous) =>
              previous.map((item) =>
                item.id === id
                  ? {
                    ...item,
                    status: "uploaded",
                    uploadId: result.uploadId,
                    attachmentUrl: result.attachmentUrl ?? null,
                    previewUrl: result.attachmentUrl ?? item.previewUrl,
                  }
                  : item
              )
            )
          })
          .catch((error) => {
            const message = error instanceof Error ? error.message : "Failed to upload file"
            setResearchAttachments((previous) =>
              previous.map((item) =>
                item.id === id
                  ? {
                    ...item,
                    status: "error",
                    error: message,
                  }
                  : item
              )
            )
            toast.error(message)
          })
      })

      input.value = ""
    },
    []
  )

  const removeResearchAttachment = useCallback((id: string) => {
    setResearchAttachments((previous) => {
      const removed = previous.find((item) => item.id === id)
      if (removed?.localPreviewUrl) {
        URL.revokeObjectURL(removed.localPreviewUrl)
      }
      return previous.filter((item) => item.id !== id)
    })
  }, [])

  const handleVideoChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const input = event.target
      const files = input.files
      if (!files || files.length === 0) return

      const file = files[0]
      if (!file.type.startsWith("video/")) {
        toast.error(`Unsupported file type for ${file.name}. Please choose a video.`)
        input.value = ""
        return
      }

      setVideoAttachment((current) => {
        if (current?.localPreviewUrl) {
          URL.revokeObjectURL(current.localPreviewUrl)
        }
        return current
      })

      const id = makeLocalId()
      const localPreview = URL.createObjectURL(file)
      const attachment: MediaAttachmentState = {
        id,
        kind: "video",
        name: file.name,
        mime: file.type || "video/*",
        size: file.size,
        status: "uploading",
        previewUrl: localPreview,
        localPreviewUrl: localPreview,
      }

      setVideoAttachment(attachment)

      uploadFileToMedia(file, "video")
        .then((result) => {
          if (result.status === "failed") {
            setVideoAttachment((current) =>
              current && current.id === id
                ? { ...current, status: "error", error: "Upload failed" }
                : current
            )
            toast.error(`Failed to upload ${file.name}`)
            return
          }

          setVideoAttachment((current) =>
            current && current.id === id
              ? {
                ...current,
                status: "uploaded",
                uploadId: result.uploadId,
                attachmentUrl: result.attachmentUrl ?? null,
                previewUrl: result.attachmentUrl ?? current.previewUrl,
              }
              : current
          )
        })
        .catch((error) => {
          const message = error instanceof Error ? error.message : "Failed to upload video"
          setVideoAttachment((current) =>
            current && current.id === id ? { ...current, status: "error", error: message } : current
          )
          toast.error(message)
        })

      input.value = ""
    },
    []
  )

  const clearVideo = useCallback(() => {
    setVideoAttachment((current) => {
      if (current?.localPreviewUrl) {
        URL.revokeObjectURL(current.localPreviewUrl)
      }
      return null
    })
    if (videoInputRef.current) {
      videoInputRef.current.value = ""
    }
  }, [])

  const handleArticleCoverChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const input = event.target
      const files = input.files
      if (!files || files.length === 0) return

      const file = files[0]
      if (!file.type.startsWith("image/")) {
        toast.error(`Unsupported file type for ${file.name}. Please choose an image.`)
        input.value = ""
        return
      }

      setArticleCover(file)

      setArticleCoverUpload((current) => {
        if (current?.localPreviewUrl) {
          URL.revokeObjectURL(current.localPreviewUrl)
        }
        return current
      })

      const id = makeLocalId()
      const localPreview = URL.createObjectURL(file)
      const uploadState: MediaAttachmentState = {
        id,
        kind: "image",
        name: file.name,
        mime: file.type || "image/*",
        size: file.size,
        status: "uploading",
        previewUrl: localPreview,
        localPreviewUrl: localPreview,
      }

      setArticleCoverUpload(uploadState)

      uploadFileToMedia(file, "image")
        .then((result) => {
          if (result.status === "failed") {
            setArticleCoverUpload((current) =>
              current && current.id === id ? { ...current, status: "error", error: "Upload failed" } : current
            )
            toast.error(`Failed to upload ${file.name}`)
            return
          }

          setArticleCoverUpload((current) =>
            current && current.id === id
              ? {
                ...current,
                status: "uploaded",
                uploadId: result.uploadId,
                attachmentUrl: result.attachmentUrl ?? null,
                previewUrl: result.attachmentUrl ?? current.previewUrl,
              }
              : current
          )
        })
        .catch((error) => {
          const message = error instanceof Error ? error.message : "Failed to upload cover image"
          setArticleCoverUpload((current) =>
            current && current.id === id ? { ...current, status: "error", error: message } : current
          )
          toast.error(message)
        })

      input.value = ""
    },
    [setArticleCover]
  )

  const clearArticleCover = useCallback(() => {
    setArticleCover(null)
    setArticleCoverUpload((current) => {
      if (current?.localPreviewUrl) {
        URL.revokeObjectURL(current.localPreviewUrl)
      }
      return null
    })
    if (articleCoverInputRef.current) {
      articleCoverInputRef.current.value = ""
    }
  }, [setArticleCover])

  const addPollOption = useCallback(() => {
    setPollOptions((previous) => [...previous, ""])
  }, [])

  const updatePollOption = useCallback((index: number, value: string) => {
    setPollOptions((previous) => previous.map((option, position) => (position === index ? value : option)))
  }, [])

  const removePollOption = useCallback((index: number) => {
    setPollOptions((previous) => {
      if (previous.length <= 2) return previous
      return previous.filter((_, position) => position !== index)
    })
  }, [])

  const setComposerType = useCallback(
    (type: PostType) => {
      if (type === "Article") {
        setAudience(articleAudience)
      } else if (activeType === "Article") {
        setArticleAudience(audience)
      }
      setActiveType(type)
    },
    [activeType, articleAudience, audience, setArticleAudience]
  )

  const openComposerWithType = useCallback(
    (type: PostType) => {
      setComposerType(type)
      setOpen(true)
    },
    [setComposerType]
  )

  const openFullArticleComposer = useCallback(() => {
    setArticleAudience(audience)
    skipResetRef.current = true
    closeComposer()
    router.push(`/compose/article?audience=${encodeURIComponent(audience)}`)
  }, [audience, closeComposer, router, setArticleAudience])

  const canPost = useMemo(() => {
    switch (activeType) {
      case "QuickPost": {
        if (quickPostUploadState.uploading || quickPostUploadState.errored) return false
        const hasText = quickPostText.trim().length > 0
        const hasAttachment = quickPostUploadState.uploadedCount > 0
        return hasText || hasAttachment
      }
      case "ShortVideo":
        return Boolean(videoAttachment) && videoUploadStatus === "uploaded"
      case "Article": {
        const hasContent = articleTitle.trim().length > 0 && articleBody.trim().length > 0
        if (!hasContent) return false
        if (!articleCover) return true
        return articleCoverUpload?.status === "uploaded"
      }
      case "Poll": {
        const filledOptions = pollOptions.filter((option) => option.trim().length > 0)
        return pollQuestion.trim().length > 0 && filledOptions.length >= 2
      }
      case "ResearchUpdate": {
        if (researchUploadState.uploading || researchUploadState.errored) return false
        return researchContent.trim().length > 0
      }
      default:
        return false
    }
  }, [
    activeType,
    quickPostText,
    quickPostUploadState,
    videoAttachment,
    videoUploadStatus,
    articleTitle,
    articleBody,
    articleCover,
    articleCoverUpload,
    pollQuestion,
    pollOptions,
    researchContent,
    researchUploadState,
  ])

  const onPost = useCallback(async () => {
    if (!canPost || isSubmitting) return

    setIsSubmitting(true)

    try {
      switch (activeType) {
        case "QuickPost": {
          if (quickPostUploadState.uploading) {
            toast.info("Please wait for uploads to finish")
            setIsSubmitting(false)
            return
          }

          const caption = quickPostText.trim()
          const attachments = quickPostAttachments
            .filter((attachment) => attachment.status === "uploaded" && attachment.uploadId)
            .map((attachment) => ({
              upload_id: attachment.uploadId!,
              kind: attachment.kind,
              name: attachment.name,
              mime: attachment.mime,
            }))

          await createPost({
            type: "QuickPost",
            audience,
            content: caption || null,
            attachments,
            metadata: {
              quickPost: {
                caption: caption || null,
                tags: quickPostTags,
                mentions: quickPostMentions,
              },
            },
          })
          break
        }
        case "ShortVideo": {
          if (!videoAttachment || videoAttachment.status !== "uploaded" || !videoAttachment.uploadId) {
            toast.info("Upload your video before posting")
            setIsSubmitting(false)
            return
          }

          await createPost({
            type: "ShortVideo",
            audience,
            content: videoCaption.trim() || null,
            attachments: [
              {
                upload_id: videoAttachment.uploadId,
                kind: "video",
                name: videoAttachment.name,
                mime: videoAttachment.mime,
              },
            ],
            metadata: {
              shortVideo: {
                caption: videoCaption.trim() || null,
                tags: videoTags,
              },
            },
          })
          break
        }
        case "Article": {
          if (
            articleCover &&
            (!articleCoverUpload || articleCoverUpload.status !== "uploaded" || !articleCoverUpload.uploadId)
          ) {
            toast.info("Please wait for the cover upload to finish")
            setIsSubmitting(false)
            return
          }

          const title = articleTitle.trim()
          const summary = articleSummary.trim()
          const body = articleBody.trim()
          const pieces = [title]
          if (summary) pieces.push(summary)
          if (body) pieces.push(body)
          const content = pieces.join("\n\n")
          const attachments = articleCoverUpload?.uploadId
            ? [
              {
                upload_id: articleCoverUpload.uploadId,
                kind: "image" as const,
                name: articleCoverUpload.name,
                mime: articleCoverUpload.mime,
              },
            ]
            : []

          await createPost({
            type: "Article",
            audience: articleAudience,
            content,
            attachments,
            metadata: {
              article: {
                title,
                summary: summary || null,
                body,
                tags: articleTags,
                collaborators: articleCollaborators,
                linkedPublications: articleLinkedPublications,
                scheduledDate: articleScheduledDate,
              },
            },
          })
          break
        }
        case "Poll": {
          const question = pollQuestion.trim()
          const filledOptions = pollOptions.map((option) => option.trim()).filter((option) => option.length > 0)
          if (filledOptions.length < 2) {
            toast.error("Add at least two poll options before posting.")
            setIsSubmitting(false)
            return
          }

          const expirationDate = new Date()
          expirationDate.setDate(expirationDate.getDate() + pollExpirationDays)

          await createPost({
            type: "Poll",
            audience,
            content: question,
            metadata: {
              poll: {
                question,
                options: filledOptions,
                closes_at: expirationDate.toISOString(),
                allowMultipleChoice: pollAllowMultipleChoice,
                anonymousVoting: pollAnonymousVoting,
              },
            },
          })
          break
        }
        case "ResearchUpdate": {
          if (researchUploadState.uploading) {
            toast.info("Please wait for uploads to finish")
            setIsSubmitting(false)
            return
          }

          const content = researchContent.trim()
          const attachments = researchAttachments
            .filter((attachment) => attachment.status === "uploaded" && attachment.uploadId)
            .map((attachment) => ({
              upload_id: attachment.uploadId!,
              kind: attachment.kind,
              name: attachment.name,
              mime: attachment.mime,
            }))

          await createPost({
            type: "ResearchUpdate" as PostType,
            audience,
            content,
            attachments,
            metadata: {
              researchUpdate: {
                updateType: researchUpdateType,
                researchArea: researchArea || null,
                collaborators: researchCollaborators,
                linkedPublications: researchLinkedPublications,
                fundingSource: researchFundingSource || null,
              },
            },
          })
          break
        }
        default:
          toast.error("This post type is not supported yet.")
          setIsSubmitting(false)
          return
      }

      const label = activeTypeMeta?.label ?? "post"
      toast.success(`Published your ${label}!`, {
        description: "Your content is now live and visible to your audience."
      })

      // Clear draft
      localStorage.removeItem('post-composer-draft')
      setIsDraft(false)

      resetComposer()
      closeComposer()
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to share your post"
      toast.error("Failed to publish", {
        description: message
      })
    } finally {
      setIsSubmitting(false)
    }
  }, [
    canPost,
    isSubmitting,
    activeType,
    quickPostUploadState,
    quickPostText,
    quickPostAttachments,
    quickPostTags,
    quickPostMentions,
    createPost,
    audience,
    videoAttachment,
    videoCaption,
    videoTags,
    articleCover,
    articleCoverUpload,
    articleTitle,
    articleSummary,
    articleBody,
    articleTags,
    articleCollaborators,
    articleLinkedPublications,
    articleScheduledDate,
    articleAudience,
    pollQuestion,
    pollOptions,
    pollExpirationDays,
    pollAllowMultipleChoice,
    pollAnonymousVoting,
    researchUploadState,
    researchContent,
    researchUpdateType,
    researchArea,
    researchCollaborators,
    researchLinkedPublications,
    researchFundingSource,
    researchAttachments,
    activeTypeMeta?.label,
    resetComposer,
    closeComposer,
  ])

  return {
    open,
    handleOpenChange,
    close: closeComposer,
    openComposerWithType,
    setComposerType,
    activeType,
    activeTypeMeta,
    composerTypes: COMPOSER_TYPES,
    audience,
    setAudience,
    user,
    quickPost: {
      text: quickPostText,
      setText: setQuickPostText,
      attachments: quickPostAttachments,
      uploadState: quickPostUploadState,
      fileInputRef: quickImageInputRef,
      onImagesChange: handleQuickImagesChange,
      removeAttachment: removeQuickAttachment,
      analytics: quickPostAnalytics,
      tags: quickPostTags,
      addTag: addQuickPostTag,
      removeTag: removeQuickPostTag,
      mentionedUsers: quickPostMentions,
      addMention: addQuickPostMention,
      removeMention: removeQuickPostMention,
    },
    shortVideo: {
      caption: videoCaption,
      setCaption: setVideoCaption,
      attachment: videoAttachment,
      uploadStatus: videoUploadStatus,
      fileInputRef: videoInputRef,
      onVideoChange: handleVideoChange,
      clear: clearVideo,
      analytics: videoAnalytics,
      tags: videoTags,
      addTag: addVideoTag,
      removeTag: removeVideoTag,
    },
    article: {
      title: articleTitle,
      summary: articleSummary,
      body: articleBody,
      setTitle: setArticleTitle,
      setSummary: setArticleSummary,
      setBody: setArticleBody,
      audience: articleAudience,
      setAudience: setArticleAudience,
      coverFile: articleCover,
      coverUpload: articleCoverUpload,
      coverDisplayUrl: articleCoverDisplayUrl,
      isCoverUploading: articleCoverIsUploading,
      coverHasError: articleCoverHasError,
      fileInputRef: articleCoverInputRef,
      onCoverChange: handleArticleCoverChange,
      clearCover: clearArticleCover,
      bodyPreviewBlocks: articleBodyPreviewBlocks,
      openFullComposer: openFullArticleComposer,
      analytics: articleAnalytics,
      tags: articleTags,
      collaborators: articleCollaborators,
      addTag: addArticleTag,
      removeTag: removeArticleTag,
      addCollaborator: addArticleCollaborator,
      removeCollaborator: removeArticleCollaborator,
      scheduledDate: articleScheduledDate,
      setScheduledDate: setArticleScheduledDate,
      linkedPublications: articleLinkedPublications,
      addLinkedPublication: addArticleLinkedPublication,
      removeLinkedPublication: removeArticleLinkedPublication,
    },
    poll: {
      question: pollQuestion,
      setQuestion: setPollQuestion,
      options: pollOptions,
      addOption: addPollOption,
      updateOption: updatePollOption,
      removeOption: removePollOption,
      analytics: pollAnalytics,
      expirationDays: pollExpirationDays,
      setExpirationDays: setPollExpirationDays,
      allowMultipleChoice: pollAllowMultipleChoice,
      setAllowMultipleChoice: setPollAllowMultipleChoice,
      anonymousVoting: pollAnonymousVoting,
      setAnonymousVoting: setPollAnonymousVoting,
    },
    researchUpdate: {
      content: researchContent,
      setContent: setResearchContent,
      updateType: researchUpdateType,
      setUpdateType: setResearchUpdateType,
      attachments: researchAttachments,
      uploadState: researchUploadState,
      fileInputRef: researchFilesInputRef,
      onFilesChange: handleResearchFilesChange,
      removeAttachment: removeResearchAttachment,
      researchArea,
      setResearchArea,
      collaborators: researchCollaborators,
      addCollaborator: addResearchCollaborator,
      removeCollaborator: removeResearchCollaborator,
      linkedPublications: researchLinkedPublications,
      addLinkedPublication: addResearchLinkedPublication,
      removeLinkedPublication: removeResearchLinkedPublication,
      fundingSource: researchFundingSource,
      setFundingSource: setResearchFundingSource,
      analytics: researchAnalytics,
    },
    canPost,
    isSubmitting,
    onPost,
    helperText: activeTypeMeta?.helper,
    currentAnalytics,
    writingTips,
    postProgress,
    isDraft,
    saveDraft,
    loadDraft,
  }
}
