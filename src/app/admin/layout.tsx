import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import AdminShell from "./components/AdminShell";
import "./admin.css";

const mono = JetBrains_Mono({
  variable: "--font-admin-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "MAAD Admin — Panel de Control",
  description: "Panel de administración de productos MAAD",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${mono.variable} admin-root min-h-screen bg-[#080808] text-white`}>
      <AdminShell>{children}</AdminShell>
    </div>
  );
}
