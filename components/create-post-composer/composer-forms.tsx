"use client"

import { memo, useState } from "react"
import { 
  Loader2, 
  X, 
  Plus, 
  Maximize2,
  Hash,
  AtSign,
  Image as ImageIcon,
  Video as VideoIcon,
  Target,
  FileText,
  Clock,
  Settings2,
  Link2,
  Calendar,
  Tag,
  Users,
  Sparkles
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { BasicLexicalEditor } from "@/components/basic-lexical-editor"
import type { Audience } from "@/store/posts-store"
import { cn } from "@/lib/utils"

import type {
  ArticleComposerState,
  PollComposerState,
  QuickPostComposerState,
  ShortVideoComposerState,
  ResearchUpdateComposerState,
} from "./use-create-post-composer-state"
import { Switch } from "@radix-ui/react-switch"

// Enhanced Analytics Display Component
function AnalyticsDisplay({ analytics }: { analytics: any }) {
  const { wordCount, characterCount, readingTime, engagementPotential, sentiment } = analytics
  
  if (wordCount === 0) return null
  
  return (
    <Card className="border-0 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20">
      <CardContent className="p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-muted-foreground">Content Analytics</span>
          <Badge 
            variant={engagementPotential > 70 ? "default" : engagementPotential > 40 ? "secondary" : "outline"}
            className="text-xs"
          >
            {engagementPotential > 70 ? "High" : engagementPotential > 40 ? "Good" : "Basic"} Potential
          </Badge>
        </div>
        
        <div className="grid grid-cols-3 gap-2 text-xs mb-3">
          <div className="text-center">
            <div className="font-semibold text-blue-600">{wordCount}</div>
            <div className="text-muted-foreground">Words</div>
          </div>
          <div className="text-center">
            <div className="font-semibold text-blue-600">{Math.ceil(readingTime)}</div>
            <div className="text-muted-foreground">Min read</div>
          </div>
          <div className="text-center">
            <div className={cn(
              "font-semibold capitalize",
              sentiment === "professional" ? "text-purple-600" :
              sentiment === "positive" ? "text-green-600" : "text-gray-600"
            )}>
              {sentiment}
            </div>
            <div className="text-muted-foreground">Tone</div>
          </div>
        </div>
        
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Engagement Score</span>
            <span className="font-medium">{Math.round(engagementPotential)}%</span>
          </div>
          <Progress value={engagementPotential} className="h-1.5" />
        </div>
      </CardContent>
    </Card>
  )
}

// Tag Management Component
function TagInput({ 
  tags, 
  onAddTag, 
  onRemoveTag, 
  placeholder = "Add tags..." 
}: {
  tags: string[]
  onAddTag: (tag: string) => void
  onRemoveTag: (tag: string) => void
  placeholder?: string
}) {
  const [inputValue, setInputValue] = useState("")
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && inputValue.trim()) {
      e.preventDefault()
      onAddTag(inputValue.trim())
      setInputValue("")
    }
  }
  
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Hash className="h-4 w-4 text-muted-foreground" />
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-1"
          size="sm"
        />
        <Button 
          type="button" 
          size="sm" 
          onClick={() => {
            if (inputValue.trim()) {
              onAddTag(inputValue.trim())
              setInputValue("")
            }
          }}
        >
          Add
        </Button>
      </div>
      
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              #{tag}
              <button
                type="button"
                onClick={() => onRemoveTag(tag)}
                className="ml-1 hover:text-destructive"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}

interface QuickPostFormProps {
  state: QuickPostComposerState
}

