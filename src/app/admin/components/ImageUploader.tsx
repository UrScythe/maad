"use client";

import { useState, useRef, useCallback } from "react";
import { Upload, X, ImagePlus, Loader2 } from "lucide-react";
import Image from "next/image";

interface ImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
}

export default function ImageUploader({ images, onChange }: ImageUploaderProps) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadFiles = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return;
      setUploading(true);
      const newUrls: string[] = [];
      try {
        for (const file of files) {
          const formData = new FormData();
          formData.append("file", file);
          const res = await fetch("/api/admin/upload", {
            method: "POST",
            body: formData,
          });
          const data = await res.json();
          if (data.url) {
            newUrls.push(data.url);
          }
        }
        if (newUrls.length > 0) {
          onChange([...images, ...newUrls]);
        }
      } catch {
        alert("Error subiendo imagen");
      } finally {
        setUploading(false);
      }
    },
    [images, onChange]
  );

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const files = Array.from(e.dataTransfer.files).filter((f) =>
        f.type.startsWith("image/")
      );
      await uploadFiles(files);
    },
    [uploadFiles]
  );

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      await uploadFiles(files);
      if (inputRef.current) inputRef.current.value = "";
    },
    [uploadFiles]
  );

  const removeImage = (url: string) => {
    onChange(images.filter((img) => img !== url));
  };

  const setMain = (url: string) => {
    onChange([url, ...images.filter((img) => img !== url)]);
  };

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 ${
          dragging
            ? "border-[#FF8000] bg-[#FF8000]/5"
            : "border-neutral-800 hover:border-neutral-600 bg-[#0a0a0a]"
        }`}
      >
        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 size={28} className="animate-spin text-[#FF8000]" />
            <p className="text-neutral-400 text-sm">Subiendo imagen...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 bg-[#FF8000]/10 rounded-xl flex items-center justify-center border border-[#FF8000]/20">
              <ImagePlus size={22} className="text-[#FF8000]" />
            </div>
            <p className="text-white font-semibold text-sm">
              Arrastra fotos aquí o{" "}
              <span className="text-[#FF8000]">haz clic para seleccionar</span>
            </p>
            <p className="text-neutral-600 text-xs">
              JPG, PNG, WebP — Puedes subir múltiples fotos
            </p>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {/* Preview grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {images.map((img, i) => (
            <div key={img} className="relative group aspect-square rounded-xl overflow-hidden border border-neutral-800 bg-[#111]">
              <Image
                src={img}
                alt={`Imagen ${i + 1}`}
                fill
                className="object-cover"
                sizes="150px"
              />
              {/* Overlay */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                {i !== 0 && (
                  <button
                    type="button"
                    onClick={() => setMain(img)}
                    className="text-[10px] font-bold text-white bg-[#FF8000] px-2 py-1 rounded-full hover:bg-[#E67300] transition-colors"
                  >
                    Principal
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeImage(img)}
                  className="w-7 h-7 bg-red-500/80 rounded-full flex items-center justify-center hover:bg-red-500 transition-colors"
                >
                  <X size={13} />
                </button>
              </div>
              {i === 0 && (
                <span className="absolute top-1 left-1 text-[9px] font-bold bg-[#FF8000] text-black px-1.5 py-0.5 rounded-full">
                  Principal
                </span>
              )}
            </div>
          ))}
          {/* Add more button */}
          <div
            onClick={() => inputRef.current?.click()}
            className="aspect-square rounded-xl border-2 border-dashed border-neutral-800 hover:border-neutral-600 bg-[#0a0a0a] flex flex-col items-center justify-center cursor-pointer transition-colors"
          >
            <Upload size={18} className="text-neutral-600" />
            <span className="text-[10px] text-neutral-600 mt-1">Más</span>
          </div>
        </div>
      )}
    </div>
  );
}
