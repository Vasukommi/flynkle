"use client"

import { useMemo } from "react"
import {
  Home,
  Users,
  MessageCircle,
  FileText,
  Handshake,
  DollarSign,
  Search,
  Bookmark
} from "lucide-react"
import { usePathname } from "next/navigation"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()

  const navItems = useMemo(
    () => [
      {
        title: "Feed",
        url: "/feed",
        icon: Home,
        isActive: pathname.startsWith("/feed"),
        badge: "2", // New posts indicator
      },
      {
        title: "Search",
        url: "/search",
        icon: Search,
        isActive: pathname.startsWith("/search"),
        badge: "",
      },
      {
        title: "Communities",
        url: "/communities",
        icon: Users,
        isActive: pathname.startsWith("/communities"),
        badge: "", // No badge for this item
      },
      {
        title: "Messages",
        url: "/messages",
        icon: MessageCircle,
        isActive: pathname.startsWith("/messages"),
        badge: "5", // Unread messages count
      },
      {
        title: "My Content",
        url: "/content",
        icon: FileText,
        isActive: pathname.startsWith("/content"),
        badge: "",
      },
      {
        title: "Collaborate",
        url: "/collaborate",
        icon: Handshake,
        isActive: pathname.startsWith("/collaborate"),
        badge: "3", // Active collaboration requests
      },
      {
        title: "Funding",
        url: "/funding",
        icon: DollarSign,
        isActive: pathname.startsWith("/funding"),
        badge: "New", // New funding opportunities
      },
    ],
    [pathname]
  )

  // Secondary navigation items (optional extras)
  const secondaryItems = useMemo(
    () => [
      {
        title: "Saved",
        url: "/saved",
        icon: Bookmark,
        isActive: pathname.startsWith("/saved"),
      },
    ],
    [pathname]
  )

  return (
    <Sidebar collapsible="icon" {...props} className="border-r-2">
      {/* Header with Search */}
      <SidebarHeader className="border-b bg-sidebar/50">
        <div className="flex flex-col gap-2 p-2">
          {/* Logo/Brand */}
          <div className="flex items-center gap-2 px-2 py-1">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
              F
            </div>
            <div className="group-data-[collapsible=icon]:hidden">
              <h2 className="text-lg font-semibold">Flynkle</h2>
              <p className="text-xs text-muted-foreground">Connect. Research. Collaborate.</p>
            </div>
          </div>

          {/* Search Bar - Hidden when collapsed */}
          <div className="group-data-[collapsible=icon]:hidden">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search research, people..."
                className="pl-8 h-9 bg-background/50 border-border/50 focus:bg-background"
              />
            </div>
          </div>

          {/* Quick Actions - Visible when collapsed */}
          <div className="group-data-[collapsible=icon]:flex hidden justify-center">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-0">
        {/* Main Navigation */}
        <div className="p-2">
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  isActive={item.isActive}
                  tooltip={item.title}
                  className="h-10 justify-start gap-3"
                >
                  <a href={item.url} className="flex items-center gap-3">
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span className="group-data-[collapsible=icon]:sr-only font-medium">
                      {item.title}
                    </span>
                    {/* Badge for notifications */}
                    {item.badge && (
                      <Badge
                        variant={item.badge === "New" ? "default" : "secondary"}
                        className="group-data-[collapsible=icon]:hidden ml-auto h-5 min-w-5 text-xs font-medium px-1.5"
                      >
                        {item.badge}
                      </Badge>
                    )}
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </div>

        <Separator className="mx-2" />

        {/* Secondary Navigation */}
        <div className="p-2">
          <div className="group-data-[collapsible=icon]:hidden px-2 py-1.5">
            <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Library
            </h3>
          </div>
          <SidebarMenu>
            {secondaryItems.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  isActive={item.isActive}
                  tooltip={item.title}
                  className="h-9 justify-start gap-3"
                >
                  <a href={item.url} className="flex items-center gap-3">
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span className="group-data-[collapsible=icon]:sr-only">
                      {item.title}
                    </span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </div>

        {/* Quick Stats - Hidden when collapsed */}
        <div className="group-data-[collapsible=icon]:hidden mt-auto p-2">
          <div className="rounded-lg bg-muted/50 p-3 space-y-2">
            <h4 className="text-sm font-medium">Quick Stats</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="text-center p-2 rounded bg-background/50">
                <div className="font-semibold text-primary">12</div>
                <div className="text-muted-foreground">Papers</div>
              </div>
              <div className="text-center p-2 rounded bg-background/50">
                <div className="font-semibold text-green-600">8</div>
                <div className="text-muted-foreground">Collabs</div>
              </div>
            </div>
          </div>
        </div>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
