import type { Metadata } from "next";
import { AdminSidebar } from "./AdminSidebar";
import { AdminGuard } from "./AdminGuard";

export const metadata: Metadata = {
  title: "Admin — Marginalia",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <div className="flex gap-8">
        <AdminSidebar />
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </AdminGuard>
  );
}
