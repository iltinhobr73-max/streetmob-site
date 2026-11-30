"use client";

import { createSupabaseBrowser } from "@/lib/supabase/browser";
import { STORAGE_BUCKET } from "@/lib/supabase/env";

const MAX_SIDE = 1600;

/**
 * Reduz a foto no próprio celular/computador antes de enviar (máx. 1600 px,
 * WebP): fotos de celular de 5–10 MB viram ~150–400 KB, e o site fica leve.
 */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.82));
  if (!blob) throw new Error("Não foi possível processar a imagem.");
  return blob;
}

/** Envia uma imagem para o Storage e devolve a URL pública. */
export async function uploadImage(file: File, folder: "produtos" | "banners"): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error(`"${file.name}" não é uma imagem.`);
  const blob = await shrink(file);
  const supabase = createSupabaseBrowser();
  const path = `${folder}/${new Date().getFullYear()}/${crypto.randomUUID()}.webp`;
  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, blob, {
    contentType: "image/webp",
    cacheControl: "31536000",
  });
  if (error) throw new Error(`Falha ao enviar "${file.name}": ${error.message}`);
  return supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}
