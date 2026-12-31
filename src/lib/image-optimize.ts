/**
 * Client-side image optimization so high-resolution camera exports stay crisp
 * on retina screens while staying well within Supabase's free 1 GB tier.
 */
export async function optimizeImageForUpload(
  file: File,
  maxEdge = 2000,
  quality = 0.86
): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/avif") {
    return file;
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const { naturalWidth: w, naturalHeight: h } = img;
      if (!w || !h) {
        resolve(file);
        return;
      }

      const scale = Math.min(1, maxEdge / Math.max(w, h));
      const targetW = Math.round(w * scale);
      const targetH = Math.round(h * scale);

      // Keep original if already small enough and under 900 KB
      if (scale === 1 && file.size < 900 * 1024) {
        resolve(file);
        return;
      }

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, targetW, targetH);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, "");
          resolve(
            new File([blob], `${baseName}.webp`, {
              type: "image/webp",
              lastModified: Date.now(),
            })
          );
        },
        "image/webp",
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export async function uploadImageViaApi(
  file: File,
  folder = "plates",
  optimize = true
): Promise<{ url: string; path: string }> {
  const prepared = optimize ? await optimizeImageForUpload(file) : file;
  const formData = new FormData();
  formData.append("file", prepared);
  formData.append("folder", folder);

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Upload failed");
  }
  return data as { url: string; path: string };
}
