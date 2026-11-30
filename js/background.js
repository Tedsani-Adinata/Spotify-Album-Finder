const CUSTOM_BG_STORAGE_KEY = "album_finder_custom_bg";
const MAX_BG_DIMENSION = 1920;
const MAX_DATA_URL_LENGTH = 3_500_000;

const customBgElement = document.getElementById("custom-bg");

function isSafeImageDataUrl(value) {
  return (
    typeof value === "string" &&
    /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value)
  );
}

function applyCustomBackground(dataUrl) {
  if (!customBgElement || !isSafeImageDataUrl(dataUrl)) {
    return false;
  }

  let img = customBgElement.querySelector(".custom-bg-image");
  if (!img) {
    img = document.createElement("img");
    img.className = "custom-bg-image";
    img.alt = "";
    customBgElement.prepend(img);
  }

  img.src = dataUrl;
  customBgElement.hidden = false;
  return true;
}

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
async function compressImageFile(file) {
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

export function restoreSavedBackground() {
  try {
    const saved = localStorage.getItem(CUSTOM_BG_STORAGE_KEY);
    if (saved && applyCustomBackground(saved)) {
      return true;
    }
  } catch {
    // Abaikan jika browser membatasi akses localStorage.
  }
  return false;
}

export async function saveCustomBackgroundFromFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    throw new Error("Please select an image file (JPG, PNG, or WebP).");
  }

  const dataUrl = await compressImageFile(file);

  try {
    localStorage.setItem(CUSTOM_BG_STORAGE_KEY, dataUrl);
  } catch {
    throw new Error(
      "Could not save the background photo in browser storage. Try a smaller image."
    );
  }

  applyCustomBackground(dataUrl);
  return dataUrl;
}

export function clearCustomBackground() {
  try {
    localStorage.removeItem(CUSTOM_BG_STORAGE_KEY);
  } catch {
    // Abaikan jika browser membatasi akses localStorage.
  }
  if (!customBgElement) {
    return;
  }
  customBgElement.hidden = true;
  customBgElement.querySelector(".custom-bg-image")?.remove();
}
