"use client"

import { useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import {
  Image as ImageIcon,
  Video as VideoIcon,
  FileText,
  Users,
  Globe,
  Paperclip,
} from "lucide-react"

import { Button } from "@/components/ui/button"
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card } from "@/components/ui/card"
import { useAuthStore } from "@/store/auth-store"
import { usePostsStore } from "@/store/posts-store"
import type { AttachmentKind } from "@/store/posts-store"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type Audience = "Anyone" | "Connections"
type PostType = "Discussion" | "Publication" | "Collaboration" | "Hypothesis"

export function CreatePostComposer() {
  const [open, setOpen] = useState(false)
  const [content, setContent] = useState("")
  const [audience, setAudience] = useState<Audience>("Anyone")
  const [files, setFiles] = useState<File[]>([])
  const [postType, setPostType] = useState<PostType>("Discussion")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const canPost = useMemo(() => content.trim().length > 0 || files.length > 0, [content, files])
  const { user } = useAuthStore()
  const createPost = usePostsStore((s) => s.createPost)

  function handleAttach(kind: "image" | "video") {
    // For now, use a single file input and let the user pick; validation could be added later.
    fileInputRef.current?.click()
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const list = e.target.files
    if (!list || list.length === 0) return
    setFiles((prev) => [...prev, ...Array.from(list)])
  }

  function clearAttachment() {
    setFiles([])
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  function onPost() {
    // Add to local feed store (replace later with API call)
    const attachments = files.map((f) => {
      const kind: AttachmentKind = f.type.startsWith("image/")
        ? "image"
        : f.type.startsWith("video/")
        ? "video"
        : "file"
      return {
        url: URL.createObjectURL(f),
        kind,
        name: f.name,
        mime: f.type,
      }
    })

    createPost({
      authorId: user?.id ?? null,
      authorFirstName: user?.first_name ?? null,
      authorLastName: user?.last_name ?? null,
      content: content.trim(),
      type: postType,
      audience,
      attachments,
    })

    toast.success(`Posted ${postType} to ${audience}`)
    setOpen(false)
    setContent("")
    clearAttachment()
  }

  return (
    <div className="w-full">
      {/* Collapsed composer (like LinkedIn) */}
      <Dialog open={open} onOpenChange={setOpen}>
        <Card className="bg-background border p-2 sm:p-3">
          <div className="flex items-center gap-2.5">
            <Avatar className="h-8 w-8">
              <AvatarImage src="/avatars/shadcn.jpg" alt="You" />
              <AvatarFallback className="uppercase">
                {(() => {
                  const a = (user?.first_name || "").trim()
                  const b = (user?.last_name || "").trim()
                  if (a || b) return `${a?.[0] ?? ""}${b?.[0] ?? ""}`.toUpperCase() || "U"
                  return (user?.email?.[0] || "U").toUpperCase()
                })()}
              </AvatarFallback>
            </Avatar>
            <DialogTrigger asChild>
              <button className="text-muted-foreground bg-muted/40 hover:bg-muted/60 w-full rounded-full px-3 py-1.5 text-left text-sm">
                Start a post
              </button>
            </DialogTrigger>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1.5 sm:flex sm:items-center sm:gap-2">
            <Button variant="ghost" size="sm" className="justify-start h-8 px-2" onClick={() => setOpen(true)}>
              <ImageIcon className="text-sky-600" />
              <span className="text-xs">Photo</span>
            </Button>
            <Button variant="ghost" size="sm" className="justify-start h-8 px-2" onClick={() => setOpen(true)}>
              <VideoIcon className="text-rose-600" />
              <span className="text-xs">Video</span>
            </Button>
            <Button variant="ghost" size="sm" className="justify-start h-8 px-2" onClick={() => setOpen(true)}>
              <FileText className="text-emerald-600" />
              <span className="text-xs">Write</span>
            </Button>
          </div>
        </Card>

        {/* Expanded dialog */}
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Create a post</DialogTitle>
            <DialogDescription>Share your thoughts or an update.</DialogDescription>
          </DialogHeader>

          <div className="flex items-start gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src="/avatars/shadcn.jpg" alt="You" />
              <AvatarFallback className="uppercase">
                {(() => {
                  const a = (user?.first_name || "").trim()
                  const b = (user?.last_name || "").trim()
                  if (a || b) return `${a?.[0] ?? ""}${b?.[0] ?? ""}`.toUpperCase() || "U"
                  return (user?.email?.[0] || "U").toUpperCase()
                })()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="mb-2 flex flex-wrap gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-2">
                      {audience === "Anyone" ? <Globe className="opacity-80" /> : <Users className="opacity-80" />}
                      {audience}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    <DropdownMenuLabel>Choose audience</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => setAudience("Anyone")}>
                      <Globe /> Anyone
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setAudience("Connections")}>
                      <Users /> Connections
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Select value={postType} onValueChange={(v) => setPostType(v as PostType)}>
                  <SelectTrigger size="sm">
                    <SelectValue placeholder="Post type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Discussion">Discussion</SelectItem>
                    <SelectItem value="Publication">Publication</SelectItem>
                    <SelectItem value="Collaboration">Collaboration</SelectItem>
                    <SelectItem value="Hypothesis">Hypothesis</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                  postType === "Discussion"
                    ? "Start a discussion..."
                    : postType === "Publication"
                    ? "Summarize your publication or share a link..."
                    : postType === "Collaboration"
                    ? "Describe the project and the collaboration you seek..."
                    : "State your hypothesis and invite feedback..."
                }
                className="bg-background text-foreground placeholder:text-muted-foreground w-full min-h-36 resize-y rounded-md p-0 text-base outline-none border-0 focus-visible:ring-0"
                rows={5}
              />

          {files.length > 0 && (
            <div className="mt-3 space-y-3">
              {files.map((f, idx) => (
                <div key={`${f.name}-${idx}`} className="">
                  {f.type.startsWith("image/") || f.type.startsWith("video/") ? (
                    <div className="relative overflow-hidden rounded-md border">
                      {f.type.startsWith("image/") ? (
                        <div className="relative aspect-[4/3] w-full">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            alt={f.name}
                            src={URL.createObjectURL(f)}
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="relative aspect-video w-full">
                          <video
                            src={URL.createObjectURL(f)}
                            controls
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bg-accent/40 text-foreground border-accent/60 flex items-center gap-3 rounded-md border px-3 py-2 text-sm">
                      <Paperclip className="opacity-70" />
                      <div className="min-w-0 flex-1 truncate">{f.name}</div>
                      <span className="text-muted-foreground text-xs">
                        {(f.size / 1024).toFixed(0)} KB
                      </span>
                    </div>
                  )}
                </div>
              ))}
              <div className="mt-2">
                <Button variant="ghost" size="sm" onClick={clearAttachment}>
                  Remove all attachments
                </Button>
              </div>
            </div>
          )}

              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,video/*,.pdf,.doc,.docx,.txt,.rtf,.ppt,.pptx,.xls,.xlsx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 sm:gap-2">
              <Button variant="ghost" size="icon" onClick={() => handleAttach("image")} title="Add photo">
                <ImageIcon />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => handleAttach("video")} title="Add video">
                <VideoIcon />
              </Button>
            </div>
            <DialogFooter>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={onPost} disabled={!canPost}>
                Post
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
