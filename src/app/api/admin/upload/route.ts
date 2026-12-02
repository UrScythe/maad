import { NextRequest } from "next/server";
import { put } from "@vercel/blob";
import { isAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

const MAX_SIZE = 4 * 1024 * 1024; // 4 MB (Vercel limita el cuerpo a ~4.5 MB)

// Detecta el tipo de imagen por sus "magic bytes"
function detectImageType(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "png";
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return "gif";
  if (
    b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
    b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50
  ) return "webp";
  return null;
}

// POST /api/admin/upload — Sube una imagen
export async function POST(request: NextRequest) {
  if (!(await isAuthenticated())) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File) || file.size === 0) {
    return Response.json({ error: "No se envió ningún archivo" }, { status: 400 });
  }

  if (file.size > MAX_SIZE) {
    return Response.json({ error: "La imagen supera los 4 MB" }, { status: 413 });
  }

  // Solo imágenes reales: se comprueba el contenido del archivo, no su nombre
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const ext = detectImageType(header);
  if (!ext) {
    return Response.json(
      { error: "Formato no permitido. Usa JPG, PNG, WEBP o GIF." },
      { status: 415 }
    );
  }

  // Nombre seguro para el archivo (extensión según el contenido real)
  const filename = `products/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  // Si hay BLOB_READ_WRITE_TOKEN, usa Vercel Blob; si no, simula una URL local
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(filename, file, { access: "public" });
    return Response.json({ url: blob.url });
  }

  // En desarrollo local, guarda en /public/images/products/
  const { writeFile, mkdir } = await import("fs/promises");
  const { join } = await import("path");
  const dir = join(process.cwd(), "public", "images", "products");
  await mkdir(dir, { recursive: true });
  const localFilename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(join(dir, localFilename), buffer);
  return Response.json({ url: `/images/products/${localFilename}` });
}
