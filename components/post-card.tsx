"use client"

import { Card } from "@/components/ui/card"
import type { Post } from "@/store/posts-store"

import { PostActions } from "./post-card/post-actions"
import { PostAttachments } from "./post-card/post-attachments"
import { PostHeader } from "./post-card/post-header"

export function PostCard({ post }: { post: Post }) {
  return (
    <Card className="bg-background border p-3 sm:p-4 space-y-3">
      <PostHeader post={post} />
      <PostAttachments attachments={post.attachments} />
      <div className="border-t pt-2">
        <PostActions postId={post.id} />
      </div>
    </Card>
  )
}
