// Storage adapter for BorrowIT demo and future Vercel Blob production deployment.
// During Milestones 1-3 (local demo), images are compressed client-side and stored
// as validated data URLs (<= 2 MB). In Milestone 4, when BLOB_READ_WRITE_TOKEN is set,
// this adapter can stream uploads directly to Vercel Blob with zero UI changes.

const MAX_DATA_URL_LENGTH = 2_800_000; // ~2 MB binary equivalent in base64

export function isValidImageReference(url: string): {
  valid: boolean;
  error?: string;
} {
  if (!url || typeof url !== "string") {
    return { valid: false, error: "Image data is required." };
  }

  if (url.startsWith("https://") || url.startsWith("http://") || url.startsWith("/")) {
    return { valid: true };
  }

  if (url.startsWith("data:image/")) {
    if (url.length > MAX_DATA_URL_LENGTH) {
      return {
        valid: false,
        error: "Image is too large. Please upload a smaller image (max 2 MB).",
      };
    }
    return { valid: true };
  }

  return {
    valid: false,
    error: "Unsupported image format. Please use JPG, PNG, or WebP.",
  };
}
