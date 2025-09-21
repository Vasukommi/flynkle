"use client"

import { memo, useState } from "react"
import {
  Globe,
  Loader2,
  Users,
  Eye,
  Target,
  TrendingUp,
  Share2,
  Settings2,
  Lightbulb,
  CheckCircle2,
  Clock,
  BarChart3,
  Sparkles,
  Save,
  FileText,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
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

// Writing Tips Component
function WritingTips({ tips }: { tips: any[] }) {
  if (tips.length === 0) return null
  
  return (
    <Card className="border-0 bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950/20 dark:to-yellow-950/20">
      <CardContent className="p-4">
        <h4 className="text-sm font-medium flex items-center gap-2 mb-3">
          <Lightbulb className="h-4 w-4 text-amber-600" />
          Writing Tips
        </h4>
        <div className="space-y-2">
          {tips.map((tip, index) => (
            <div key={index} className="flex items-start gap-2 text-sm">
              <div className={cn(
                "w-2 h-2 rounded-full mt-1.5 flex-shrink-0",
                tip.type === "success" ? "bg-green-500" :
                tip.type === "warning" ? "bg-yellow-500" :
                tip.type === "suggestion" ? "bg-blue-500" : "bg-gray-500"
              )} />
              <span className="text-muted-foreground leading-relaxed">{tip.text}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// Progress Card Component
function PostProgress({ progress, analytics }: { progress: number; analytics: any }) {
  return (
    <Card className="border-0 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium flex items-center gap-2">
            <Target className="h-4 w-4 text-green-600" />
            Progress
          </h4>
          <Badge variant={progress > 80 ? "default" : "secondary"} className="text-xs">
            {Math.round(progress)}%
          </Badge>
        </div>
        
        <Progress value={progress} className="h-2 mb-3" />
        
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="text-center p-2 rounded bg-background/50">
            <div className="font-semibold text-green-600">{analytics.wordCount}</div>
            <div className="text-muted-foreground">Words</div>
          </div>
          <div className="text-center p-2 rounded bg-background/50">
            <div className="font-semibold text-green-600">{Math.round(analytics.engagementPotential)}%</div>
            <div className="text-muted-foreground">Engagement</div>
          </div>
        </div>
      </CardContent>
    </Card>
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

  return (
    <DialogContent className="sm:max-w-6xl overflow-hidden p-0 max-h-[95vh]">
      <div className="flex max-h-[95vh]">
        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Enhanced Header */}
          <DialogHeader className="px-6 pt-6 pb-4 border-b bg-gradient-to-r from-background to-muted/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ComposerAvatar 
                  user={user} 
                  className="h-12 w-12 ring-2 ring-primary/10" 
                  fallbackClassName="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground"
                />
                <div>
                  <DialogTitle className="text-xl">Create Post</DialogTitle>
                  <DialogDescription className="flex items-center gap-2">
                    Share your research insights with the community
                    <Badge variant="outline" className="text-xs">
                      {user?.institution || "Academic"}
                    </Badge>
                  </DialogDescription>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <EnhancedAudienceSelector
                  audience={audience}
                  onChange={(next) => {
                    setAudience(next)
                    article.setAudience(next)
                  }}
                />
                {isDraft && (
                  <Badge variant="secondary" className="gap-1">
                    <Save className="h-3 w-3" />
                    Draft
                  </Badge>
                )}
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto">
            <div className="p-6 space-y-6">
              {/* Post Type Selector */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                    Choose Format
                  </h3>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {currentAnalytics.sentiment} tone
                    </Badge>
                    {currentAnalytics.wordCount > 0 && (
                      <Badge variant="outline" className="text-xs">
                        {currentAnalytics.wordCount} words
                      </Badge>
                    )}
                  </div>
                </div>
                
                <EnhancedComposerTypeSelector
                  activeType={activeType}
                  composerTypes={composerTypes}
                  onSelect={setComposerType}
                />
              </div>

              <Separator />

              {/* Tabbed Interface */}
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="compose" className="gap-2">
                    <FileText className="h-4 w-4" />
                    Compose
                  </TabsTrigger>
                  <TabsTrigger 
                    value="preview" 
                    disabled={currentAnalytics.wordCount === 0}
                    className="gap-2"
                  >
                    <Eye className="h-4 w-4" />
                    Preview
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="compose" className="mt-6 space-y-6">
                  {/* Form Content */}
                  {activeType === "QuickPost" && <QuickPostForm state={quickPost} />}
                  {activeType === "ShortVideo" && <ShortVideoForm state={shortVideo} />}
                  {activeType === "Article" && (
                    <ArticleComposerForm state={article} fallbackAudience={audience} />
                  )}
                  {activeType === "Poll" && <PollComposerForm state={poll} />}
                  {activeType === "ResearchUpdate" && <ResearchUpdateForm state={researchUpdate} />}
                </TabsContent>
                
                <TabsContent value="preview" className="mt-6">
                  <PostPreview 
                    user={user}
                    activeType={activeType}
                    analytics={currentAnalytics}
                    audience={audience}
                    state={state}
                  />
                </TabsContent>
              </Tabs>
            </div>
          </div>

          {/* Enhanced Footer */}
          <DialogFooter className="flex shrink-0 items-center justify-between gap-3 border-t bg-gradient-to-r from-background to-muted/20 px-6 py-4">
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              {currentAnalytics.wordCount > 0 && (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-3 w-3 text-green-500" />
                  <span>Ready to publish</span>
                </div>
              )}
              <span>{helperText}</span>
            </div>
            
            <div className="flex items-center gap-3">
              <Button 
                type="button" 
                variant="ghost" 
                onClick={saveDraft}
                className="gap-2"
              >
                <Save className="h-4 w-4" />
                Save Draft
              </Button>
              
              <Button type="button" variant="ghost" onClick={close}>
                Cancel
              </Button>
              
              <Button 
                type="button" 
                onClick={onPost} 
                disabled={!canPost || isSubmitting}
                className="gap-2 min-w-[120px]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" />
                    Publish
                  </>
                )}
              </Button>
            </div>
          </DialogFooter>
        </div>

        {/* Enhanced Sidebar */}
        <div className="w-80 border-l bg-muted/20 overflow-y-auto">
          <div className="p-4 space-y-4">
            <h3 className="font-medium text-sm flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Writing Assistant
            </h3>
            
            <PostProgress progress={postProgress} analytics={currentAnalytics} />
            <WritingTips tips={writingTips} />
            
            {/* Community Guidelines */}
            <Card className="border-0 bg-muted/50">
              <CardContent className="p-4">
                <h4 className="text-sm font-medium mb-2">Community Guidelines</h4>
                <ul className="space-y-1 text-xs text-muted-foreground">
                  <li className="flex items-start gap-1">
                    <CheckCircle2 className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                    Share original research insights
                  </li>
                  <li className="flex items-start gap-1">
                    <CheckCircle2 className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                    Respect intellectual property
                  </li>
                  <li className="flex items-start gap-1">
                    <CheckCircle2 className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                    Cite sources appropriately
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DialogContent>
  )
})

// Enhanced Components
function EnhancedAudienceSelector({ 
  audience, 
  onChange 
}: { 
  audience: Audience
  onChange: (audience: Audience) => void 
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 min-w-[120px]">
          {audience === "Anyone" ? (
            <Globe className="h-4 w-4" />
          ) : (
            <Users className="h-4 w-4" />
          )}
          {audience === "Anyone" ? "Public" : "Network"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Who can see this?</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => onChange("Anyone")}>
          <Globe className="h-4 w-4 mr-3" />
          <div className="flex flex-col">
            <span className="font-medium">Public</span>
            <span className="text-xs text-muted-foreground">Anyone on the platform</span>
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onChange("Connections")}>
          <Users className="h-4 w-4 mr-3" />
          <div className="flex flex-col">
            <span className="font-medium">Your Network</span>
            <span className="text-xs text-muted-foreground">Your connections only</span>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function EnhancedComposerTypeSelector({
  activeType,
  composerTypes,
  onSelect,
}: {
  activeType: PostType
  composerTypes: any[]
  onSelect: (type: PostType) => void
}) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
      {composerTypes.map(({ type, label, helper, icon: Icon, category, color, gradient }) => (
        <button
          key={type}
          type="button"
          onClick={() => onSelect(type)}
          className={cn(
            "relative group p-4 rounded-xl border-2 text-left transition-all duration-200 hover:shadow-md hover:scale-[1.02]",
            activeType === type 
              ? "border-primary bg-primary/5 shadow-sm" 
              : "border-border bg-background hover:border-primary/30"
          )}
        >
          <div className="space-y-2">
            <div className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center transition-colors",
              activeType === type ? "bg-primary text-primary-foreground" : "bg-muted"
            )}>
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <div className="font-medium text-sm">{label}</div>
              <div className="text-xs text-muted-foreground">{helper}</div>
            </div>
          </div>
          {activeType === type && (
            <div className="absolute top-2 right-2">
              <CheckCircle2 className="h-4 w-4 text-primary" />
            </div>
          )}
        </button>
      ))}
    </div>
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
    <Card className="border-2">
      <CardContent className="p-6">
        <div className="flex items-start gap-3">
          <ComposerAvatar user={user} className="h-10 w-10" />
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-2">
              <span className="font-medium">{user?.name || "Your Name"}</span>
              <Badge variant="outline" className="text-xs">
                {activeType}
              </Badge>
              <span className="text-xs text-muted-foreground">• {audience}</span>
            </div>
            
            <div className="prose prose-sm max-w-none">
              {content ? (
                <div className="whitespace-pre-wrap leading-relaxed">
                  {content}
                </div>
              ) : (
                <div className="text-muted-foreground italic">
                  Your {activeType.toLowerCase()} content will appear here...
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-4 pt-2 text-sm text-muted-foreground">
              <span>Just now</span>
              <span>•</span>
              <span>{Math.ceil(analytics.readingTime)} min read</span>
              <span>•</span>
              <span>{audience === "Anyone" ? "Public" : "Network"}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
