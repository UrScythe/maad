import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { getInventory, getMovements } from "@/lib/db";
import InventoryBoard from "../components/InventoryBoard";

export const dynamic = "force-dynamic";

export default async function InventoryPage() {
  if (!(await isAuthenticated())) redirect("/admin/login");

  const [items, movements] = await Promise.all([getInventory(), getMovements(undefined, 15)]);

  return <InventoryBoard initialItems={items} initialMovements={movements} />;
}
