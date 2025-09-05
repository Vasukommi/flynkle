// components/layout/siteHeader.tsx

import { UserNav } from "./navUser"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"

type UserData = {
    name: string
    email: string
    avatar: string
}

export function SiteHeader({ user }: { user: UserData }) {
    return (
        <header 
            className="sticky top-0 z-10 flex h-(--header-height) shrink-0 items-center gap-2 border-b bg-background/95 backdrop-blur-sm"
        >
            <div className="flex w-full items-center justify-between px-4 lg:px-6">
                <div className="flex items-center gap-1 lg:gap-2">
                    {/* Add relative and z-20 to the trigger */}
                    <SidebarTrigger className="-ml-1 relative z-20" />
                    <Separator
                        orientation="vertical"
                        className="mx-2 data-[orientation=vertical]:h-4"
                    />
                </div>
                
                <UserNav user={user} />
            </div>
        </header>
    )
}