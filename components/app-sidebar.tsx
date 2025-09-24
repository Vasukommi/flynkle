"use client"

import { useMemo } from "react"
import {
  Telescope,
  BookOpen,
  Lightbulb,
  Users,
  MessageCircle,
  Bookmark,
  TrendingUp,
  Target,
  DollarSign,
  Calendar,
  Building,
  GraduationCap,
  UserCheck,
  BarChart3,
  Rocket,
  Handshake,
  Microscope,
  Cpu,
  Leaf,
  Atom,
  Search
} from "lucide-react"
import { usePathname } from "next/navigation"

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()

  const discoveryItems = useMemo(
    () => [
      {
        title: "Discovery Feed",
        url: "/feed",
        icon: Telescope,
        isActive: pathname.startsWith("/feed"),
        badge: "",
        subItems: [
          { title: "Home", url: "/feed", icon: Telescope },
          { title: "Trending", url: "/feed/trending", icon: TrendingUp },
          { title: "Research", url: "/feed/research", icon: Target },
          { title: "Articles", url: "/feed/articles", icon: BookOpen },
          { title: "Following", url: "/feed/following", icon: Users },
        ]
      }
    ],
    [pathname]
  )

  const researchItems = useMemo(
    () => [
      {
        title: "My Research",
        url: "/research",
        icon: BookOpen,
        isActive: pathname.startsWith("/research"),
        badge: "",
        subItems: [
          { title: "My Publications", url: "/research/publications", icon: BookOpen },
          { title: "Projects", url: "/research/projects", icon: Rocket },
          { title: "Collaborations", url: "/research/collaborations", icon: Handshake },
          { title: "Impact Analytics", url: "/research/analytics", icon: BarChart3 },
        ]
      }
    ],
    [pathname]
  )

  const opportunityItems = useMemo(
    () => [
      {
        title: "Opportunities",
        url: "/opportunities",
        icon: Lightbulb,
        isActive: pathname.startsWith("/opportunities"),
        badge: "12",
        subItems: [
          { title: "Grants & Funding", url: "/opportunities/grants", icon: DollarSign },
          { title: "Conferences", url: "/opportunities/conferences", icon: Calendar },
          { title: "Industry Projects", url: "/opportunities/industry", icon: Building },
          { title: "Academic Jobs", url: "/opportunities/jobs", icon: GraduationCap },
        ]
      }
    ],
    [pathname]
  )

  const domainItems = useMemo(
    () => [
      {
        title: "Research Domains",
        url: "/domains",
        icon: Microscope,
        isActive: pathname.startsWith("/domains"),
        badge: "",
        subItems: [
          { title: "AI & Machine Learning", url: "/domains/ai", icon: Cpu },
          { title: "Biotechnology", url: "/domains/biotech", icon: Microscope },
          { title: "Climate Science", url: "/domains/climate", icon: Leaf },
          { title: "Physics", url: "/domains/physics", icon: Atom },
        ]
      }
    ],
    [pathname]
  )

  const networkItems = useMemo(
    () => [
      {
        title: "Network",
        url: "/network",
        icon: Users,
        isActive: pathname.startsWith("/network"),
        badge: "3",
        subItems: [
          { title: "My Collaborators", url: "/network/collaborators", icon: Handshake },
          { title: "Mentors & Mentees", url: "/network/mentorship", icon: UserCheck },
          { title: "Institution", url: "/network/institution", icon: Building },
          { title: "Find Experts", url: "/network/find", icon: Search },
        ]
      },
      {
        title: "Messages",
        url: "/messages",
        icon: MessageCircle,
        isActive: pathname.startsWith("/messages"),
        badge: "5",
      }
    ],
    [pathname]
  )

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

  const NavSection = ({ items, title }: { items: any[], title?: string }) => (
    <div className="space-y-1">
      {title && (
        <div className="group-data-[collapsible=icon]:hidden px-2 py-1.5">
          <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {title}
          </h3>
        </div>
      )}
      <SidebarMenu>
        {items.map((item) => (
          <SidebarMenuItem key={item.title}>
            {item.subItems ? (
              <Collapsible defaultOpen className="group/collapsible">
                <SidebarMenuButton
                  asChild
                  isActive={item.isActive}
                  tooltip={item.title}
                  className="h-10 justify-start gap-3"
                >
                  <CollapsibleTrigger className="flex items-center gap-3 w-full">
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span className="group-data-[collapsible=icon]:sr-only font-medium">
                      {item.title}
                    </span>
                    {item.badge && (
                      <Badge
                        variant={item.badge === "New" ? "default" : "secondary"}
                        className="group-data-[collapsible=icon]:hidden ml-auto h-5 min-w-5 text-xs font-medium px-1.5"
                      >
                        {item.badge}
                      </Badge>
                    )}
                  </CollapsibleTrigger>
                </SidebarMenuButton>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.subItems.map((subItem: any) => (
                      <SidebarMenuSubItem key={subItem.title}>
                        <SidebarMenuSubButton asChild>
                          <a href={subItem.url} className="flex items-center gap-2">
                            <subItem.icon className="h-3 w-3" />
                            <span>{subItem.title}</span>
                          </a>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </Collapsible>
            ) : (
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
            )}
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </div>
  )

  return (
    <Sidebar collapsible="icon" {...props} className="border-r-2">
      <SidebarHeader className="border-b bg-sidebar/50">
        <div className="flex items-center gap-2 px-4 py-3">
          <img
            src="/flynkle-logo.png"
            alt="Flynkle"
            className="h-8 w-8 flex-shrink-0"
          />
          <div className="group-data-[collapsible=icon]:hidden">
            <h2 className="text-lg font-semibold">Flynkle</h2>
            <p className="text-xs text-muted-foreground">Connect. Research. Collaborate.</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-0 p-2 space-y-4">
        <NavSection items={discoveryItems} />
        <Separator />
        <NavSection items={researchItems} />
        <Separator />
        <NavSection items={opportunityItems} />
        <Separator />
        <NavSection items={domainItems} />
        <Separator />
        <NavSection items={networkItems} />
        <Separator />
        <NavSection items={secondaryItems} title="Library" />
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
