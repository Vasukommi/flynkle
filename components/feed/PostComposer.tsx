"use client";

import { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import TurndownService from "turndown";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileText } from "lucide-react";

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
import { ImageIcon, Paperclip, X } from "lucide-react";
import { useFeedStore } from "@/store/feed-store";
import { Attachment, Post, PostType } from "@/lib/dummy-data";

const RichTextEditor = dynamic(
  () => import("@/components/editor/RichTextEditor").then((mod) => mod.RichTextEditor),
  { ssr: false }
);

const currentUser = {
  name: "Vasu Kommi",
  avatarUrl: "/avatars/shadcn.jpg",
};

export function PostComposer() {
  const { addPost } = useFeedStore();
  const [open, setOpen] = useState(false);
  const [htmlContent, setHtmlContent] = useState("");
  const [postType, setPostType] = useState<PostType>("Discussion");
  const [skills, setSkills] = useState("");
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const turndownService = new TurndownService();
  const [otherFiles, setOtherFiles] = useState<File[]>([]);

  useEffect(() => {
    return () => {
      imagePreviews.forEach(url => URL.revokeObjectURL(url));
    };
  }, [imagePreviews]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length) {
      setOtherFiles(prevFiles => [...prevFiles, ...files]);
    }
  };

  const handleRemoveFile = (indexToRemove: number) => {
    setOtherFiles(prevFiles => prevFiles.filter((_, index) => index !== indexToRemove));
  };

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length) {
      setImageFiles(prevFiles => [...prevFiles, ...files]);
      const newPreviewUrls = files.map(file => URL.createObjectURL(file));
      setImagePreviews(prevPreviews => [...prevPreviews, ...newPreviewUrls]);
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setImageFiles(prevFiles => prevFiles.filter((_, index) => index !== indexToRemove));
    setImagePreviews(prevPreviews => {
      const urlToRemove = prevPreviews[indexToRemove];
      URL.revokeObjectURL(urlToRemove);
      return prevPreviews.filter((_, index) => index !== indexToRemove);
    });
  };

  const handleSubmit = () => {
    const markdownContent = turndownService.turndown(htmlContent);

    const attachments: Attachment[] = otherFiles.map(file => ({
      name: file.name,
      url: "#", // In a real app, this would be the URL from your file storage
    }));

    const newPost: Post = {
      id: `post-${Date.now()}`,
      author: currentUser,
      postedAt: "Just now",
      type: postType,
      content: markdownContent,
      imageUrls: imagePreviews,
      stats: { likes: 0, comments: 0, shares: 0 },
      requiredSkills:
        postType === "Collaboration"
          ? skills.split(",").map((s) => s.trim()).filter(Boolean)
          : undefined,
    };

    addPost(newPost);

    setHtmlContent("");
    setSkills("");
    setPostType("Discussion");
    setImageFiles([]);
    setImagePreviews([]);
    setOpen(false);
  };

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

        {imagePreviews.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {imagePreviews.map((preview, index) => (
              <div key={index} className="relative">
                <img
                  src={preview}
                  alt={`Preview ${index + 1}`}
                  className="rounded-lg object-cover aspect-square"
                />
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute top-1 right-1 h-6 w-6 rounded-full"
                  onClick={() => handleRemoveImage(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {otherFiles.length > 0 && (
          <div className="flex flex-col gap-2 mt-4">
            {otherFiles.map((file, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-muted rounded-lg text-sm">
                <div className="flex items-center gap-2 truncate">
                  <FileText className="h-4 w-4 shrink-0" />
                  <span className="truncate">{file.name}</span>
                </div>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveFile(index)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}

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

          <Button onClick={handleSubmit} disabled={!htmlContent.replace(/<[^>]*>?/gm, '') && imageFiles.length === 0}>
            Post
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}