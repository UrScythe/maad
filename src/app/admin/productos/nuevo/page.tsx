import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import ProductForm from "../../components/ProductForm";
import { PageHeader } from "../../components/ui";
export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const authed = await isAuthenticated();
  if (!authed) redirect("/admin/login");

  return (
    <>
      <PageHeader
        index="02"
        section="Catálogo / Nuevo"
        title="Nuevo producto"
        description="Completa la ficha y publícalo en la tienda."
      />
      <ProductForm mode="create" />
    </>
  );
}
