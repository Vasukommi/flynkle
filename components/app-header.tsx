"use client"

import { Fragment, useEffect, useMemo } from "react"
import { Bell } from "lucide-react"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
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
import { useAuthStore } from "@/store/auth-store"
import { NavUser } from "@/components/nav-user"

export function AppHeader() {
  const user = useAuthStore((s) => s.user)
  const fetchMe = useAuthStore((s) => s.fetchMe)
  const pathname = usePathname()

  useEffect(() => {
    // Hydrate user once header mounts if we do not have a session yet
    if (user) return
    fetchMe().catch(() => {})
  }, [user, fetchMe])

  const breadcrumbItems = useMemo(() => {
    const segments = pathname.split("/").filter(Boolean)
    if (segments.length === 0) {
      return [{ label: "Feed", href: "/feed" }]
    }
    const titleMap: Record<string, string> = {
      feed: "Feed",
      profile: "Profile",
      compose: "Compose",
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
    }
  }, [user])

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-2 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
      <div className="flex items-center gap-2 px-4 w-full">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem className="hidden md:block">
              <BreadcrumbLink href={breadcrumbItems[0]?.href ?? "/feed"}>Dashboard</BreadcrumbLink>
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

        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" size="icon" aria-label="Notifications">
            <Bell className="h-5 w-5" />
          </Button>
          <NavUser user={navUser} side="bottom" />
        </div>
      </div>
    </header>
  )
}
