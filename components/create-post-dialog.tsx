"use client"

import { useState, useRef, useCallback, useMemo } from "react"
import { toast } from "sonner"
import {
  FileText,
  Image as ImageIcon,
  Video,
  Link2,
  Globe,
  Users,
  Eye,
  EyeOff,
  X,
  Upload,
  Camera,
  Loader2,
  Mic,
  Calendar,
  Hash,
  AtSign,
  Sparkles,
  Target,
  CheckCircle2,
  AlertCircle,
  Clock,
  BookOpen,
  Share2,
  Plus,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

type PostType = "text" | "article" | "research" | "announcement"
type Audience = "public" | "connections" | "private"

interface PostAnalytics {
  wordCount: number
  characterCount: number
  readingTime: number
  sentiment: "positive" | "neutral" | "professional"
}

// Mock user data - replace with actual user context
const currentUser = {
  name: "Dr. Sarah Johnson",
  email: "sarah.johnson@university.edu",
  avatar: "/avatars/sarah.jpg",
  title: "Research Scientist",
  institution: "MIT"
}

function usePostAnalytics(content: string): PostAnalytics {
  return useMemo(() => {
    const words = content.trim().split(/\s+/).filter(Boolean)
    const wordCount = words.length
    const characterCount = content.length
    const readingTime = Math.max(1, Math.ceil(wordCount / 200))

    // Simple sentiment analysis based on keywords
    const professionalKeywords = ["research", "study", "analysis", "findings", "methodology"]
    const positiveKeywords = ["excited", "proud", "amazing", "excellent", "breakthrough"]

    const lowerContent = content.toLowerCase()
    const hasProfessional = professionalKeywords.some(word => lowerContent.includes(word))
    const hasPositive = positiveKeywords.some(word => lowerContent.includes(word))

    let sentiment: "positive" | "neutral" | "professional" = "neutral"
    if (hasProfessional) sentiment = "professional"
    else if (hasPositive) sentiment = "positive"

    return { wordCount, characterCount, readingTime, sentiment }
  }, [content])
}

function PostTypeSelector({
  selectedType,
  onTypeChange
}: {
  selectedType: PostType
  onTypeChange: (type: PostType) => void
}) {
  const postTypes = [
    {
      id: "text" as PostType,
      label: "Quick Update",
      description: "Share thoughts, questions, or brief insights",
      icon: FileText,
      color: "bg-blue-500"
    },
    {
      id: "article" as PostType,
      label: "Article",
      description: "Long-form content with rich formatting",
      icon: BookOpen,
      color: "bg-green-500"
    },
    {
      id: "research" as PostType,
      label: "Research Findings",
      description: "Share research results and methodologies",
      icon: Target,
      color: "bg-purple-500"
    },
    {
      id: "announcement" as PostType,
      label: "Announcement",
      description: "Important updates and news",
      icon: Sparkles,
      color: "bg-orange-500"
    }
  ]

  return (
    <div className="grid grid-cols-2 gap-3">
      {postTypes.map((type) => (
        <button
          key={type.id}
          onClick={() => onTypeChange(type.id)}
          className={cn(
            "flex flex-col items-start gap-2 rounded-lg border p-3 text-left transition-all hover:border-primary/50",
            selectedType === type.id
              ? "border-primary bg-primary/5 shadow-sm"
              : "border-border bg-background hover:bg-muted/50"
          )}
        >
          <div className="flex items-center gap-2">
            <div className={cn("rounded-full p-1.5", type.color)}>
              <type.icon className="h-3 w-3 text-white" />
            </div>
            <span className="font-medium text-sm">{type.label}</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {type.description}
          </p>
        </button>
      ))}
    </div>
  )
}

function PostAnalyticsCard({ analytics }: { analytics: PostAnalytics }) {
  const getSentimentColor = (sentiment: PostAnalytics["sentiment"]) => {
    switch (sentiment) {
      case "positive": return "text-green-600"
      case "professional": return "text-blue-600"
      default: return "text-muted-foreground"
    }
  }

  const getSentimentLabel = (sentiment: PostAnalytics["sentiment"]) => {
    switch (sentiment) {
      case "positive": return "Positive"
      case "professional": return "Professional"
      default: return "Neutral"
    }
  }

  if (analytics.wordCount === 0) return null

  return (
    <Card className="border-0 bg-muted/30">
      <CardContent className="p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-muted-foreground">Post Analytics</span>
          <Badge
            variant="outline"
            className={cn("text-xs", getSentimentColor(analytics.sentiment))}
          >
            {getSentimentLabel(analytics.sentiment)}
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-3 text-xs">
          <div className="text-center">
            <div className="font-medium">{analytics.wordCount}</div>
            <div className="text-muted-foreground">Words</div>
          </div>
          <div className="text-center">
            <div className="font-medium">{analytics.characterCount}</div>
            <div className="text-muted-foreground">Characters</div>
          </div>
          <div className="text-center">
            <div className="font-medium">{analytics.readingTime}m</div>
            <div className="text-muted-foreground">Read time</div>
          </div>
        </div>

        {analytics.wordCount > 0 && (
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-muted-foreground">Engagement potential</span>
              <span>{Math.min(100, (analytics.wordCount / 50) * 100).toFixed(0)}%</span>
            </div>
            <Progress
              value={Math.min(100, (analytics.wordCount / 50) * 100)}
              className="h-1.5"
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function MediaUpload() {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return
    const fileArray = Array.from(files).slice(0, 4) // Max 4 files
    setSelectedFiles(prev => [...prev, ...fileArray].slice(0, 4))
  }

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-3">
      {selectedFiles.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {selectedFiles.map((file, index) => (
            <div key={index} className="relative group">
              <div className="aspect-video bg-muted rounded-lg flex items-center justify-center border overflow-hidden">
                {file.type.startsWith('image/') ? (
                  <img
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <FileText className="h-6 w-6 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground truncate">
                      {file.name}
                    </span>
                  </div>
                )}
              </div>
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => removeFile(index)}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          className="gap-2"
        >
          <ImageIcon className="h-4 w-4" />
          Add Media
        </Button>

        <span className="text-xs text-muted-foreground">
          {selectedFiles.length}/4 files
        </span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,video/*,.pdf,.doc,.docx"
        className="hidden"
        onChange={(e) => handleFileSelect(e.target.files)}
      />
    </div>
  )
}

export function CreatePostDialog() {
  const [open, setOpen] = useState(false)
  const [content, setContent] = useState("")
  const [postType, setPostType] = useState<PostType>("text")
  const [audience, setAudience] = useState<Audience>("public")
  const [isPosting, setIsPosting] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const analytics = usePostAnalytics(content)

  const adjustTextareaHeight = useCallback(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`
    }
  }, [])

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value)
    adjustTextareaHeight()
  }

  const handlePost = async () => {
    if (!content.trim()) return

    setIsPosting(true)
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))

      toast.success("Post published successfully!", {
        description: `Your ${postType} has been shared with your ${audience === 'public' ? 'public audience' : 'connections'}.`,
      })

      // Reset form
      setContent("")
      setPostType("text")
      setAudience("public")
      setOpen(false)
    } catch (error) {
      toast.error("Failed to publish post", {
        description: "Please try again later.",
      })
    } finally {
      setIsPosting(false)
    }
  }

  const getPlaceholder = () => {
    switch (postType) {
      case "article":
        return "Start writing your article... Use this space to share detailed insights, research findings, or thought leadership content."
      case "research":
        return "Share your research findings... Describe your methodology, results, and implications for the research community."
      case "announcement":
        return "What's your announcement? Share important updates, news, or opportunities with your network."
      default:
        return "What's on your mind? Share your thoughts, questions, or insights with the research community..."
    }
  }

  const canPost = content.trim().length > 0 && !isPosting

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Create Post
          </Button>
        </DialogTrigger>

        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col p-0">
          <DialogHeader className="px-6 pt-6 pb-4 border-b">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                <AvatarFallback>
                  {currentUser.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <DialogTitle className="text-lg">{currentUser.name}</DialogTitle>
                <DialogDescription className="text-sm">
                  {currentUser.title} at {currentUser.institution}
                </DialogDescription>
              </div>

              {/* Audience Selector */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    {audience === "public" ? (
                      <Globe className="h-4 w-4" />
                    ) : audience === "connections" ? (
                      <Users className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                    {audience === "public" ? "Public" : audience === "connections" ? "Network" : "Private"}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Who can see this?</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setAudience("public")}>
                    <Globe className="h-4 w-4 mr-2" />
                    <div className="flex flex-col">
                      <span>Public</span>
                      <span className="text-xs text-muted-foreground">Anyone on the platform</span>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setAudience("connections")}>
                    <Users className="h-4 w-4 mr-2" />
                    <div className="flex flex-col">
                      <span>Your Network</span>
                      <span className="text-xs text-muted-foreground">Your connections only</span>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setAudience("private")}>
                    <EyeOff className="h-4 w-4 mr-2" />
                    <div className="flex flex-col">
                      <span>Private</span>
                      <span className="text-xs text-muted-foreground">Only you can see this</span>
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto">
            <Tabs value="compose" className="h-full flex flex-col">
              <TabsList className="mx-6 mt-4 grid w-full grid-cols-2">
                <TabsTrigger value="compose">Compose</TabsTrigger>
                <TabsTrigger value="preview" disabled={content.trim().length === 0}>
                  Preview
                </TabsTrigger>
              </TabsList>

              <TabsContent value="compose" className="flex-1 px-6 pb-4 space-y-4">
                {/* Post Type Selection */}
                <div className="space-y-3">
                  <label className="text-sm font-medium">Post Type</label>
                  <PostTypeSelector
                    selectedType={postType}
                    onTypeChange={setPostType}
                  />
                </div>

                <Separator />

                {/* Content Input */}
                <div className="space-y-3">
                  <textarea
                    ref={textareaRef}
                    value={content}
                    onChange={handleContentChange}
                    placeholder={getPlaceholder()}
                    className="w-full min-h-[120px] max-h-[200px] resize-none border-0 bg-transparent px-0 py-2 text-base placeholder:text-muted-foreground focus-visible:outline-none"
                    style={{ height: '120px' }}
                  />
                </div>

                {/* Media Upload */}
                <MediaUpload />

                {/* Analytics */}
                <PostAnalyticsCard analytics={analytics} />

                {/* Research-specific features for research posts */}
                {postType === "research" && (
                  <Card className="border-0 bg-blue-50 dark:bg-blue-950/20">
                    <CardContent className="p-4">
                      <h4 className="text-sm font-medium flex items-center gap-2 mb-3">
                        <Target className="h-4 w-4 text-blue-600" />
                        Research Post Features
                      </h4>
                      <div className="space-y-2">
                        <Button variant="outline" size="sm" className="w-full justify-start gap-2">
                          <Hash className="h-3 w-3" />
                          Add Research Tags
                        </Button>
                        <Button variant="outline" size="sm" className="w-full justify-start gap-2">
                          <Link2 className="h-3 w-3" />
                          Link to Publication
                        </Button>
                        <Button variant="outline" size="sm" className="w-full justify-start gap-2">
                          <AtSign className="h-3 w-3" />
                          Tag Collaborators
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="preview" className="flex-1 px-6 pb-4">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Eye className="h-4 w-4" />
                    Post Preview
                  </div>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                          <AvatarFallback>
                            {currentUser.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">{currentUser.name}</span>
                            <Badge variant="outline" className="text-xs">
                              {postType}
                            </Badge>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {currentUser.title} at {currentUser.institution}
                          </div>
                          <div className="text-base leading-relaxed whitespace-pre-wrap">
                            {content || "Your post content will appear here..."}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <DialogFooter className="px-6 py-4 border-t bg-muted/20">
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {analytics.wordCount > 0 && (
                  <>
                    <Clock className="h-3 w-3" />
                    {analytics.readingTime} min read
                  </>
                )}
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setContent("")
                    setPostType("text")
                    setOpen(false)
                  }}
                  disabled={isPosting}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handlePost}
                  disabled={!canPost}
                  className="gap-2 min-w-[100px]"
                >
                  {isPosting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Posting...
                    </>
                  ) : (
                    <>
                      <Share2 className="h-4 w-4" />
                      Publish
                    </>
                  )}
                </Button>
              </div>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}
