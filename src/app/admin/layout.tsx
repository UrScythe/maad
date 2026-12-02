import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "MAAD Admin — Panel de Control",
  description: "Panel de administración de productos MAAD",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#080808] text-white">
      {children}
    </div>
  );
}
