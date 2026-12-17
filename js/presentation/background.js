const customBgElement = document.getElementById("custom-bg");

function isSafeImageDataUrl(value) {
  return (
    typeof value === "string" &&
    /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value)
  );
}

export function applyCustomBackground(dataUrl) {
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

export function clearCustomBackground() {
  if (!customBgElement) {
    return;
  }
  customBgElement.hidden = true;
  customBgElement.querySelector(".custom-bg-image")?.remove();
}
