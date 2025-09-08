import { LogoutButton } from "@/components/logout-button"

export default function FeedPage() {
    return (
        <div className="bg-muted flex min-h-svh flex-col items-center justify-center p-6 md:p-10">
            <div className="w-full max-w-sm md:max-w-3xl flex items-center justify-between">
                <div>Feed</div>
                <LogoutButton />
            </div>
        </div>
    )
}
