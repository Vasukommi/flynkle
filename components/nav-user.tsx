"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  BadgeCheck,
  Bell,
  ChevronsUpDown,
  CreditCard,
  LogOut,
  Sparkles,
  Settings,
  User,
  BarChart3,
  HelpCircle
} from "lucide-react"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { useAuthStore } from "@/store/auth-store"

export function NavUser({
  user,
  side,
}: {
  user: {
    name: string
    email: string
    avatar: string
    institution?: string
    position?: string
    verification_status?: string
  }
  side?: "right" | "bottom"
}) {
  const { isMobile } = useSidebar()
  const router = useRouter()
  const { logout } = useAuthStore()
  const [loading, setLoading] = useState(false)

  async function handleLogout() {
    try {
      setLoading(true)
      await logout()
      router.replace("/login")
    } finally {
      setLoading(false)
    }
  }

  // Determine verification badge
  const getVerificationBadge = () => {
    if (user.verification_status === "orcid_verified") return { text: "ORCID", variant: "default" as const }
    if (user.verification_status === "institution_verified") return { text: "Verified", variant: "secondary" as const }
    return null
  }

  const verificationBadge = getVerificationBadge()

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="h-8 w-8 rounded-lg">
                <AvatarImage src={user.avatar || undefined} alt={user.name} />
                <AvatarFallback className="rounded-lg">
                  {(() => {
                    const parts = (user.name || "").trim().split(/\s+/)
                    if (parts.length >= 2) return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase()
                    if (parts.length === 1 && parts[0]) return parts[0][0]!.toUpperCase()
                    return (user.email?.[0] || "U").toUpperCase()
                  })()}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <div className="flex items-center gap-2">
                  <span className="truncate font-medium">{user.name}</span>
                  {verificationBadge && (
                    <Badge variant={verificationBadge.variant} className="text-xs px-1.5 py-0.5">
                      {verificationBadge.text}
                    </Badge>
                  )}
                </div>
                <span className="truncate text-xs text-muted-foreground">
                  {user.position && user.institution ? `${user.position} @ ${user.institution}` : user.email}
                </span>
              </div>
              <ChevronsUpDown className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
            side={side ?? (isMobile ? "bottom" : "right")}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage src={user.avatar || undefined} alt={user.name} />
                  <AvatarFallback className="rounded-lg">
                    {(() => {
                      const parts = (user.name || "").trim().split(/\s+/)
                      if (parts.length >= 2) return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase()
                      if (parts.length === 1 && parts[0]) return parts[0][0]!.toUpperCase()
                      return (user.email?.[0] || "U").toUpperCase()
                    })()}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-medium">{user.name}</span>
                    {verificationBadge && (
                      <Badge variant={verificationBadge.variant} className="text-xs px-1.5 py-0.5">
                        {verificationBadge.text}
                      </Badge>
                    )}
                  </div>
                  <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />

            {/* Premium Upgrade */}
            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={() => router.push("/upgrade")}>
                <Sparkles className="text-amber-500" />
                Upgrade to Pro
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />

            {/* Account Management */}
            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={() => router.push("/profile")}>
                <User />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => router.push("/analytics")}>
                <BarChart3 />
                Analytics
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => router.push("/settings")}>
                <Settings />
                Settings
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />

            {/* Billing & Notifications */}
            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={() => router.push("/billing")}>
                <CreditCard />
                Billing
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => router.push("/notifications")}>
                <Bell />
                Notifications
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />

            {/* Help & Support */}
            <DropdownMenuItem onSelect={() => router.push("/help")}>
              <HelpCircle />
              Help & Support
            </DropdownMenuItem>
            <DropdownMenuSeparator />

            {/* Logout */}
            <DropdownMenuItem onSelect={handleLogout} disabled={loading}>
              <LogOut />
              {loading ? "Logging out..." : "Log out"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
