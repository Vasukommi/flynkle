import { ReactNode } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { AppHeader } from "@/components/app-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AppHeader />
        <div className="flex min-h-[calc(100svh-4rem)] flex-1 flex-col gap-4 rounded-lg p-2 pt-0">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
