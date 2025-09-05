// components/layout/sidebar.tsx

"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import {
    IconChartBar,
    IconDashboard,
    IconListDetails,
} from "@tabler/icons-react"
import { NavMain } from "./navMain"
import {
    Sidebar,
    SidebarContent,
    SidebarHeader,
} from "@/components/ui/sidebar"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const pathname = usePathname();

    const navMain = [
        {
            title: "Explore",
            url: "/explore",
            icon: IconDashboard,
        },
        {
            title: "My Space",
            url: "/my-space",
            icon: IconListDetails,
        },
        {
            title: "Inbox",
            url: "/inbox",
            icon: IconChartBar,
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