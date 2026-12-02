"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { products as staticProducts, Product } from "@/data/products";
import { X, ArrowRight, ArrowUpRight, MessageSquare, ChevronLeft, ChevronRight } from "lucide-react";

function getDiscountLabel(product: Product): string | null {
  if (product.discount) return product.discount;
  if (!product.originalPrice) return null;
  
  const clean = (val: string) => {
    const cleaned = val.replace(/[^0-9]/g, "");
    return parseFloat(cleaned);
  };
  
  const origVal = clean(product.originalPrice);
  const currVal = clean(product.price);
  
  if (!origVal || !currVal || origVal <= currVal) return "Oferta";
  
  const pct = Math.round(((origVal - currVal) / origVal) * 100);
  return pct > 0 && pct < 100 ? `-${pct}%` : "Oferta";
}

interface ProductCardProps {
  product: Product;
  index: number;
  onClick: () => void;
}

function ProductCard({ product, index, onClick }: ProductCardProps) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [orientation, setOrientation] = useState<"vertical" | "horizontal" | "square">("square");

  useEffect(() => {
    if (typeof window !== "undefined" && product?.image) {
      const img = new Image();
      img.src = product.image;
      img.onload = () => {
        const ratio = img.naturalWidth / img.naturalHeight;
        if (ratio < 0.88) setOrientation("vertical");
        else if (ratio > 1.15) setOrientation("horizontal");
        else setOrientation("square");
      };
    }
  }, [product?.image]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalWidth && naturalHeight) {
      const ratio = naturalWidth / naturalHeight;
      if (ratio < 0.88) setOrientation("vertical");
      else if (ratio > 1.15) setOrientation("horizontal");
      else setOrientation("square");
    }
  };

  const discountLabel = getDiscountLabel(product);
  const specCode = String(index + 1).padStart(2, "0");

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -8 }}
      whileTap={{ scale: 0.985 }}
      transition={{
        duration: 0.45,
        delay: (index % 3) * 0.05,
        ease: [0.16, 1, 0.3, 1],
      }}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      className="group relative bg-[#090909] border border-neutral-900 rounded-3xl overflow-hidden cursor-pointer hover:border-neutral-700/80 hover:shadow-[0_20px_50px_rgba(0,0,0,0.8)] transition-colors duration-300 flex flex-col"
    >
      {/* Dynamic Cursor Spotlight Effect (Estilo Insideebb / High-End) */}
      <div
        className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
        style={{
          background: `radial-gradient(350px circle at ${mousePos.x}px ${mousePos.y}px, rgba(255, 128, 0, 0.12), transparent 70%)`,
        }}
      />
      {/* Subtle Border Glow Highlight */}
      <div
        className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
        style={{
          border: "1px solid rgba(255, 128, 0, 0.3)",
        }}
      />

      {/* Image Area - Adaptable Automático */}
      <div
        className={`relative w-full bg-[#0c0c0c] flex items-center justify-center p-6 overflow-hidden rounded-t-3xl border-b border-neutral-900/80 transition-all duration-500 ease-out ${
          orientation === "vertical"
            ? "aspect-[3/4]"
            : orientation === "horizontal"
            ? "aspect-[16/10]"
            : "aspect-square"
        }`}
      >
        {/* Ambient blurred backdrop of image so vertical photos look natural */}
        <img
          src={product.image}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-25 scale-125 pointer-events-none group-hover:opacity-40 transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-radial-at-c from-transparent via-black/20 to-black/70 pointer-events-none" />

        {/* Top Badges: Tech Code & Status */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-20 pointer-events-none">
          {product.soon ? (
            <span className="inline-flex items-center bg-white text-black text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-neutral-900 mr-1.5 animate-pulse" />
              Próximamente
            </span>
          ) : discountLabel ? (
            <span className="inline-flex items-center bg-[#FF8000] text-black text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-[0_0_12px_rgba(255,128,0,0.4)]">
              <span className="w-1.5 h-1.5 rounded-full bg-black mr-1.5" />
              {discountLabel}
            </span>
          ) : (
            <span className="text-[10px] font-mono tracking-widest text-neutral-400 uppercase bg-black/60 backdrop-blur-md border border-neutral-800 px-2.5 py-0.5 rounded-full">
              MAAD • {product.category}
            </span>
          )}

          <span className="font-mono text-[10px] tracking-wider text-neutral-400 uppercase bg-black/60 backdrop-blur-md border border-neutral-800 px-2.5 py-0.5 rounded-full">
            // {specCode}
          </span>
        </div>

        {/* Product Image with smooth kinetic zoom and lift */}
        <img
          src={product.image}
          alt={product.name}
          onLoad={handleImageLoad}
          className="w-full h-full object-contain group-hover:scale-108 group-hover:-translate-y-2 transition-all duration-700 ease-[0.16,1,0.3,1] drop-shadow-2xl brightness-105 relative z-10"
        />
      </div>

      {/* Info Area */}
      <div className="p-6 flex flex-col flex-grow justify-between relative z-10">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-mono text-[#FF8000] tracking-wider uppercase">
              {product.category}
            </span>
          </div>
          <h3 className="text-xl font-bold text-white group-hover:text-[#FF8000] transition-colors duration-300 mb-2 line-clamp-1">
            {product.name}
          </h3>
          <p className="text-sm text-neutral-400 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-neutral-900 flex items-end justify-between">
          <div>
            {product.soon ? (
              <span className="text-sm font-mono uppercase tracking-wider text-neutral-500">
                Próximo lanzamiento
              </span>
            ) : (
              <div className="flex flex-col">
                {product.originalPrice && (
                  <span className="text-xs text-neutral-500 line-through mb-0.5 font-mono">
                    {product.originalPrice}
                  </span>
                )}
                <span className="text-2xl font-bold text-white tracking-tight">
                  {product.price}
                </span>
              </div>
            )}
          </div>

          {/* Kinetic Diagonal Arrow Button */}
          <div className="w-11 h-11 rounded-full bg-neutral-900 border border-neutral-800 text-white flex items-center justify-center group-hover:bg-[#FF8000] group-hover:text-black group-hover:border-[#FF8000] group-hover:shadow-[0_0_15px_rgba(255,128,0,0.35)] transition-all duration-300">
            <ArrowUpRight
              size={20}
              className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Products() {
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [allProducts, setAllProducts] = useState<Product[]>(staticProducts);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setAllProducts(data);
        }
      })
      .catch(() => {
        // Usa staticProducts en caso de error
      });
  }, []);

  const maadProducts = allProducts.filter(p => p.category !== "Rutas 593");
  const categories = ["Todos", ...Array.from(new Set(maadProducts.map(p => p.category)))];

  const filteredProducts = selectedCategory === "Todos"
    ? maadProducts
    : maadProducts.filter(p => p.category === selectedCategory);

  const productImages = selectedProduct && selectedProduct.images && selectedProduct.images.length > 0
    ? selectedProduct.images
    : selectedProduct ? [selectedProduct.image] : [];

  return (
    <section id="products" className="py-24 bg-black">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white mb-4">Lo más destacado</h2>
          <p className="text-neutral-400 font-medium text-lg max-w-2xl mx-auto">
            Descubre nuestra colección de mobiliario y objetos industriales.
          </p>
        </div>

        {/* Categories */}
        <div className="flex justify-center overflow-x-auto pb-4 mb-12 scrollbar-none gap-3 no-scrollbar">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-6 py-2 rounded-full text-sm font-semibold transition-colors duration-300 shrink-0 border ${
                selectedCategory === category
                  ? "bg-[#FF8000] text-black border-[#FF8000]"
                  : "bg-[#111] text-white border-neutral-800 hover:bg-[#1a1a1a]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                onClick={() => {
                  setSelectedProduct(product);
                  setCurrentImageIndex(0);
                }}
              />
            ))}
          </AnimatePresence>
        </motion.div>
        
        {/* Empty state */}
        {filteredProducts.length === 0 && (
          <div className="text-center py-20 bg-[#111] rounded-3xl border border-neutral-900">
            <p className="text-neutral-500 font-medium">No se encontraron productos en esta categoría.</p>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProduct(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 md:p-6"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#111] rounded-[2rem] w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row relative shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-neutral-800"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 z-20 bg-neutral-900 hover:bg-neutral-800 text-white p-2 rounded-full transition-colors duration-200 border border-neutral-700"
              >
                <X size={20} />
              </button>

              {/* Left Column: Carousel */}
              <div className="w-full md:w-1/2 bg-[#050505] relative flex items-center justify-center p-8 min-h-[300px]">
                {/* Glow behind image */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-[#FF8000] rounded-full blur-[100px] opacity-10"></div>
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentImageIndex}
                    src={productImages[currentImageIndex]}
                    alt={selectedProduct.name}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="w-full h-full object-contain max-h-[500px] relative z-10 drop-shadow-2xl brightness-110"
                  />
                </AnimatePresence>

                {productImages.length > 1 && (
                  <>
                    <button
                      onClick={() => setCurrentImageIndex((prev) => (prev === 0 ? productImages.length - 1 : prev - 1))}
                      className="absolute left-4 top-1/2 -translate-y-1/2 bg-[#1a1a1a] border border-neutral-800 shadow-md hover:bg-neutral-800 text-white p-2 rounded-full transition-colors z-20"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      onClick={() => setCurrentImageIndex((prev) => (prev === productImages.length - 1 ? 0 : prev + 1))}
                      className="absolute right-4 top-1/2 -translate-y-1/2 bg-[#1a1a1a] border border-neutral-800 shadow-md hover:bg-neutral-800 text-white p-2 rounded-full transition-colors z-20"
                    >
                      <ChevronRight size={20} />
                    </button>
                    <div className="absolute bottom-6 flex space-x-2 z-20">
                      {productImages.map((_, i) => (
                         <button
                           key={i}
                           onClick={() => setCurrentImageIndex(i)}
                           className={`h-2 rounded-full transition-all duration-300 ${
                             currentImageIndex === i ? "w-6 bg-[#FF8000]" : "w-2 bg-neutral-700"
                           }`}
                         />
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Right Column: Details */}
              <div className="w-full md:w-1/2 p-8 md:p-12 overflow-y-auto flex flex-col">
                <div className="flex-grow">
                  <span className="text-xs font-bold tracking-widest text-[#FF8000] uppercase mb-2 block">
                    {selectedProduct.category}
                  </span>
                  <h3 className="text-3xl md:text-4xl font-bold text-white mb-4">
                    {selectedProduct.name}
                  </h3>
                  <p className="text-neutral-400 text-base leading-relaxed mb-8">
                    {selectedProduct.description}
                  </p>

                  <h4 className="text-sm font-bold text-white uppercase mb-4">Especificaciones</h4>
                  <ul className="space-y-3 mb-8">
                    {selectedProduct.specs.map((spec, i) => (
                      <li key={i} className="text-neutral-400 text-sm flex items-start">
                        <span className="w-1.5 h-1.5 bg-[#FF8000] rounded-full mt-1.5 mr-3 shrink-0" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-auto pt-8 border-t border-neutral-800">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex flex-col">
                      {selectedProduct.soon ? (
                         <span className="text-2xl font-bold text-neutral-600 uppercase">Próximamente</span>
                      ) : (
                         <div className="flex flex-col">
                           {selectedProduct.originalPrice && (
                             <span className="text-sm text-neutral-500 line-through">{selectedProduct.originalPrice}</span>
                           )}
                           <span className="text-3xl font-bold text-white">{selectedProduct.price}</span>
                         </div>
                      )}
                    </div>
                    
                    <a
                      href={
                        selectedProduct.soon
                          ? `https://wa.me/593980798205?text=Hola%20MAAD,%20me%20gustar%C3%ADa%20saber%20m%C3%A1s%20sobre%20el%20pr%C3%B3ximo%20lanzamiento%20de:%20${encodeURIComponent(selectedProduct.name)}`
                          : `https://wa.me/593980798205?text=Hola%20MAAD,%20estoy%20interesado%20en%20el%20producto:%20${encodeURIComponent(selectedProduct.name)}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto text-center bg-[#FF8000] text-black font-bold text-sm px-8 py-4 rounded-full hover:bg-[#E67300] transition-colors duration-300 flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(255,128,0,0.3)]"
                    >
                      <MessageSquare size={18} />
                      {selectedProduct.soon ? "Consultar" : "Comprar Ahora"}
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
