"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import {
  RefreshCw,
  Loader2,
  TrendingUp,
  Users,
  BookOpen,
  Target,
  Settings2,
  Sparkles,
  Globe,
  AlertTriangle,
  DollarSign,
  ExternalLink,
  type LucideIcon
} from "lucide-react"
import { usePathname, useRouter } from "next/navigation"

import { CreatePostComposer } from "@/components/create-post-composer"
import { PostCard } from "@/components/post-card"
import { usePostsStore } from "@/store/posts-store"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  TooltipProvider,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

const forYouRecommendations = [
  {
    type: "paper",
    title: "Breakthrough in Quantum Error Correction",
    subtitle: "Dr. Chen et al. • Nature Physics",
    matchScore: 94
  },
  {
    type: "person",
    title: "Dr. Martinez (MIT)",
    subtitle: "Quantum ML • 12 mutual connections",
    matchScore: 89
  },
  {
    type: "grant",
    title: "NSF AI Research Initiative",
    subtitle: "$2M • Due March 15",
    matchScore: 92
  }
]

const trendingResearch = [
  { domain: "Quantum AI", growth: "+23%", posts: 89, hotness: "🔥" },
  { domain: "Gene Therapy", growth: "+18%", posts: 156, hotness: "🧬" },
  { domain: "Climate Tech", growth: "+15%", posts: 234, hotness: "⚡" },
  { domain: "Space Mining", growth: "+12%", posts: 67, hotness: "🚀" },
  { domain: "Green Energy", growth: "+8%", posts: 145, hotness: "🌱" }
]

const FEED_FILTER_ROUTES = {
  all: "/feed",
  trending: "/feed/trending",
  research: "/feed/research",
  articles: "/feed/articles",
  following: "/feed/following"
} as const

type FeedFilter = keyof typeof FEED_FILTER_ROUTES

const FEED_SEGMENT_TO_FILTER: Partial<Record<string, FeedFilter>> = {
  trending: "trending",
  research: "research",
  articles: "articles",
  following: "following"
}

function ForYouRecommendations() {
  return (
    <Card className="h-fit">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          For You
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {forYouRecommendations.map((rec, index) => (
          <div key={index} className="p-2 rounded-lg border hover:shadow-sm transition-all cursor-pointer">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                {rec.type === "paper" && <BookOpen className="h-3 w-3 text-blue-600" />}
                {rec.type === "person" && <Users className="h-3 w-3 text-green-600" />}
                {rec.type === "grant" && <DollarSign className="h-3 w-3 text-orange-600" />}
                <Badge variant="secondary" className="text-xs px-1 py-0">
                  {rec.matchScore}%
                </Badge>
              </div>
              <ExternalLink className="h-3 w-3 text-muted-foreground" />
            </div>
            <h4 className="font-medium text-xs mb-0.5 leading-tight">{rec.title}</h4>
            <p className="text-xs text-muted-foreground leading-tight">{rec.subtitle}</p>
          </div>
        ))}
        <Button variant="ghost" size="sm" className="w-full mt-3 h-8">
          View All Suggestions
        </Button>
      </CardContent>
    </Card>
  )
}

function TrendingResearch() {
  return (
    <Card className="h-fit">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Trending Research
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {trendingResearch.map((trend) => (
          <div key={trend.domain} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-6 h-6 rounded bg-primary/10">
                <span className="text-sm">{trend.hotness}</span>
              </div>
              <div>
                <div className="font-medium text-xs">{trend.domain}</div>
                <div className="text-xs text-muted-foreground">{trend.posts} discussions</div>
              </div>
            </div>
            <Badge variant="secondary" className="text-green-600 font-medium text-xs px-1">
              {trend.growth}
            </Badge>
          </div>
        ))}
        <Button variant="ghost" size="sm" className="w-full mt-3 h-8">
          Explore All Topics
        </Button>
      </CardContent>
    </Card>
  )
}

