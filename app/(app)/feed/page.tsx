import { LogoutButton } from "@/components/logout-button"

export default function FeedPage() {
    return (
        <div className="bg-muted flex h-full flex-1 flex-col items-center justify-center p-6 md:p-10">
            <div className="flex w-full max-w-sm items-center justify-between md:max-w-3xl">
                <div>Feed</div>
                <LogoutButton />
            </div>
        </div>
    )
}
