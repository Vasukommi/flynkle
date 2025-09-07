"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import {
    IconBriefcase,
    IconDashboard,
    IconFolder,
    IconMail,
    IconUsers,
} from "@tabler/icons-react"
import { NavMain } from "./navMain"
import {
    Sidebar,
    SidebarContent,
    SidebarHeader,
} from "@/components/ui/sidebar"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const pathname = usePathname();

    // The new, updated navigation structure
    const navMain = [
        {
            title: "Explore",
            url: "/explore",
            icon: IconDashboard,
        },
        {
            title: "Network",
            url: "/network",
            icon: IconUsers,
        },
        {
            title: "My Space",
            url: "/my-space",
            icon: IconFolder,
        },
        {
            title: "Inbox",
            url: "/inbox",
            icon: IconMail,
        },
        {
            title: "Jobs",
            url: "/jobs",
            icon: IconBriefcase,
        },
    ].map((item) => ({
        ...item,
        isActive: pathname === item.url,
    }));

    return (
        <Sidebar collapsible="offcanvas" className="z-20" {...props}>
            <SidebarHeader>
               Flynkle
            </SidebarHeader>
            <SidebarContent>
                <NavMain items={navMain} />
            </SidebarContent>
        </Sidebar>
    )
}