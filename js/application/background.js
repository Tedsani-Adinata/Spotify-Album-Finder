export function createBackground({
  readSavedBackground,
  writeSavedBackground,
  removeSavedBackground,
  compressImageFile,
}) {
  function restoreSavedBackground() {
    try {
      return readSavedBackground();
    } catch {
      // Abaikan jika browser membatasi akses localStorage.
      return null;
    }
  }

  async function saveCustomBackgroundFromFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      throw new Error("Please select an image file (JPG, PNG, or WebP).");
    }

    const dataUrl = await compressImageFile(file);

    try {
      writeSavedBackground(dataUrl);
    } catch {
      throw new Error(
        "Could not save the background photo in browser storage. Try a smaller image."
      );
    }

    return dataUrl;
  }

  function clearCustomBackground() {
    try {
      removeSavedBackground();
    } catch {
      // Abaikan jika browser membatasi akses localStorage.
    }
  }

  return { restoreSavedBackground, saveCustomBackgroundFromFile, clearCustomBackground };
}
