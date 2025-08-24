import React from 'react';

// This is a placeholder for your main client-facing application layout.
// In a real app, this would contain your primary navigation, header, sidebar, etc.
export default function ClientLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen w-full flex-col bg-muted/40">
            {/* We can add a Header or Sidebar component here later */}
            <header className="sticky top-0 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
                <h1 className="text-lg font-semibold">AI Evaluation Platform</h1>
            </header>
            <main className="flex-1 p-4 sm:px-6 sm:py-0 md:gap-8">
                {children}
            </main>
        </div>
    );
}
