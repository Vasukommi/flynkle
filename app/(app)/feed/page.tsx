"use client"

import { useEffect, useState, useMemo } from "react"
import {
  RefreshCw,
  Loader2,
  TrendingUp,
  Users,
  BookOpen,
  Target,
  Filter,
  Search,
  Bell,
  Settings2,
  ChevronDown,
  Plus,
  Sparkles,
  Clock,
  BarChart3,
  Zap,
  Globe,
  Star,
  MessageSquare,
  Share2,
  Bookmark,
  AlertTriangle,
  Calendar
} from "lucide-react"

import { CreatePostComposer } from "@/components/create-post-composer"
import { PostCard } from "@/components/post-card"
import { usePostsStore } from "@/store/posts-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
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
import { cn } from "@/lib/utils"

// Mock data for enhanced features (replace with actual data from your stores)
const trendingTopics = [
  { name: "Machine Learning", posts: 234, trending: "+15%" },
  { name: "Climate Science", posts: 156, trending: "+8%" },
  { name: "Quantum Computing", posts: 89, trending: "+23%" },
  { name: "Biotechnology", posts: 198, trending: "+12%" },
  { name: "Renewable Energy", posts: 145, trending: "+5%" }
]

const suggestedConnections = [
  {
    name: "Dr. Sarah Chen",
    title: "AI Research Scientist",
    institution: "MIT",
    mutualConnections: 12,
    avatar: "/avatars/sarah.jpg"
  },
  {
    name: "Prof. Michael Rodriguez",
    title: "Climate Researcher",
    institution: "Stanford",
    mutualConnections: 8,
    avatar: "/avatars/michael.jpg"
  },
  {
    name: "Dr. Emily Watson",
    title: "Neuroscientist",
    institution: "Harvard",
    mutualConnections: 15,
    avatar: "/avatars/emily.jpg"
  }
]

const weeklyStats = {
  posts: 12,
  engagement: "+34%",
  reach: "2.4k",
  collaborations: 3
}

// Enhanced Loading Component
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

// Feed Filters Component
function FeedFilters({
  activeFilter,
  onFilterChange
}: {
  activeFilter: string
  onFilterChange: (filter: string) => void
}) {
  const filters = [
    { id: "all", label: "All Posts", icon: Globe },
    { id: "trending", label: "Trending", icon: TrendingUp },
    { id: "following", label: "Following", icon: Users },
    { id: "research", label: "Research", icon: Target },
    { id: "articles", label: "Articles", icon: BookOpen },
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

// Trending Topics Sidebar
function TrendingTopics() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Trending Topics
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {trendingTopics.map((topic, index) => (
          <div key={topic.name} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-6 h-6 rounded bg-primary/10 text-xs font-semibold text-primary">
                {index + 1}
              </div>
              <div>
                <div className="font-medium text-sm">{topic.name}</div>
                <div className="text-xs text-muted-foreground">{topic.posts} posts</div>
              </div>
            </div>
            <Badge variant="secondary" className="text-xs text-green-600">
              {topic.trending}
            </Badge>
          </div>
        ))}
        <Button variant="ghost" size="sm" className="w-full mt-3">
          View All Topics
        </Button>
      </CardContent>
    </Card>
  )
}

// Research Insights Widget
function ResearchInsights() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          Your Research Impact
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 rounded-lg bg-muted/30">
            <div className="text-2xl font-bold text-primary">{weeklyStats.posts}</div>
            <div className="text-xs text-muted-foreground">Posts This Week</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/30">
            <div className="text-2xl font-bold text-green-600">{weeklyStats.engagement}</div>
            <div className="text-xs text-muted-foreground">Engagement Growth</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/30">
            <div className="text-2xl font-bold text-blue-600">{weeklyStats.reach}</div>
            <div className="text-xs text-muted-foreground">Weekly Reach</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/30">
            <div className="text-2xl font-bold text-purple-600">{weeklyStats.collaborations}</div>
            <div className="text-xs text-muted-foreground">Collaborations</div>
          </div>
        </div>
        <Button variant="outline" size="sm" className="w-full mt-4">
          View Detailed Analytics
        </Button>
      </CardContent>
    </Card>
  )
}

// Suggested Connections
function SuggestedConnections() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          Connect with Researchers
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {suggestedConnections.map((person) => (
          <div key={person.name} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-white font-semibold text-sm">
                {person.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <div className="font-medium text-sm">{person.name}</div>
                <div className="text-xs text-muted-foreground">{person.title}</div>
                <div className="text-xs text-muted-foreground">{person.institution} • {person.mutualConnections} mutual</div>
              </div>
            </div>
            <Button size="sm" variant="outline">
              Connect
            </Button>
          </div>
        ))}
        <Button variant="ghost" size="sm" className="w-full mt-3">
          View All Suggestions
        </Button>
      </CardContent>
    </Card>
  )
}

// Empty State Component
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

