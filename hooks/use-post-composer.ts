"use client";

import { useEffect, useRef, useState } from "react";
import TurndownService from "turndown";
import { useFeedStore } from "@/store/feed-store";
import { Attachment, Post, PostType } from "@/lib/dummy-data";

type CurrentUser = {
  name: string;
  avatarUrl: string;
};

export function usePostComposer(currentUser: CurrentUser) {
  const { addPost } = useFeedStore();

  const [open, setOpen] = useState(false);
  const [htmlContent, setHtmlContent] = useState("");
  const [postType, setPostType] = useState<PostType>("Discussion");
  const [skills, setSkills] = useState("");
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [otherFiles, setOtherFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const turndownService = new TurndownService();

  useEffect(() => {
    return () => {
      imagePreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [imagePreviews]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length) {
      setOtherFiles((prevFiles) => [...prevFiles, ...files]);
    }
  };

  const handleRemoveFile = (indexToRemove: number) => {
    setOtherFiles((prevFiles) =>
      prevFiles.filter((_, index) => index !== indexToRemove)
    );
  };

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length) {
      setImageFiles((prevFiles) => [...prevFiles, ...files]);
      const newPreviewUrls = files.map((file) => URL.createObjectURL(file));
      setImagePreviews((prevPreviews) => [
        ...prevPreviews,
        ...newPreviewUrls,
      ]);
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setImageFiles((prevFiles) =>
      prevFiles.filter((_, index) => index !== indexToRemove)
    );
    setImagePreviews((prevPreviews) => {
      const urlToRemove = prevPreviews[indexToRemove];
      URL.revokeObjectURL(urlToRemove);
      return prevPreviews.filter((_, index) => index !== indexToRemove);
    });
  };

  const handleSubmit = () => {
    const markdownContent = turndownService.turndown(htmlContent);

    const attachments: Attachment[] = otherFiles.map((file) => ({
      name: file.name,
      url: "#",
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
          ? skills
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          : undefined,
      attachments: attachments.length > 0 ? attachments : undefined,
    };

    addPost(newPost);

    setHtmlContent("");
    setSkills("");
    setPostType("Discussion");
    setImageFiles([]);
    setImagePreviews([]);
    setOtherFiles([]);
    setOpen(false);
  };

  const canSubmit = !!htmlContent.replace(/<[^>]*>?/gm, "") || imageFiles.length > 0;

  return {
    // state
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
    // handlers
    handleFileSelect,
    handleRemoveFile,
    handleImageSelect,
    handleRemoveImage,
    handleSubmit,
    canSubmit,
  } as const;
}