export const QuickPostForm = memo(function QuickPostForm({ state }: QuickPostFormProps) {
  const { 
    text, 
    setText, 
    attachments, 
    fileInputRef, 
    onImagesChange, 
    removeAttachment,
    analytics,
    tags,
    addTag,
    removeTag,
    mentionedUsers,
    addMention,
    removeMention
  } = state

  return (
    <div className="space-y-4">
      {/* Main Content Input */}
      <div className="relative">
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Share your thoughts, research insights, or ask the community a question..."
          className="w-full min-h-32 resize-y rounded-xl border border-input bg-background px-4 py-3 text-base placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary transition-all"
          rows={4}
        />
        <div className="absolute bottom-3 right-3 text-xs text-muted-foreground">
          {text.length}/2000
        </div>
      </div>

      {/* Media Attachments */}
      {attachments.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {attachments.map((attachment) => (
            <div key={attachment.id} className="group relative overflow-hidden rounded-lg border bg-muted">
              <img 
                src={attachment.previewUrl} 
                alt={attachment.name} 
                className="h-32 w-full object-cover transition-transform group-hover:scale-105" 
              />
              
              {/* Upload Status Overlay */}
              {attachment.status === "uploading" && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                  <div className="text-center text-white">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                    <span className="text-xs">Uploading...</span>
                  </div>
                </div>
              )}
              
              {attachment.status === "error" && (
                <div className="absolute inset-0 bg-destructive/80 flex items-center justify-center">
                  <div className="text-center text-destructive-foreground">
                    <X className="h-6 w-6 mx-auto mb-2" />
                    <span className="text-xs">Failed</span>
                  </div>
                </div>
              )}

              {/* Remove Button */}
              <Button
                type="button"
                size="icon"
                variant="secondary"
                className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => removeAttachment(attachment.id)}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              type="button" 
              variant="outline" 
              size="sm" 
              onClick={() => fileInputRef.current?.click()}
              className="gap-2"
            >
              <ImageIcon className="h-4 w-4" />
              Add Images
            </Button>
          </TooltipTrigger>
          <TooltipContent>Upload up to 4 images</TooltipContent>
        </Tooltip>

        <Button type="button" variant="outline" size="sm" className="gap-2">
          <AtSign className="h-4 w-4" />
          Mention
        </Button>
      </div>

      {/* Enhanced Metadata Section */}
      <div className="space-y-3">
        <Separator />
        
        {/* Tags */}
        <TagInput
          tags={tags}
          onAddTag={addTag}
          onRemoveTag={removeTag}
          placeholder="Add tags to improve discoverability..."
        />

        {/* Analytics */}
        <AnalyticsDisplay analytics={analytics} />
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={onImagesChange}
      />
    </div>
  )
})

interface ShortVideoFormProps {
  state: ShortVideoComposerState
}

export const ShortVideoForm = memo(function ShortVideoForm({ state }: ShortVideoFormProps) {
  const { 
    caption, 
    setCaption, 
    attachment, 
    uploadStatus, 
    fileInputRef, 
    onVideoChange, 
    clear,
    analytics,
    tags,
    addTag,
    removeTag
  } = state

  return (
    <div className="space-y-4">
      {/* Caption Input */}
      <div className="relative">
        <textarea
          value={caption}
          onChange={(event) => setCaption(event.target.value)}
          placeholder="Add a compelling caption to your video..."
          className="w-full min-h-24 resize-y rounded-xl border border-input bg-background px-4 py-3 text-base placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all"
          rows={3}
        />
        <div className="absolute bottom-3 right-3 text-xs text-muted-foreground">
          {caption.length}/500
        </div>
      </div>

      {/* Video Upload Area */}
      <div className="rounded-xl border-2 border-dashed border-border/50 p-6 text-center bg-muted/20">
        {attachment ? (
          <div className="relative max-w-md mx-auto">
            <video 
              src={attachment.previewUrl} 
              controls 
              className="w-full h-48 rounded-lg object-cover bg-black" 
            />
            
            {/* Upload Status */}
            {uploadStatus === "uploading" && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center rounded-lg">
                <div className="text-center text-white">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto mb-3" />
                  <span className="text-sm font-medium">Processing video...</span>
                </div>
              </div>
            )}
            
            {uploadStatus === "error" && (
              <div className="absolute inset-0 bg-destructive/80 flex items-center justify-center rounded-lg">
                <div className="text-center text-destructive-foreground">
                  <X className="h-8 w-8 mx-auto mb-3" />
                  <span className="text-sm font-medium">Upload failed</span>
                  <p className="text-xs mt-1">Please try again</p>
                </div>
              </div>
            )}

            {/* Remove Button */}
            <Button
              type="button"
              size="icon"
              variant="secondary"
              className="absolute top-2 right-2"
              onClick={clear}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
              <VideoIcon className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">Upload a video</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Share research presentations, lab tours, or quick insights
              </p>
              <div className="flex flex-col items-center gap-2">
                <Button onClick={() => fileInputRef.current?.click()}>
                  Choose Video
                </Button>
                <span className="text-xs text-muted-foreground">
                  MP4, MOV up to 90 seconds
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Video Metadata */}
      <div className="space-y-3">
        <Separator />
        
        <TagInput
          tags={tags}
          onAddTag={addTag}
          onRemoveTag={removeTag}
          placeholder="Add video tags..."
        />

        <AnalyticsDisplay analytics={analytics} />
      </div>

      <input ref={fileInputRef} type="file" accept="video/*" className="hidden" onChange={onVideoChange} />
    </div>
  )
})

// Research Update Form Component
interface ResearchUpdateFormProps {
  state: ResearchUpdateComposerState
}

export const ResearchUpdateForm = memo(function ResearchUpdateForm({ state }: ResearchUpdateFormProps) {
  const {
    content,
    setContent,
    updateType,
    setUpdateType,
    attachments,
    fileInputRef,
    onFilesChange,
    removeAttachment,
    researchArea,
    setResearchArea,
    collaborators,
    addCollaborator,
    removeCollaborator,
    linkedPublications,
    addLinkedPublication,
    removeLinkedPublication,
    fundingSource,
    setFundingSource,
    analytics
  } = state

  return (
    <div className="space-y-6">
      {/* Update Type Selector */}
      <div className="space-y-3">
        <label className="text-sm font-medium">Update Type</label>
        <Select value={updateType} onValueChange={setUpdateType}>
          <SelectTrigger>
            <SelectValue placeholder="Select update type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="progress">Research Progress</SelectItem>
            <SelectItem value="finding">New Finding</SelectItem>
            <SelectItem value="methodology">Methodology Update</SelectItem>
            <SelectItem value="publication">Publication News</SelectItem>
            <SelectItem value="collaboration">Collaboration Opportunity</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Research Area */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Research Area</label>
        <Input
          value={researchArea}
          onChange={(e) => setResearchArea(e.target.value)}
          placeholder="e.g., Machine Learning, Neuroscience, Climate Science..."
        />
      </div>

      {/* Main Content */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Research Update</label>
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Share your research progress, findings, or methodological updates..."
          className="w-full min-h-40 resize-y rounded-xl border border-input bg-background px-4 py-3 text-base placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all"
          rows={6}
        />
      </div>

      {/* File Attachments */}
      {attachments.length > 0 && (
        <div className="space-y-2">
          <label className="text-sm font-medium">Attached Files</label>
          <div className="grid gap-2">
            {attachments.map((attachment) => (
              <div key={attachment.id} className="flex items-center gap-3 p-3 rounded-lg border bg-muted/30">
                <FileText className="h-5 w-5 text-muted-foreground" />
                <div className="flex-1">
                  <div className="font-medium text-sm">{attachment.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {attachment.status === "uploading" ? "Uploading..." : 
                     attachment.status === "error" ? "Upload failed" : 
                     "Ready"}
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeAttachment(attachment.id)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2">
        <Button 
          type="button" 
          variant="outline" 
          size="sm" 
          onClick={() => fileInputRef.current?.click()}
          className="gap-2"
        >
          <FileText className="h-4 w-4" />
          Attach Files
        </Button>
      </div>

      {/* Research Metadata */}
      <div className="space-y-4 p-4 rounded-lg bg-muted/20 border">
        <h4 className="font-medium text-sm flex items-center gap-2">
          <Target className="h-4 w-4" />
          Research Metadata
        </h4>

        {/* Collaborators */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">Collaborators</label>
          <TagInput
            tags={collaborators}
            onAddTag={addCollaborator}
            onRemoveTag={removeCollaborator}
            placeholder="Add collaborator names..."
          />
        </div>

        {/* Linked Publications */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">Related Publications</label>
          <TagInput
            tags={linkedPublications}
            onAddTag={addLinkedPublication}
            onRemoveTag={removeLinkedPublication}
            placeholder="Add DOI or publication title..."
          />
        </div>

        {/* Funding Source */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">Funding Source (Optional)</label>
          <Input
            value={fundingSource}
            onChange={(e) => setFundingSource(e.target.value)}
            placeholder="e.g., NSF Grant #123456, NIH R01..."
            size="sm"
          />
        </div>
      </div>

      {/* Analytics */}
      <AnalyticsDisplay analytics={analytics} />

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt,.csv,.xlsx"
        multiple
        className="hidden"
        onChange={onFilesChange}
      />
    </div>
  )
})

// Keep existing ArticleComposerForm and PollComposerForm with minor enhancements...
// [Previous ArticleComposerForm and PollComposerForm code remains the same but with added analytics]

interface ArticleComposerFormProps {
  state: ArticleComposerState
  fallbackAudience: Audience
}

export const ArticleComposerForm = memo(function ArticleComposerForm({
  state,
  fallbackAudience,
}: ArticleComposerFormProps) {
  const {
    title,
    summary,
    body,
    setTitle,
    setSummary,
    setBody,
    audience,
    coverUpload,
    coverDisplayUrl,
    isCoverUploading,
    coverHasError,
    fileInputRef,
    onCoverChange,
    clearCover,
    bodyPreviewBlocks,
    openFullComposer,
    analytics,
    tags,
    addTag,
    removeTag,
    collaborators,
    addCollaborator,
    removeCollaborator,
  } = state

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="text-sm font-medium uppercase tracking-wide text-muted-foreground flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Research Article
          </div>
          <p className="text-sm text-muted-foreground">Create comprehensive long-form content with rich formatting.</p>
        </div>
        <div className="flex items-center gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button type="button" variant="outline" size="sm" className="gap-2">
                <Sparkles className="h-4 w-4" />
                Preview
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:max-w-4xl p-0">
              <SheetHeader className="border-b px-6 py-4 bg-muted/30">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  <div>
                    <SheetTitle>Article Preview</SheetTitle>
                    <SheetDescription>
                      See how your article will appear to readers
                    </SheetDescription>
                  </div>
                </div>
              </SheetHeader>
              
              <div className="flex-1 overflow-y-auto p-6">
                <div className="prose prose-lg max-w-none">
                  {coverDisplayUrl && (
                    <div className="relative overflow-hidden rounded-xl border shadow-sm mb-8">
                      <img 
                        src={coverDisplayUrl} 
                        alt={coverUpload?.name ?? "Article cover"} 
                        className="w-full h-64 object-cover" 
                      />
                      {(isCoverUploading || coverHasError) && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm">
                          {isCoverUploading && (
                            <div className="bg-background/90 rounded-lg px-4 py-2">
                              <Loader2 className="h-4 w-4 animate-spin" />
                            </div>
                          )}
                          {coverHasError && (
                            <div className="bg-destructive/90 text-destructive-foreground rounded-lg px-4 py-2">
                              Upload failed
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div className="space-y-6">
                    <h1 className="text-4xl font-bold tracking-tight">
                      {title.trim() || "Your Article Title"}
                    </h1>
                    
                    {summary.trim() && (
                      <div className="text-xl text-muted-foreground leading-relaxed border-l-4 border-primary/20 pl-4">
                        {summary}
                      </div>
                    )}
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div>Published by {state.user?.name || "Author"}</div>
                      <div>•</div>
                      <div>{Math.ceil(analytics.readingTime)} min read</div>
                      <div>•</div>
                      <div>{audience || fallbackAudience}</div>
                    </div>
                    
                    <div className="prose-content">
                      {bodyPreviewBlocks.length > 0 ? (
                        bodyPreviewBlocks.map((blockLines, blockIndex) => (
                          <p key={`preview-block-${blockIndex}`} className="text-lg leading-relaxed mb-6">
                            {blockLines.map((line, lineIndex) => (
                              <span key={`preview-line-${blockIndex}-${lineIndex}`}>
                                {line}
                                {lineIndex < blockLines.length - 1 && <br />}
                              </span>
                            ))}
                          </p>
                        ))
                      ) : (
                        <div className="text-center py-12 text-muted-foreground">
                          <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                          <p>Start writing to see your content preview</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
          
          <Button type="button" variant="outline" size="sm" onClick={openFullComposer} className="gap-2">
            <Maximize2 className="h-4 w-4" />
            Full Editor
          </Button>
        </div>
      </div>

      {/* Article Fields */}
      <div className="space-y-4">
        <Input 
          value={title} 
          onChange={(event) => setTitle(event.target.value)} 
          placeholder="Write a compelling headline..." 
          className="text-xl font-semibold h-12"
        />
        
        <textarea
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
          placeholder="Add an engaging summary to hook your readers and explain the value of your article..."
          className="w-full min-h-20 resize-y rounded-lg border border-input bg-background px-3 py-2 text-base placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          rows={3}
        />

        <BasicLexicalEditor 
          initialValue={body} 
          onChange={setBody} 
          placeholder="Begin writing your article..."
          researchMode={true}
          showStats={false}
        />
      </div>

      {/* Cover Image Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Cover Image</label>
          <Button 
            type="button" 
            variant="outline" 
            size="sm" 
            onClick={() => fileInputRef.current?.click()}
            className="gap-2"
          >
            <ImageIcon className="h-4 w-4" />
            {coverDisplayUrl ? "Change" : "Add"} Cover
          </Button>
        </div>
        
        {coverDisplayUrl ? (
          <div className="relative overflow-hidden rounded-xl border">
            <img 
              src={coverDisplayUrl} 
              alt={coverUpload?.name ?? "Article cover"} 
              className="w-full h-48 object-cover" 
            />
            
            {(isCoverUploading || coverHasError) && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                {isCoverUploading && (
                  <div className="bg-background/90 rounded-lg px-4 py-3 flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                    <span className="text-sm font-medium">Processing image...</span>
                  </div>
                )}
                {coverHasError && (
                  <div className="bg-destructive/90 text-destructive-foreground rounded-lg px-4 py-3">
                    <span className="text-sm font-medium">Upload failed</span>
                  </div>
                )}
              </div>
            )}
            
            <Button
              type="button"
              size="icon"
              variant="secondary"
              className="absolute top-3 right-3"
              onClick={clearCover}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="border-2 border-dashed border-border/50 rounded-xl p-8 text-center bg-muted/20">
            <ImageIcon className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
            <h3 className="font-medium mb-2">Add a cover image</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Make your article more engaging with a high-quality image
            </p>
            <Button onClick={() => fileInputRef.current?.click()}>
              Choose Image
            </Button>
          </div>
        )}
      </div>

      {/* Article Metadata */}
      <div className="space-y-4 p-4 rounded-lg bg-muted/20 border">
        <h4 className="font-medium text-sm">Article Settings</h4>
        
        <TagInput
          tags={tags}
          onAddTag={addTag}
          onRemoveTag={removeTag}
          placeholder="Add research tags..."
        />
        
        <TagInput
          tags={collaborators}
          onAddTag={addCollaborator}
          onRemoveTag={removeCollaborator}
          placeholder="Tag collaborators..."
        />
      </div>

      {/* Analytics */}
      <AnalyticsDisplay analytics={analytics} />

      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onCoverChange} />
    </div>
  )
})

interface PollComposerFormProps {
  state: PollComposerState
}

export const PollComposerForm = memo(function PollComposerForm({ state }: PollComposerFormProps) {
  const { 
    question, 
    setQuestion, 
    options, 
    updateOption, 
    removeOption, 
    addOption,
    analytics,
    expirationDays,
    setExpirationDays,
    allowMultipleChoice,
    setAllowMultipleChoice,
    anonymousVoting,
    setAnonymousVoting
  } = state

  return (
    <div className="space-y-6">
      {/* Poll Question */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Poll Question</label>
        <Input 
          value={question} 
          onChange={(event) => setQuestion(event.target.value)} 
          placeholder="Ask a compelling question to engage your research community..."
          className="text-lg h-12"
        />
      </div>

      {/* Poll Options */}
      <div className="space-y-3">
        <label className="text-sm font-medium">Answer Options</label>
        <div className="space-y-2">
          {options.map((option, index) => (
            <div key={`poll-${index}`} className="flex items-center gap-3">
              <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-xs font-medium text-primary">
                {index + 1}
              </div>
              <Input
                value={option}
                onChange={(event) => updateOption(index, event.target.value)}
                placeholder={`Option ${index + 1}`}
                className="flex-1"
              />
              {options.length > 2 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeOption(index)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
        </div>
        
        {options.length < 4 && (
          <Button type="button" variant="outline" size="sm" onClick={addOption} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Option
          </Button>
        )}
      </div>

      {/* Poll Settings */}
      <div className="space-y-4 p-4 rounded-lg bg-muted/20 border">
        <h4 className="font-medium text-sm">Poll Settings</h4>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm">Allow multiple choice</label>
            <Switch checked={allowMultipleChoice} onCheckedChange={setAllowMultipleChoice} />
          </div>
          
          <div className="flex items-center justify-between">
            <label className="text-sm">Anonymous voting</label>
            <Switch checked={anonymousVoting} onCheckedChange={setAnonymousVoting} />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm">Poll duration</label>
            <Select value={expirationDays.toString()} onValueChange={(value) => setExpirationDays(parseInt(value))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 day</SelectItem>
                <SelectItem value="3">3 days</SelectItem>
                <SelectItem value="7">1 week</SelectItem>
                <SelectItem value="14">2 weeks</SelectItem>
                <SelectItem value="30">1 month</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Analytics */}
      <AnalyticsDisplay analytics={analytics} />
    </div>
  )
})
