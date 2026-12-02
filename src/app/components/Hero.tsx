"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { products as staticProducts, Product } from "@/data/products";

export default function Hero() {
  const [productList, setProductList] = useState<Product[]>(staticProducts);
  const featuredProducts = productList.slice(0, 3);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setProductList(data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev === featuredProducts.length - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(timer);
  }, [featuredProducts.length]);

  const handleNext = () => setCurrentIndex((prev) => (prev === featuredProducts.length - 1 ? 0 : prev + 1));
  const handlePrev = () => setCurrentIndex((prev) => (prev === 0 ? featuredProducts.length - 1 : prev - 1));

  const [orientation, setOrientation] = useState<"vertical" | "horizontal" | "square">("square");

  const currentProduct = featuredProducts[currentIndex] || staticProducts[0];

  useEffect(() => {
    if (typeof window !== "undefined" && currentProduct?.image) {
      const img = new Image();
      img.src = currentProduct.image;
      img.onload = () => {
        const ratio = img.naturalWidth / img.naturalHeight;
        if (ratio < 0.88) setOrientation("vertical");
        else if (ratio > 1.15) setOrientation("horizontal");
        else setOrientation("square");
      };
    }
  }, [currentProduct?.image]);

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalWidth && naturalHeight) {
      const ratio = naturalWidth / naturalHeight;
      if (ratio < 0.88) setOrientation("vertical");
      else if (ratio > 1.15) setOrientation("horizontal");
      else setOrientation("square");
    }
  };

  return (
    <section className="relative w-full min-h-[580px] md:h-[700px] bg-[#050505] overflow-hidden pt-28 pb-16 md:py-0 border-b border-neutral-900 flex items-center">
      <AnimatePresence>
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
          className="w-full h-full max-w-7xl mx-auto px-6 sm:px-12 md:px-20 flex flex-col-reverse md:flex-row items-center justify-between gap-6 md:gap-0"
        >
          {/* Text Content */}
          <div className="w-full md:w-1/2 flex flex-col items-center md:items-start text-center md:text-left z-10 pb-8 md:pb-0">
            <span className="text-xs font-bold tracking-widest text-[#FF8000] uppercase bg-[#FF8000]/10 px-4 py-1.5 rounded-full border border-[#FF8000]/20 mb-4 sm:mb-6">
              {currentProduct.soon ? "Nuevos" : "Destacado"}
            </span>
            <h1 className="text-3xl sm:text-5xl md:text-[3.5rem] font-bold tracking-tight text-white mb-3 sm:mb-4 leading-[1.1]">
              {currentProduct.name}
            </h1>
            <p className="text-sm sm:text-base text-neutral-400 mb-6 sm:mb-8 max-w-md line-clamp-2 md:line-clamp-none font-medium">
              {currentProduct.description}
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 w-full sm:w-auto">
              <a
                href="#products"
                className="bg-[#FF8000] text-black font-bold text-sm px-8 py-3.5 rounded-full hover:bg-[#E67300] transition-colors duration-300 w-full sm:w-auto text-center shadow-[0_0_15px_rgba(255,128,0,0.3)]"
              >
                {currentProduct.soon ? "Pre-comprar ahora" : "Comprar ahora"}
              </a>
              {currentProduct.originalPrice ? (
                <div className="flex flex-col items-center sm:items-start hidden sm:flex">
                  <span className="text-xs text-neutral-500 font-medium line-through">{currentProduct.originalPrice}</span>
                  <span className="text-lg font-bold text-[#FF8000]">{currentProduct.price}</span>
                </div>
              ) : (
                <div className="flex flex-col items-center sm:items-start hidden sm:flex">
                  <span className="text-xs text-neutral-500 font-medium uppercase">Precio estimado</span>
                  <span className="text-lg font-bold text-white">{currentProduct.price}</span>
                </div>
              )}
            </div>
          </div>

          {/* Product Image - Contenedor Adaptable Automático */}
          <div className="w-full md:w-1/2 flex items-center justify-center p-2 sm:p-4 relative">
             <div
               className={`relative w-full bg-[#0c0c0c] rounded-[2rem] sm:rounded-[2.5rem] p-4 sm:p-6 flex items-center justify-center shadow-2xl border border-neutral-800/80 overflow-hidden transition-all duration-500 ease-out ${
                 orientation === "vertical"
                   ? "max-w-[300px] sm:max-w-[340px] md:max-w-[390px] aspect-[3/4]"
                   : orientation === "horizontal"
                   ? "max-w-[480px] sm:max-w-[520px] md:max-w-[560px] aspect-[16/10]"
                   : "max-w-[340px] sm:max-w-[390px] md:max-w-[440px] aspect-square"
               }`}
             >
               {/* Ambient blurred backdrop of the product's actual image */}
               <img
                 src={currentProduct.image}
                 alt=""
                 aria-hidden="true"
                 className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-35 scale-125 pointer-events-none"
               />
               
               {/* Subtle radial overlay to focus center */}
               <div className="absolute inset-0 bg-radial-at-c from-transparent via-black/20 to-black/70 pointer-events-none" />

               {/* Top accent light */}
               <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[70%] h-[1px] bg-gradient-to-r from-transparent via-[#FF8000] to-transparent opacity-60 z-10" />

               {/* Main image with proper sizing */}
               <img
                 src={currentProduct.image}
                 alt={currentProduct.name}
                 onLoad={handleImageLoad}
                 className="w-full h-full object-contain drop-shadow-2xl relative z-10 brightness-105"
               />
             </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Arrows */}
      <button 
        onClick={handlePrev}
        className="absolute left-4 md:left-8 top-[60%] md:top-1/2 -translate-y-1/2 bg-[#111] hover:bg-[#1a1a1a] text-white p-3 rounded-full border border-neutral-800 transition-all z-20 group"
      >
        <ChevronLeft size={20} className="group-hover:text-[#FF8000] transition-colors" />
      </button>
      <button 
        onClick={handleNext}
        className="absolute right-4 md:right-8 top-[60%] md:top-1/2 -translate-y-1/2 bg-[#111] hover:bg-[#1a1a1a] text-white p-3 rounded-full border border-neutral-800 transition-all z-20 group"
      >
        <ChevronRight size={20} className="group-hover:text-[#FF8000] transition-colors" />
      </button>

      {/* Indicators */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-2 z-20">
        {featuredProducts.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-[3px] transition-all duration-300 ${
              currentIndex === idx ? "w-10 bg-[#FF8000]" : "w-10 bg-neutral-800"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
