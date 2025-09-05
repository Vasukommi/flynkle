"use client"

import Link from "next/link"
import type { Icon } from "@tabler/icons-react"
import { cn } from "@/lib/utils"
import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"

export function NavMain({
    items,
}: {
    items: {
        title: string
        url: string
        icon?: Icon
        isActive: boolean
    }[]
}) {
    return (
        <SidebarGroup>
            <SidebarGroupContent className="flex flex-col gap-2">
                <SidebarMenu>
                    {items.map((item) => (
                        <SidebarMenuItem key={item.title} className="p-0">
                            <Link href={item.url} className="block w-full">
                                <SidebarMenuButton
                                    tooltip={item.title}
                                    className={cn(
                                        "w-full justify-start hover:bg-accent",
                                        item.isActive
                                            ? "bg-primary text-primary-foreground"
                                            : "bg-transparent"
                                    )}
                                >
                                    {item.icon && <item.icon />}
                                    <span>{item.title}</span>
                                </SidebarMenuButton>
                            </Link>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    )
}