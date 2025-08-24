import React from 'react';

// This layout component will wrap all pages within the client/(auth) route group.
// It provides a consistent, centered layout for forms like login and register.
export default function ClientAuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <main className="flex min-h-screen w-full items-center justify-center bg-gray-100 dark:bg-gray-950 p-4">
            {children}
        </main>
    );
}
