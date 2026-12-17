const CUSTOM_BG_STORAGE_KEY = "album_finder_custom_bg";
const MAX_BG_DIMENSION = 1920;
const MAX_DATA_URL_LENGTH = 3_500_000;

function loadImageElement(objectUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error("Could not read that image. Try another photo."));
    img.src = objectUrl;
  });
}

// Perkecil gambar via canvas agar muat di batas localStorage (~5 MB) tanpa butuh database.
export async function compressImageFile(file) {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const largestSide = Math.max(img.naturalWidth, img.naturalHeight, 1);
    const scale = Math.min(1, MAX_BG_DIMENSION / largestSide);
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not process that image in this browser.");
    }

    ctx.drawImage(img, 0, 0, width, height);
    let dataUrl = canvas.toDataURL("image/jpeg", 0.82);

    if (dataUrl.length > MAX_DATA_URL_LENGTH) {
      dataUrl = canvas.toDataURL("image/jpeg", 0.68);
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function readSavedBackground() {
  return localStorage.getItem(CUSTOM_BG_STORAGE_KEY);
}

export function writeSavedBackground(dataUrl) {
  localStorage.setItem(CUSTOM_BG_STORAGE_KEY, dataUrl);
}

export function removeSavedBackground() {
  localStorage.removeItem(CUSTOM_BG_STORAGE_KEY);
}
