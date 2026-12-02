"use client";

import { useState, useRef, useCallback } from "react";
import { Plus, X, ImagePlus, Loader2, Star } from "lucide-react";
import Image from "next/image";

interface ImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
}

export default function ImageUploader({ images, onChange }: ImageUploaderProps) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadFiles = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return;
      setError("");
      setUploading(files.length);
      const newUrls: string[] = [];
      const failed: string[] = [];
      for (const file of files) {
        try {
          const formData = new FormData();
          formData.append("file", file);
          const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.url) newUrls.push(data.url);
          else failed.push(`${file.name}: ${data.error ?? "error al subir"}`);
        } catch {
          failed.push(`${file.name}: error de conexión`);
        }
        setUploading((n) => n - 1);
      }
      if (newUrls.length > 0) onChange([...images, ...newUrls]);
      if (failed.length > 0) setError(failed.join(" · "));
      setUploading(0);
    },
    [images, onChange]
  );

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      await uploadFiles(Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/")));
    },
    [uploadFiles]
  );

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      await uploadFiles(Array.from(e.target.files ?? []));
      if (inputRef.current) inputRef.current.value = "";
    },
    [uploadFiles]
  );

  const removeImage = (url: string) => onChange(images.filter((img) => img !== url));
  const setMain = (url: string) => onChange([url, ...images.filter((img) => img !== url)]);
  const openPicker = () => inputRef.current?.click();

  return (
    <div className="space-y-3">
      {images.length === 0 ? (
        <button
          type="button"
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={openPicker}
          className={`w-full border border-dashed rounded-[3px] px-6 py-12 text-center transition-colors focus-visible:outline-2 focus-visible:outline-[#FF8000] ${
            dragging ? "border-[#FF8000] bg-[#FF8000]/[0.04]" : "border-neutral-800 hover:border-neutral-600 bg-black/30"
          }`}
        >
          {uploading ? (
            <span className="flex flex-col items-center gap-2 text-sm text-neutral-400">
              <Loader2 size={22} className="animate-spin text-[#FF8000]" />
              Subiendo {uploading} foto{uploading > 1 ? "s" : ""}…
            </span>
          ) : (
            <span className="flex flex-col items-center gap-2">
              <ImagePlus size={22} strokeWidth={1.5} className="text-neutral-500" />
              <span className="text-sm text-white">
                Arrastra las fotos aquí o <span className="text-[#FF8000] underline underline-offset-4 decoration-[#FF8000]/40">elígelas</span>
              </span>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-neutral-600">
                JPG · PNG · WEBP · GIF — máx. 4 MB c/u
              </span>
            </span>
          )}
        </button>
      ) : (
        <ul
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`grid grid-cols-3 sm:grid-cols-4 gap-2 rounded-[3px] transition-colors ${dragging ? "outline outline-1 outline-dashed outline-[#FF8000] outline-offset-4" : ""}`}
        >
          {images.map((img, i) => (
            <li key={img} className="group relative aspect-square border border-neutral-800 bg-black rounded-[2px] overflow-hidden">
              <Image src={img} alt={`Foto ${i + 1}`} fill sizes="160px" className="object-cover" />
              <span
                className={`absolute top-1.5 left-1.5 font-mono text-[10px] px-1.5 py-0.5 ${
                  i === 0 ? "bg-[#FF8000] text-black" : "bg-black/70 text-neutral-300"
                }`}
              >
                {i === 0 ? "PORTADA" : String(i + 1).padStart(2, "0")}
              </span>
              {/* Acciones: siempre visibles en táctil, al pasar el ratón en escritorio */}
              <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 p-1.5 bg-gradient-to-t from-black/80 to-transparent sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity">
                {i !== 0 && (
                  <button
                    type="button"
                    onClick={() => setMain(img)}
                    className="w-7 h-7 inline-flex items-center justify-center bg-black/70 border border-neutral-700 text-neutral-200 hover:text-[#FF8000] hover:border-[#FF8000]"
                    aria-label={`Usar foto ${i + 1} como portada`}
                    title="Usar como portada"
                  >
                    <Star size={13} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeImage(img)}
                  className="w-7 h-7 inline-flex items-center justify-center bg-black/70 border border-neutral-700 text-neutral-200 hover:text-red-300 hover:border-red-400/60"
                  aria-label={`Quitar foto ${i + 1}`}
                  title="Quitar"
                >
                  <X size={13} />
                </button>
              </div>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={openPicker}
              disabled={uploading > 0}
              className="w-full aspect-square border border-dashed border-neutral-800 hover:border-neutral-600 rounded-[2px] flex flex-col items-center justify-center gap-1 text-neutral-500 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-[#FF8000]"
            >
              {uploading ? <Loader2 size={16} className="animate-spin text-[#FF8000]" /> : <Plus size={16} />}
              <span className="font-mono text-[10px] uppercase tracking-wider">{uploading ? "Subiendo" : "Añadir"}</span>
            </button>
          </li>
        </ul>
      )}

      {error && (
        <p role="alert" className="text-xs text-red-300 border-l-2 border-red-400/60 pl-2.5">
          {error}
        </p>
      )}

      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple className="hidden" onChange={handleFileChange} />
    </div>
  );
}
