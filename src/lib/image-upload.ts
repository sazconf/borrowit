export const SAMPLE_GEAR_PHOTOS = [
  { label: "Camera & Lens", url: "/sample-gear/camera.svg" },
  { label: "Tripod & Gimbal", url: "/sample-gear/tripod.svg" },
  { label: "Audio & Mic", url: "/sample-gear/audio.svg" },
  { label: "Projector", url: "/sample-gear/projector.svg" },
  { label: "Laptop & Tablet", url: "/sample-gear/laptop.svg" },
  { label: "Accessories", url: "/sample-gear/accessories.svg" },
  { label: "Outdoor & Event", url: "/sample-gear/outdoor.svg" },
] as const;

export async function compressEquipmentImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose a JPG, PNG, or WebP image file.");
  }

  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read selected file."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not load selected image."));
    image.src = rawUrl;
  });

  const maxWidth = 1000;
  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const width = Math.round(img.width * scale);
  const height = Math.round(img.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas compression is unavailable.");

  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", 0.8);
}
