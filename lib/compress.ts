/**
 * Compress an image file on the client before upload.
 * Reduces file size from MBs → ~100-200KB for fast loading.
 */
export async function compressImage(
  file: File,
  maxWidth = 1200,
  quality = 0.75
): Promise<File> {
  // Only compress images, pass videos through
  if (!file.type.startsWith('image/')) return file;

  // Skip small files (already optimized)
  if (file.size < 200 * 1024) return file;

  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);

      // Don't upscale small images
      const width = Math.min(img.width, maxWidth);
      const height = Math.round((width / img.width) * img.height);

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file); // fallback to original
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const compressed = new File([blob], file.name, {
            type: 'image/jpeg', // JPEG is smaller than PNG
            lastModified: Date.now(),
          });
          resolve(compressed);
        },
        'image/jpeg',
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file); // fallback to original
    };

    img.src = url;
  });
}
