"use client";

import { createSupabaseBrowser } from "@/lib/supabase/browser";
import { STORAGE_BUCKET } from "@/lib/supabase/env";

/**
 * Envia o arquivo original, sem recortar, recomprimir ou alterar o veículo.
 * O Storage limita o arquivo a 5 MB e permite apenas JPEG, PNG ou WebP.
 */
export async function uploadImage(file: File, folder: "produtos" | "banners"): Promise<string> {
  const extensions: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  const extension = extensions[file.type];
  if (!extension) throw new Error("Formato não aceito. Use JPG, PNG ou WebP.");
  if (file.size === 0 || file.size > 5 * 1024 * 1024) {
    throw new Error("Escolha uma imagem entre 1 byte e 5 MB.");
  }
  const supabase = createSupabaseBrowser();
  const path = `${folder}/${new Date().getFullYear()}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file, {
    contentType: file.type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw new Error(`Falha ao enviar "${file.name}": ${error.message}`);
  return supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}
