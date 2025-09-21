"use client"

import { Fragment, useEffect, useMemo } from "react"
import { Bell, Search, Plus, Users } from "lucide-react"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { useAuthStore } from "@/store/auth-store"
import { NavUser } from "@/components/nav-user"

export function AppHeader() {
  const user = useAuthStore((s) => s.user)
  const fetchMe = useAuthStore((s) => s.fetchMe)
  const pathname = usePathname()

  useEffect(() => {
    if (user) return
    fetchMe().catch(() => undefined)
  }, [user, fetchMe])

  const breadcrumbItems = useMemo(() => {
    const segments = pathname.split("/").filter(Boolean)
    if (segments.length === 0) {
      return [{ label: "Feed", href: "/feed" }]
    }

    const titleMap: Record<string, string> = {
      feed: "Feed",
      search: "Search",
      communities: "Communities",
      messages: "Messages",
      content: "My Content",
      collaborate: "Collaborate",
      funding: "Funding",
      saved: "Saved",
      profile: "Profile",
      compose: "Compose",
      settings: "Settings"
    }

    const items: { label: string; href: string }[] = []
    let acc = ""
    for (const segment of segments) {
      acc = `${acc}/${segment}`
      const label = titleMap[segment] ?? segment.replace(/[-_]/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase())
      items.push({ label, href: acc })
    }
    return items
  }, [pathname])

  const navUser = useMemo(() => {
    const parts = [user?.first_name, user?.last_name].filter(Boolean) as string[]
    const name = parts.join(" ").trim()
    return {
      name: name || (user?.email ?? ""),
      email: user?.email ?? "",
      avatar: user?.profile_image_url ?? "",
      institution: user?.institution ?? "",
      position: user?.position ?? "",
      verification_status: user?.verification_status ?? "unverified"
    }
  }, [user])

  const notificationCount = 3

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-2 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
      <div className="flex items-center gap-2 px-4 w-full">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />

        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem className="hidden md:block">
              <BreadcrumbLink href="/feed">Flynkle</BreadcrumbLink>
            </BreadcrumbItem>
            {breadcrumbItems.map((item, index) => (
              <Fragment key={item.href}>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  {index === breadcrumbItems.length - 1 ? (
                    <BreadcrumbPage>{item.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink href={item.href}>{item.label}</BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>

        <div className="hidden lg:flex flex-1 max-w-md mx-8">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search research, people, topics..."
              className="pl-9 pr-4 h-9 bg-muted/50 border-0 focus-visible:bg-background focus-visible:ring-1"
            />
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden md:flex items-center gap-1">
            <Button variant="ghost" size="sm" className="gap-1.5">
              <Plus className="h-4 w-4" />
              <span className="hidden lg:inline">Create</span>
            </Button>

            <Button variant="ghost" size="icon" className="relative" aria-label="Collaboration requests">
              <Users className="h-4 w-4" />
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-5 w-5 text-xs p-0 flex items-center justify-center"
              >
                2
              </Badge>
            </Button>
          </div>

          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Search">
            <Search className="h-4 w-4" />
          </Button>

          <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
            <Bell className="h-4 w-4" />
            {notificationCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-5 w-5 text-xs p-0 flex items-center justify-center"
              >
                {notificationCount > 9 ? "9+" : notificationCount}
              </Badge>
            )}
          </Button>

          <NavUser user={navUser} side="bottom" />
        </div>
      </div>
    </header>
  )
}