// Error State Component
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

  const [activeFilter, setActiveFilter] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Filter posts based on active filter and search
  const filteredPosts = useMemo(() => {
    let filtered = posts

    // Apply filter
    if (activeFilter !== "all") {
      filtered = filtered.filter(post => {
        switch (activeFilter) {
          case "trending":
            return post.metrics?.likes > 10 // Simple trending logic
          case "following":
            return post.author.isFollowing
          case "research":
            return post.type === "ResearchUpdate" || post.type === "Article"
          case "articles":
            return post.type === "Article"
          default:
            return true
        }
      })
    }

    // Apply search
    if (searchQuery) {
      filtered = filtered.filter(post =>
        post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.author.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    return filtered
  }, [posts, activeFilter, searchQuery])

  useEffect(() => {
    if (!feedLoaded) {
      fetchInitialFeed().catch(() => {
        /* handled via store error state */
      })
    }
  }, [feedLoaded, fetchInitialFeed])

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Sidebar - Desktop */}
            <div className="hidden lg:block lg:col-span-3 space-y-6">
              <TrendingTopics />
              <ResearchInsights />
              <SuggestedConnections />
            </div>

            {/* Main Content */}
            <div className="lg:col-span-6 space-y-6">
              {/* Enhanced Header */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold">Research Feed</h1>
                    <p className="text-muted-foreground">
                      Stay updated with the latest research insights and discoveries
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" size="icon">
                          <Bell className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Notifications</TooltipContent>
                    </Tooltip>

                    {/* Mobile Sidebar Toggle */}
                    <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
                      <SheetTrigger asChild>
                        <Button variant="outline" size="icon" className="lg:hidden">
                          <Settings2 className="h-4 w-4" />
                        </Button>
                      </SheetTrigger>
                      <SheetContent side="right" className="w-80">
                        <SheetHeader>
                          <SheetTitle>Research Dashboard</SheetTitle>
                          <SheetDescription>
                            Trending topics and connections
                          </SheetDescription>
                        </SheetHeader>
                        <div className="mt-6 space-y-6">
                          <TrendingTopics />
                          <ResearchInsights />
                          <SuggestedConnections />
                        </div>
                      </SheetContent>
                    </Sheet>
                  </div>
                </div>

                {/* Search and Filters */}
                <div className="space-y-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search posts, researchers, or topics..."
                      className="pl-10 bg-background/50 backdrop-blur"
                    />
                  </div>

                  <FeedFilters
                    activeFilter={activeFilter}
                    onFilterChange={setActiveFilter}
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
                            setActiveFilter("all")
                          }}
                        >
                          Clear filters
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Create Post Composer */}
              <CreatePostComposer />

              {/* Feed Content */}
              <div className="space-y-6">
                {/* Loading State */}
                {!feedLoaded && isLoading && <FeedSkeleton />}

                {/* Error State */}
                {error && (
                  <ErrorFeedState
                    error={error}
                    onRetry={() => fetchInitialFeed()}
                    isLoading={isLoading}
                  />
                )}

                {/* Empty State */}
                {feedLoaded && !isLoading && filteredPosts.length === 0 && !error && (
                  <EmptyFeedState onRefresh={() => refreshFeed()} />
                )}

                {/* Posts */}
                {filteredPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}

                {/* Load More */}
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

            {/* Right Sidebar - Desktop Quick Actions */}
            <div className="hidden lg:block lg:col-span-3 space-y-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Zap className="h-5 w-5 text-primary" />
                    Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button className="w-full justify-start gap-2" variant="ghost">
                    <Plus className="h-4 w-4" />
                    Start Research Project
                  </Button>
                  <Button className="w-full justify-start gap-2" variant="ghost">
                    <Users className="h-4 w-4" />
                    Join Research Group
                  </Button>
                  <Button className="w-full justify-start gap-2" variant="ghost">
                    <BookOpen className="h-4 w-4" />
                    Browse Publications
                  </Button>
                  <Button className="w-full justify-start gap-2" variant="ghost">
                    <Target className="h-4 w-4" />
                    Find Collaborators
                  </Button>
                  <Button className="w-full justify-start gap-2" variant="ghost">
                    <Calendar className="h-4 w-4" />
                    Upcoming Events
                  </Button>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm">
                      <div className="w-2 h-2 bg-green-500 rounded-full" />
                      <span className="text-muted-foreground">
                        <span className="font-medium text-foreground">Dr. Smith</span> liked your article
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <div className="w-2 h-2 bg-blue-500 rounded-full" />
                      <span className="text-muted-foreground">
                        <span className="font-medium text-foreground">3 new</span> collaboration requests
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <div className="w-2 h-2 bg-purple-500 rounded-full" />
                      <span className="text-muted-foreground">
                        Your research reached <span className="font-medium text-foreground">500+ researchers</span>
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <div className="w-2 h-2 bg-orange-500 rounded-full" />
                      <span className="text-muted-foreground">
                        <span className="font-medium text-foreground">Conference CFP</span> deadline in 3 days
                      </span>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="w-full mt-3">
                    View All Activity
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}
