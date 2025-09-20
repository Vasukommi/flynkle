"use client"

import { memo, useMemo } from "react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { AuthUser } from "@/lib/api/auth"
import { cn } from "@/lib/utils"

function computeInitials(user: AuthUser | null): string {
  if (!user) return "U"
  const first = (user.first_name ?? "").trim()
  const last = (user.last_name ?? "").trim()
  if (first || last) {
    const initials = `${first[0] ?? ""}${last[0] ?? ""}`.trim()
    return initials ? initials.toUpperCase() : "U"
  }
  const emailInitial = user.email?.[0]
  return emailInitial ? emailInitial.toUpperCase() : "U"
}

interface ComposerAvatarProps {
  user: AuthUser | null
  className?: string
  fallbackClassName?: string
}

export const ComposerAvatar = memo(function ComposerAvatar({
  user,
  className,
  fallbackClassName,
}: ComposerAvatarProps) {
  const initials = useMemo(() => computeInitials(user), [user])

  return (
    <Avatar className={className}>
      <AvatarImage src={user?.profile_image_url || undefined} alt="You" />
      <AvatarFallback className={cn("uppercase", fallbackClassName)}>{initials}</AvatarFallback>
    </Avatar>
  )
})
