"use client"

import { useMemo } from "react"
import { Home, User } from "lucide-react"
import { usePathname } from "next/navigation"

import { NavMain } from "@/components/nav-main"
import {
  Sidebar,
  SidebarContent,
  SidebarRail,
} from "@/components/ui/sidebar"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()
  const navItems = useMemo(
    () => [
      {
        title: "Feed",
        url: "/feed",
        icon: Home,
        isActive: pathname.startsWith("/feed"),
      },
      {
        title: "Profile",
        url: "/profile",
        icon: User,
        isActive: pathname.startsWith("/profile"),
      },
    ],
    [pathname]
  )

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarContent>
        <NavMain items={navItems} />
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
