// app/layout.tsx

import { AppSidebar } from "@/components/layout/sidebar";
import { SiteHeader } from "@/components/layout/siteHeader";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Flynkle",
    template: "Flynkle",
  },
  icons: {
    icon: "/favicon.svg",
  },
};

const userData = {
  name: "Vasu Kommi",
  email: "vasu@flynkle.com",
  avatar: "/avatars/shadcn.jpg",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <SidebarProvider
          className="h-screen" // Make the provider full height
          style={
            {
              "--sidebar-width": "calc(var(--spacing) * 72)",
              "--header-height": "calc(var(--spacing) * 12)",
            } as React.CSSProperties
          }
        >
          <AppSidebar variant="inset" />
          <SidebarInset>
            <SiteHeader user={userData} />
            {/* Add overflow-y-auto to make this the scrolling container */}
            <main className="flex flex-1 flex-col overflow-y-auto">
              <div className="@container/main flex flex-1 flex-col gap-2">
                <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                  {children}
                </div>
              </div>
            </main>
          </SidebarInset>
        </SidebarProvider>
      </body>
    </html>
  );
}
