import { ReactNode } from "react";
import { AppSidebar } from "./AppSidebar";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <AppSidebar />
      <main className="transition-all duration-300 ml-16 lg:ml-64">
        <div className="min-h-screen">
          {children}
        </div>
      </main>
    </div>
  );
}