function FeedSkeleton() {
  return (
    <div className="space-y-6">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="w-full">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-muted animate-pulse" />
              <div className="space-y-2">
                <div className="h-4 w-32 bg-muted rounded animate-pulse" />
                <div className="h-3 w-24 bg-muted rounded animate-pulse" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="h-4 w-full bg-muted rounded animate-pulse" />
              <div className="h-4 w-3/4 bg-muted rounded animate-pulse" />
              <div className="h-4 w-1/2 bg-muted rounded animate-pulse" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function FeedFilters({
  activeFilter,
  onFilterChange
}: {
  activeFilter: FeedFilter
  onFilterChange: (filter: FeedFilter) => void
}) {
  const filters: { id: FeedFilter; label: string; icon: LucideIcon }[] = [
    { id: "all", label: "Home", icon: Globe },
    { id: "trending", label: "Trending", icon: TrendingUp },
    { id: "research", label: "Research", icon: Target },
    { id: "articles", label: "Articles", icon: BookOpen },
    { id: "following", label: "Following", icon: Users },
  ]

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2">
      {filters.map((filter) => (
        <Button
          key={filter.id}
          variant={activeFilter === filter.id ? "default" : "ghost"}
          size="sm"
          onClick={() => onFilterChange(filter.id)}
          className={cn(
            "flex items-center gap-2 whitespace-nowrap transition-all",
            activeFilter === filter.id && "shadow-md"
          )}
        >
          <filter.icon className="h-4 w-4" />
          {filter.label}
        </Button>
      ))}
    </div>
  )
}

function EmptyFeedState({ onRefresh }: { onRefresh: () => void }) {
  return (
    <Card className="text-center py-12">
      <CardContent>
        <div className="space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center">
            <Sparkles className="h-8 w-8 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-2">Your feed is quiet right now</h3>
            <p className="text-muted-foreground mb-4 max-w-md mx-auto">
              Start following researchers, join research groups, or create your first post to see content here.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={onRefresh} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Feed
            </Button>
            <Button>
              <Users className="h-4 w-4 mr-2" />
              Find Researchers
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function ErrorFeedState({
  error,
  onRetry,
  isLoading
}: {
  error: string
  onRetry: () => void
  isLoading: boolean
}) {
  return (
    <Card className="text-center py-12 border-destructive/20 bg-destructive/5">
      <CardContent>
        <div className="space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-destructive/10 flex items-center justify-center">
            <AlertTriangle className="h-8 w-8 text-destructive" />
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-2 text-destructive">Failed to load feed</h3>
            <p className="text-muted-foreground mb-4 max-w-md mx-auto">
              {error}
            </p>
          </div>
          <Button onClick={onRetry} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Retrying...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Try Again
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default function FeedPage() {
  const posts = usePostsStore((s) => s.posts)
  const isLoading = usePostsStore((s) => s.isLoading)
  const feedLoaded = usePostsStore((s) => s.feedLoaded)
  const error = usePostsStore((s) => s.error)
  const fetchInitialFeed = usePostsStore((s) => s.fetchInitialFeed)
  const refreshFeed = usePostsStore((s) => s.refreshFeed)
  const pathname = usePathname()
  const router = useRouter()

  const routeFilter = useMemo<FeedFilter>(() => {
    const segments = pathname.split("/").filter(Boolean)
    if (segments[0] !== "feed") {
      return "all"
    }

    const segmentFilter = segments[1] ? FEED_SEGMENT_TO_FILTER[segments[1]] : undefined
    return segmentFilter ?? "all"
  }, [pathname])

  const [activeFilter, setActiveFilter] = useState<FeedFilter>(routeFilter)
  const [searchQuery, setSearchQuery] = useState("")
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    setActiveFilter(routeFilter)
  }, [routeFilter])

  const handleFilterChange = useCallback(
    (filter: FeedFilter) => {
      setActiveFilter(filter)

      const targetPath = FEED_FILTER_ROUTES[filter]
      if (pathname !== targetPath) {
        router.push(targetPath)
      }
    },
    [pathname, router]
  )

  const filteredPosts = useMemo(() => {
    let filtered = posts

    if (activeFilter !== "all") {
      filtered = filtered.filter((post) => {
        switch (activeFilter) {
          case "trending":
            return (post.metrics?.likes ?? 0) > 10
          case "following":
            return Boolean(post.author.isFollowing)
          case "research":
            return post.type === "ResearchUpdate" || post.type === "Article"
          case "articles":
            return post.type === "Article"
          default:
            return true
        }
      })
    }

    if (searchQuery) {
      const loweredQuery = searchQuery.toLowerCase()
      filtered = filtered.filter((post) => {
        const authorName = `${post.author.firstName} ${post.author.lastName}`.trim().toLowerCase()
        return (
          post.content.toLowerCase().includes(loweredQuery) ||
          authorName.includes(loweredQuery)
        )
      })
    }

    return filtered
  }, [posts, activeFilter, searchQuery])

  useEffect(() => {
    if (!feedLoaded) {
      fetchInitialFeed().catch(() => undefined)
    }
  }, [feedLoaded, fetchInitialFeed])

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

            <div className="hidden lg:block lg:col-span-3">
              <div className="sticky top-20 space-y-6 max-h-[calc(100vh-6rem)] overflow-y-auto">
                {/* <ForYouRecommendations /> */}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold">Discovery Feed</h1>
                    <p className="text-muted-foreground">
                      Stay updated with the latest research insights and discoveries
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
                      <SheetTrigger asChild>
                        <Button variant="outline" size="icon" className="lg:hidden">
                          <Settings2 className="h-4 w-4" />
                        </Button>
                      </SheetTrigger>
                      <SheetContent side="right" className="w-80">
                        <SheetHeader>
                          <SheetTitle>Research Discovery</SheetTitle>
                          <SheetDescription>
                            Personalized recommendations and trending research
                          </SheetDescription>
                        </SheetHeader>
                        <div className="mt-6 space-y-6">
                          <ForYouRecommendations />
                          <TrendingResearch />
                        </div>
                      </SheetContent>
                    </Sheet>
                  </div>
                </div>

                <div className="space-y-3">
                  <FeedFilters
                    activeFilter={activeFilter}
                    onFilterChange={handleFilterChange}
                  />

                  {(searchQuery || activeFilter !== "all") && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>
                        {filteredPosts.length} result{filteredPosts.length !== 1 ? 's' : ''}
                        {searchQuery && ` for "${searchQuery}"`}
                        {activeFilter !== "all" && ` in ${activeFilter}`}
                      </span>
                      {(searchQuery || activeFilter !== "all") && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSearchQuery("")
                            handleFilterChange("all")
                          }}
                        >
                          Clear filters
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <CreatePostComposer />

              <div className="space-y-6">
                {!feedLoaded && isLoading && <FeedSkeleton />}

                {error && (
                  <ErrorFeedState
                    error={error}
                    onRetry={() => fetchInitialFeed()}
                    isLoading={isLoading}
                  />
                )}

                {feedLoaded && !isLoading && filteredPosts.length === 0 && !error && (
                  <EmptyFeedState onRefresh={() => refreshFeed()} />
                )}

                {filteredPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}

                {feedLoaded && filteredPosts.length > 0 && (
                  <div className="text-center pt-8">
                    <Button variant="outline" onClick={() => refreshFeed()}>
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Load More Posts
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="hidden lg:block lg:col-span-3">
              <div className="sticky top-20 space-y-6 max-h-[calc(100vh-6rem)] overflow-y-auto">
                {/* <TrendingResearch /> */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}
