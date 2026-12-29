// Client-side Canvas utilities for UU PDP watermarking and demo KTM generation.
// All uploaded KTM/KTP photos are stamped with "Khusus Verifikasi BorrowIT"
// before being sent to the API, matching Section 8.2 of the BorrowIT proposal.

const WATERMARK_TEXT = "Khusus Verifikasi BorrowIT";

function drawWatermarkOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
) {
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate((-24 * Math.PI) / 180);
  ctx.font = `700 ${Math.max(18, Math.round(width / 24))}px sans-serif`;
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(15, 118, 110, 0.34)";

  const stepY = Math.max(70, Math.round(height / 4));
  const stepX = Math.max(260, Math.round(width / 2));

  for (let y = -height; y <= height; y += stepY) {
    for (let x = -width; x <= width; x += stepX) {
      ctx.fillText(WATERMARK_TEXT, x, y);
    }
  }
  ctx.restore();

  // Bottom compliance strip
  const stripH = Math.max(28, Math.round(height * 0.08));
  ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
  ctx.fillRect(0, height - stripH, width, stripH);
  ctx.fillStyle = "#ffffff";
  ctx.font = `600 ${Math.max(11, Math.round(stripH * 0.44))}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const dateStamp = new Date().toLocaleDateString("id-ID");
  ctx.fillText(
    `${WATERMARK_TEXT} • ${dateStamp} • Demo Mode`,
    width / 2,
    height - stripH / 2
  );
}

export async function applyBorrowItWatermark(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select an image file (JPG, PNG, or WebP).");
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read selected file."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not load selected image."));
    image.src = dataUrl;
  });

  const maxWidth = 900;
  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const width = Math.round(img.width * scale);
  const height = Math.round(img.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported in this browser.");

  ctx.drawImage(img, 0, 0, width, height);
  drawWatermarkOverlay(ctx, width, height);

  return canvas.toDataURL("image/jpeg", 0.78);
}

export function generateSampleKtmDataUrl(
  fullName: string,
  nim: string,
  faculty: string
): string {
  const width = 800;
  const height = 500;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Card background
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, "#ecfdf5");
  grad.addColorStop(1, "#ffffff");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Header band
  ctx.fillStyle = "#065f46";
  ctx.fillRect(0, 0, width, 108);
  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(0, 108, width, 10);

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 28px sans-serif";
  ctx.fillText("KARTU TANDA MAHASISWA (SAMPLE)", 36, 52);
  ctx.font = "500 18px sans-serif";
  ctx.fillStyle = "#d1fae5";
  ctx.fillText("Demo Illustration — No Official UMY DB Verification", 36, 84);

  // Avatar silhouette
  ctx.fillStyle = "#cbd5e1";
  ctx.fillRect(42, 160, 170, 210);
  ctx.fillStyle = "#64748b";
  ctx.beginPath();
  ctx.arc(127, 232, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(127, 355, 68, Math.PI, 0);
  ctx.fill();

  // Student fields
  ctx.fillStyle = "#475569";
  ctx.font = "600 16px sans-serif";
  ctx.fillText("NAMA MAHASISWA", 252, 192);
  ctx.fillStyle = "#0f172a";
  ctx.font = "700 32px sans-serif";
  ctx.fillText(fullName || "Mahasiswa Demo", 252, 230);

  ctx.fillStyle = "#475569";
  ctx.font = "600 16px sans-serif";
  ctx.fillText("NOMOR INDUK MAHASISWA (NIM)", 252, 282);
  ctx.fillStyle = "#0f766e";
  ctx.font = "700 28px monospace";
  ctx.fillText(nim || "20240140XXX", 252, 318);

  ctx.fillStyle = "#475569";
  ctx.font = "600 16px sans-serif";
  ctx.fillText("FAKULTAS", 252, 368);
  ctx.fillStyle = "#1e293b";
  ctx.font = "600 22px sans-serif";
  ctx.fillText(faculty || "Fakultas Teknik", 252, 400);

  // Border
  ctx.strokeStyle = "#0f766e";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, width - 4, height - 4);

  drawWatermarkOverlay(ctx, width, height);
  return canvas.toDataURL("image/jpeg", 0.8);
}
