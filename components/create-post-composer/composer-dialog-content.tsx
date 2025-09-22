"use client"

import { memo, useState } from "react"
import {
  Globe,
  Loader2,
  Users,
  Eye,
  Share2,
  Sparkles,
  Save,
  FileText,
  PenSquare,
  Film,
  BarChart2,
  Target,
  CheckCircle2,
  Lightbulb,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import type { Audience, PostType } from "@/store/posts-store"

import type { CreatePostComposerState } from "./use-create-post-composer-state"
import { ComposerAvatar } from "./avatar"
import {
  ArticleComposerForm,
  PollComposerForm,
  QuickPostForm,
  ShortVideoForm,
  ResearchUpdateForm
} from "./composer-forms"

interface ComposerDialogContentProps {
  state: CreatePostComposerState
}

function WritingAssistant({
  progress,
  analytics,
  tips
}: {
  progress: number
  analytics: any
  tips: any[]
}) {
  return (
    <div className="space-y-3">
      <Card className="border-0 bg-primary/5">
        <CardContent className="p-3">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-medium flex items-center gap-1">
              <Target className="h-3 w-3 text-primary" />
              Progress
            </h4>
            <Badge variant="secondary" className="text-xs h-5">
              {Math.round(progress)}%
            </Badge>
          </div>

          <Progress value={progress} className="h-1.5 mb-2" />

          <div className="grid grid-cols-2 gap-1 text-xs">
            <div className="text-center p-1.5 rounded bg-background/60">
              <div className="font-semibold text-primary text-sm">{analytics.wordCount}</div>
              <div className="text-muted-foreground text-xs">Words</div>
            </div>
            <div className="text-center p-1.5 rounded bg-background/60">
              <div className="font-semibold text-green-600 text-sm">{Math.round(analytics.engagementPotential)}%</div>
              <div className="text-muted-foreground text-xs">Engagement</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {tips.length > 0 && (
        <Card className="border-0 bg-amber-50/50">
          <CardContent className="p-3">
            <h4 className="text-xs font-medium flex items-center gap-1 mb-2">
              <Lightbulb className="h-3 w-3 text-amber-600" />
              Tips
            </h4>
            <div className="space-y-1">
              {tips.slice(0, 2).map((tip, index) => (
                <div key={index} className="flex items-start gap-1 text-xs">
                  <div className="w-1 h-1 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                  <span className="text-muted-foreground leading-tight">{tip.text}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-0 bg-muted/30">
        <CardContent className="p-3">
          <h4 className="text-xs font-medium mb-2 flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-green-600" />
            Guidelines
          </h4>
          <ul className="space-y-1 text-xs text-muted-foreground">
            <li className="flex items-start gap-1">
              <div className="w-1 h-1 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />
              Share original insights
            </li>
            <li className="flex items-start gap-1">
              <div className="w-1 h-1 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />
              Cite sources properly
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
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
    researchUpdate,
    canPost,
    isSubmitting,
    onPost,
    helperText,
    close,
    currentAnalytics,
    writingTips,
    postProgress,
    isDraft,
    saveDraft,
  } = state

  const [activeTab, setActiveTab] = useState("compose")

  const formatTypes = [
    { type: "QuickPost", label: "Quick Update", icon: PenSquare },
    { type: "Article", label: "Research Article", icon: FileText },
    { type: "ResearchUpdate", label: "Research Update", icon: Target },
    { type: "Poll", label: "Community Poll", icon: BarChart2 },
    { type: "ShortVideo", label: "Video Update", icon: Film },
  ]

  return (
    <DialogContent className="w-full max-w-5xl sm:max-w-5xl max-h-[85vh] p-0 overflow-hidden">
      <div className="flex h-[85vh]">
        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <DialogHeader className="px-4 py-3 border-b bg-muted/20 flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ComposerAvatar
                  user={user}
                  className="h-8 w-8"
                  fallbackClassName="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground"
                />
                <div>
                  <DialogTitle className="text-base">Create Post</DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground">
                    Share your research insights
                  </DialogDescription>
                </div>
              </div>

              <AudienceSelector audience={audience} onChange={setAudience} />
            </div>

            {/* Compact Format Selector */}
            <div className="mt-3">
              <div className="inline-flex items-center gap-1 p-1 bg-muted/50 rounded-lg">
                {formatTypes.map(({ type, label, icon: Icon }) => (
                  <button
                    key={type}
                    onClick={() => setComposerType(type as PostType)}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap",
                      activeType === type
                        ? "bg-background text-foreground shadow-sm border"
                        : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </DialogHeader>

          {/* Content */}
          <div className="flex-1 overflow-hidden">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
              <div className="px-4 pt-3 flex-shrink-0">
                <TabsList className="inline-flex h-8">
                  <TabsTrigger value="compose" className="gap-1.5 text-xs h-7 px-3">
                    <FileText className="h-3 w-3" />
                    Compose
                  </TabsTrigger>
                  <TabsTrigger
                    value="preview"
                    disabled={currentAnalytics.wordCount === 0}
                    className="gap-1.5 text-xs h-7 px-3"
                  >
                    <Eye className="h-3 w-3" />
                    Preview
                  </TabsTrigger>
                </TabsList>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-3">
                <TabsContent value="compose" className="mt-0 space-y-4">
                  {activeType === "QuickPost" && <QuickPostForm state={quickPost} />}
                  {activeType === "ShortVideo" && <ShortVideoForm state={shortVideo} />}
                  {activeType === "Article" && (
                    <ArticleComposerForm state={article} fallbackAudience={audience} />
                  )}
                  {activeType === "Poll" && <PollComposerForm state={poll} />}
                  {activeType === "ResearchUpdate" && <ResearchUpdateForm state={researchUpdate} />}
                </TabsContent>

                <TabsContent value="preview" className="mt-0">
                  <PostPreview
                    user={user}
                    activeType={activeType}
                    analytics={currentAnalytics}
                    audience={audience}
                    state={state}
                  />
                </TabsContent>
              </div>
            </Tabs>
          </div>

          {/* Footer */}
          <DialogFooter className="flex-shrink-0 justify-between border-t bg-muted/20 px-4 py-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              {currentAnalytics.wordCount > 0 && (
                <div className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-green-500" />
                  <span>Ready</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={saveDraft}
                className="gap-1.5 h-8 px-3 text-xs"
              >
                <Save className="h-3 w-3" />
                Save Draft
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={close}
                className="h-8 px-3 text-xs"
              >
                Cancel
              </Button>

              <Button
                type="button"
                onClick={onPost}
                disabled={!canPost || isSubmitting}
                className="gap-1.5 min-w-[80px] h-8 px-3 text-xs"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Share2 className="h-3 w-3" />
                    Publish
                  </>
                )}
              </Button>
            </div>
          </DialogFooter>
        </div>

        {/* Right Sidebar - Compact Writing Assistant */}
        <div className="w-60 border-l bg-muted/10 overflow-y-auto">
          <div className="p-3">
            <h3 className="font-medium text-xs flex items-center gap-1 mb-3 text-muted-foreground uppercase tracking-wide">
              <Sparkles className="h-3 w-3 text-primary" />
              Writing Assistant
            </h3>

            <WritingAssistant
              progress={postProgress}
              analytics={currentAnalytics}
              tips={writingTips}
            />
          </div>
        </div>
      </div>
    </DialogContent>
  )
})

function AudienceSelector({
  audience,
  onChange
}: {
  audience: Audience
  onChange: (audience: Audience) => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5 h-7 px-2 text-xs">
          {audience === "Anyone" ? (
            <Globe className="h-3 w-3" />
          ) : (
            <Users className="h-3 w-3" />
          )}
          {audience === "Anyone" ? "Public" : "Network"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuLabel className="text-xs">Visibility</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => onChange("Anyone")} className="text-xs">
          <Globe className="h-3 w-3 mr-2" />
          Public
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onChange("Connections")} className="text-xs">
          <Users className="h-3 w-3 mr-2" />
          Network Only
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function PostPreview({
  user,
  activeType,
  analytics,
  audience,
  state
}: {
  user: any
  activeType: PostType
  analytics: any
  audience: Audience
  state: CreatePostComposerState
}) {
  const getPreviewContent = () => {
    switch (activeType) {
      case "QuickPost": return state.quickPost.text
      case "Article": return `${state.article.title}\n\n${state.article.summary}\n\n${state.article.body}`
      case "Poll": return state.poll.question
      case "ShortVideo": return state.shortVideo.caption
      case "ResearchUpdate": return state.researchUpdate.content
      default: return ""
    }
  }

  const content = getPreviewContent()

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <ComposerAvatar user={user} className="h-8 w-8" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">{user?.name || "Your Name"}</span>
              <Badge variant="outline" className="text-xs h-4">
                {activeType}
              </Badge>
            </div>

            <div className="text-sm">
              {content ? (
                <div className="whitespace-pre-wrap leading-relaxed">
                  {content}
                </div>
              ) : (
                <div className="text-muted-foreground italic">
                  Your content will appear here...
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Just now</span>
              <span>•</span>
              <span>{Math.ceil(analytics.readingTime)} min read</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
