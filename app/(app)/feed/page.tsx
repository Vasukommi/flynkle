"use client"

import { useEffect } from "react"
import { CreatePostComposer } from "@/components/create-post-composer"
import { PostCard } from "@/components/post-card"
import { usePostsStore } from "@/store/posts-store"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"

export default function FeedPage() {
  const posts = usePostsStore((s) => s.posts)
  const isLoading = usePostsStore((s) => s.isLoading)
  const feedLoaded = usePostsStore((s) => s.feedLoaded)
  const error = usePostsStore((s) => s.error)
  const fetchInitialFeed = usePostsStore((s) => s.fetchInitialFeed)
  const refreshFeed = usePostsStore((s) => s.refreshFeed)

  useEffect(() => {
    if (!feedLoaded) {
      fetchInitialFeed().catch(() => {
        /* handled via store error state */
      })
    }
  }, [feedLoaded, fetchInitialFeed])

  return (
    <div className="bg-muted flex flex-1 flex-col items-center justify-start p-6 md:p-10">
      <div className="flex w-full max-w-sm items-center justify-start md:max-w-3xl">
        <CreatePostComposer />
      </div>
      <div className="mt-4 grid w-full max-w-sm gap-3 md:max-w-3xl">
        {!feedLoaded && isLoading ? (
          <div className="flex items-center justify-center gap-2 rounded-md border bg-background p-6 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading feed…
          </div>
        ) : null}

        {error ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-md border bg-background p-6 text-sm text-muted-foreground">
            <span>Could not load your feed: {error}</span>
            <Button size="sm" onClick={() => fetchInitialFeed()} disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Retrying…
                </>
              ) : (
                "Try again"
              )}
            </Button>
          </div>
        ) : null}

        {posts.map((p) => (
          <PostCard key={p.id} post={p} />
        ))}

        {feedLoaded && !isLoading && posts.length === 0 && !error ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-md border bg-background p-6 text-sm text-muted-foreground">
            <span>Your feed is quiet right now.</span>
            <Button size="sm" onClick={() => refreshFeed()}>
              Refresh
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
