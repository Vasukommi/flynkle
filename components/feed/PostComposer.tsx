"use client";

import dynamic from "next/dynamic";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ImageIcon, Paperclip } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PostType } from "@/lib/dummy-data";
import { ImagePreviewGrid } from "./ImagePreviewGrid";
import { AttachmentList } from "./AttachmentList";
import { usePostComposer } from "@/hooks/use-post-composer";

const RichTextEditor = dynamic(
  () =>
    import("@/components/editor/RichTextEditor").then(
      (mod) => mod.RichTextEditor
    ),
  { ssr: false }
);

const currentUser = {
  name: "Vasu Kommi",
  avatarUrl: "/avatars/shadcn.jpg",
};

export function PostComposer() {
  const {
    open,
    setOpen,
    htmlContent,
    setHtmlContent,
    postType,
    setPostType,
    skills,
    setSkills,
    imageFiles,
    imagePreviews,
    otherFiles,
    fileInputRef,
    handleImageSelect,
    handleRemoveImage,
    handleFileSelect,
    handleRemoveFile,
    handleSubmit,
    canSubmit,
  } = usePostComposer(currentUser);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <div className="border rounded-lg p-4 mb-6 cursor-pointer hover:bg-muted/50 transition-colors">
          <div className="flex items-center gap-4">
            <Avatar>
              <AvatarImage src={currentUser.avatarUrl} />
              <AvatarFallback>VK</AvatarFallback>
            </Avatar>
            <div className="text-muted-foreground">
              Share your research or ask a question...
            </div>
          </div>
        </div>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>Create Post</DialogTitle>
        </DialogHeader>

        <div className="flex items-center gap-2">
          <Avatar>
            <AvatarImage src={currentUser.avatarUrl} />
            <AvatarFallback>VK</AvatarFallback>
          </Avatar>
          <Select value={postType} onValueChange={(value) => setPostType(value as PostType)}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Post Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Discussion">Discussion</SelectItem>
              <SelectItem value="Publication">Publication</SelectItem>
              <SelectItem value="Collaboration">Collaboration</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <RichTextEditor
          content={htmlContent}
          onChange={(html) => setHtmlContent(html)}
        />

        <ImagePreviewGrid
          previews={imagePreviews}
          onRemove={handleRemoveImage}
        />

        <AttachmentList files={otherFiles} onRemove={handleRemoveFile} />

        {postType === "Collaboration" && (
          <Input
            placeholder="Enter required skills, separated by commas..."
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
          />
        )}

        <DialogFooter className="justify-between">
          <div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageSelect}
              className="hidden"
              accept="image/*"
              multiple
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Paperclip className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onSelect={() => fileInputRef.current?.click()}>
                  <ImageIcon className="mr-2 h-4 w-4" />
                  <span>Image</span>
                </DropdownMenuItem>
                <DropdownMenuItem disabled>
                  <span>PDF Document</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <Button onClick={handleSubmit} disabled={!canSubmit}>
            Post
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
