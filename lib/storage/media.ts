import "server-only";

import { createClient } from "@/lib/supabase/server";

const BUCKET = "question-media";
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml"];

export interface UploadResult {
  url?: string;
  error?: string;
}

export async function uploadQuestionImage(file: File): Promise<UploadResult> {
  if (!ALLOWED.includes(file.type)) {
    return { error: "Format harus PNG, JPG, WEBP, GIF, atau SVG." };
  }
  if (file.size > MAX_BYTES) {
    return { error: "Ukuran gambar maksimal 5 MB." };
  }

  const supabase = await createClient();
  const ext = (file.name.split(".").pop() ?? "png").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: "31536000",
    contentType: file.type,
    upsert: false,
  });
  if (error) return { error: error.message };

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return { url: data.publicUrl };
}