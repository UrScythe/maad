// Script de migración: importa los productos de products.ts a la base de datos SQLite local
// Ejecutar con: node scripts/migrate-products.mjs

import Database from "better-sqlite3";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, "..", "local.db");
const db = new Database(dbPath);

// Crear tabla si no existe
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    price TEXT NOT NULL,
    original_price TEXT,
    discount TEXT,
    soon INTEGER DEFAULT 0,
    image TEXT NOT NULL,
    images TEXT DEFAULT '[]',
    specs TEXT DEFAULT '[]',
    sort_order INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  )
`);

// Productos actuales de products.ts (hardcoded para migración)
const products = [
  {
    id: "videobooth-360",
    name: "Videobooth 360",
    category: "Estructuras",
    soon: true,
    description: "Plataforma para experiencias de video 360°.",
    price: "$700",
    image: "/images/Gemini_Generated_Image_7o6vu07o6vu07o6v.jpg",
    images: ["/images/Gemini_Generated_Image_7o6vu07o6vu07o6v.jpg"],
    specs: [],
  },
  {
    id: "lampara-cortada-laser",
    name: "LÁMPARA CORTADA A LÁSER",
    category: "Decoración",
    description:
      "Es una lámpara decorativa de diseño contemporáneo fabricada en metal con cortes geométricos inspirados en formas triangulares.",
    price: "$50",
    soon: true,
    image: "/images/20260604_180819.jpg",
    images: [
      "/images/20260604_180819.jpg",
      "/images/20260603_224139.jpg",
      "/images/20260604_180718.jpg",
    ],
    specs: [
      "Dimensiones: 160cm x 45cm x 80cm",
      "Fabricación metálica de alta resistencia.",
      "Diseño exclusivo de cortes geométricos.",
      "Compatible con iluminación LED de bajo consumo.",
      "Acabado personalizable.",
      "PERSONALIZABLE.",
    ],
  },
  {
    id: "helix-pendant-light",
    name: "LÁMPARA COLGANTE SEMIINDUSTRIAL",
    category: "Decoración",
    description:
      "Luminaria lineal suspendida de diseño arquitectónico en aluminio anodizado negro mate con luces LED cálidas integradas de alto CRI.",
    price: "$60",
    soon: true,
    image: "/images/Gemini_Generated_Image_7o6vu07o6vu07o6v.jpg",
    images: ["/images/Gemini_Generated_Image_7o6vu07o6vu07o6v.jpg"],
    specs: ["Longitud: Personalizable", "Temperatura de color: 3000K (Blanco Cálido)"],
  },
  {
    id: "marcador-ecuavoley",
    name: "Marcador Electrónico de Ecuavóley",
    category: "Tableros deportivos",
    description:
      "Tablero electrónico de ecuavoley con control remoto, construido con materiales de alta resistencia.",
    price: "$680",
    soon: true,
    originalPrice: "$850",
    image: "/images/Gemini_Generated_Image_7o6vu07o6vu07o6v.jpg",
    images: ["/images/Gemini_Generated_Image_7o6vu07o6vu07o6v.jpg"],
    specs: ["Altura: ", "Ancho:"],
  },
  {
    id: "Soporte placa removible",
    name: "MAAD DesClic",
    category: "Accesorios",
    description:
      "El MAAD QuickPlate es un soporte para placa vehicular removible diseñado para ofrecer una instalación segura, práctica y de rápida extracción.",
    price: "$15",
    soon: true,
    image: "/images/Gemini_Generated_Image_7o6vu07o6vu07o6v.jpg",
    images: ["/images/Gemini_Generated_Image_7o6vu07o6vu07o6v.jpg"],
    specs: [
      "Dimensiones: 120cm x 80cm",
      "Material: Acero laminado en caliente de 3mm",
      "Acabado: Acero natural con barniz transparente antioxidación",
    ],
  },
  {
    id: "rutas593-ruta-CALLES",
    name: "MAPA 3D RUTA CALLES",
    category: "Rutas 593",
    soon: true,
    description:
      "Inmortaliza tus kilómetros en la ciudad. Este diseño paramétrico captura la compleja red de calles, intersecciones y cuerpos de agua.",
    price: "Consultar",
    image: "/images/20260822_094044.jpg",
    images: [
      "/images/20260822_094044.jpg",
      "/images/20260822_082636(1).jpg",
      "/images/20260825_131145.jpg",
      "/images/IMG-20260829-WA0011.jpg",
      "/images/IMG-20260829-WA0020-EDIT.jpg",
    ],
    specs: [
      "Tamaño estándar: 10cm x 10cm x 3mm",
      "Material: PLA",
      "Acabado: PERSONALIZABLE",
      "Entrega en 2-5 días hábiles",
    ],
  },
  {
    id: "rutas593-MONTAÑA",
    name: "MAPA 3D RUTA MONTAÑA",
    category: "Rutas 593",
    soon: true,
    description:
      "Mapa en relieve 3D de volcanes, cordilleras y cimas de Ecuador. Detalle topográfico de alta resolución.",
    price: "Consultar",
    image: "/images/Gemini_Generated_Image_7o6vu07o6vu07o6v.jpg",
    images: ["/images/Gemini_Generated_Image_7o6vu07o6vu07o6v.jpg"],
    specs: [
      "Tamaño estándar: 10cm x 10cm",
      "Material: PLA",
      "Acabado: PERSONALIZABLE",
    ],
  },
  {
    id: "rutas593-Ruta-Gigante",
    name: "MAPA 3D RUTA GIGANTE",
    category: "Rutas 593",
    soon: true,
    description:
      "Revive cada ascenso y descenso de tus rutas de mountain bike o trail. Este modelo tridimensional extrae los datos de elevación.",
    price: "Consultar",
    image: "/images/Gemini_Generated_Image_7o6vu07o6vu07o6v.jpg",
    images: ["/images/Gemini_Generated_Image_7o6vu07o6vu07o6v.jpg"],
    specs: ["Tamaño estándar: PERSONALIZABLE", "Material: PLA", "Personalizable"],
  },
];

const insert = db.prepare(`
  INSERT OR IGNORE INTO products 
  (id, name, category, description, price, original_price, discount, soon, image, images, specs, sort_order)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

let count = 0;
for (let i = 0; i < products.length; i++) {
  const p = products[i];
  insert.run(
    p.id,
    p.name,
    p.category,
    p.description,
    p.price,
    p.originalPrice ?? null,
    p.discount ?? null,
    p.soon ? 1 : 0,
    p.image,
    JSON.stringify(p.images ?? []),
    JSON.stringify(p.specs ?? []),
    i
  );
  count++;
}

console.log(`✅ Migración completa: ${count} productos importados a ${dbPath}`);
db.close();
