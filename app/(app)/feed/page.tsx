"use client"

import { CreatePostComposer } from "@/components/create-post-composer"
import { PostCard } from "@/components/post-card"
import { usePostsStore } from "@/store/posts-store"

export default function FeedPage() {
    const posts = usePostsStore((s) => s.posts)
    return (
        <div className="bg-muted flex flex-1 flex-col items-center justify-start p-6 md:p-10">
            <div className="flex w-full max-w-sm items-center justify-start md:max-w-3xl">
                <CreatePostComposer />
            </div>
            <div className="mt-4 grid w-full max-w-sm gap-3 md:max-w-3xl">
                {posts.map((p) => (
                    <PostCard key={p.id} post={p} />
                ))}
            </div>
        </div>
    )
}
