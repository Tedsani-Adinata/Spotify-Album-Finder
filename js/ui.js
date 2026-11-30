const SVG_NS = "http://www.w3.org/2000/svg";

const elements = {
  headerActions: document.getElementById("header-actions"),
  statusRegion: document.getElementById("status-region"),
  authView: document.getElementById("auth-view"),
  appView: document.getElementById("app-view"),
  artistInput: document.getElementById("artist-input"),
  searchButton: document.getElementById("search-button"),
  searchFeedback: document.getElementById("search-feedback"),
  artistsSection: document.getElementById("artists-section"),
  albumsSection: document.getElementById("albums-section"),
};

function isSafeHttpsUrl(value) {
  if (!value) {
    return false;
  }
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

// Array images Spotify urut dari terbesar ke terkecil, sehingga indeks 1 adalah ukuran sedang.
function pickMediumImage(images) {
  if (!Array.isArray(images) || images.length === 0) {
    return null;
  }
  return images[1] || images[0];
}

function createAlertIcon() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "icon-stroke");
  svg.setAttribute("aria-hidden", "true");

  const circle = document.createElementNS(SVG_NS, "circle");
  circle.setAttribute("cx", "12");
  circle.setAttribute("cy", "12");
  circle.setAttribute("r", "9");

  const line = document.createElementNS(SVG_NS, "line");
  line.setAttribute("x1", "12");
  line.setAttribute("y1", "8");
  line.setAttribute("x2", "12");
  line.setAttribute("y2", "12.5");

  const dot = document.createElementNS(SVG_NS, "line");
  dot.setAttribute("x1", "12");
  dot.setAttribute("y1", "16");
  dot.setAttribute("x2", "12.01");
  dot.setAttribute("y2", "16");

  svg.append(circle, line, dot);
  return svg;
}

function createImageIcon() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "icon-btn-svg");
  svg.setAttribute("aria-hidden", "true");

  const frame = document.createElementNS(SVG_NS, "rect");
  frame.setAttribute("x", "3");
  frame.setAttribute("y", "4");
  frame.setAttribute("width", "18");
  frame.setAttribute("height", "16");
  frame.setAttribute("rx", "2");

  const sun = document.createElementNS(SVG_NS, "circle");
  sun.setAttribute("cx", "8.5");
  sun.setAttribute("cy", "9.5");
  sun.setAttribute("r", "1.5");

  const hill = document.createElementNS(SVG_NS, "path");
  hill.setAttribute("d", "M21 16l-5-5-4.5 4.5-2.5-2.5L3 19");

  svg.append(frame, sun, hill);
  return svg;
}

function createResetIcon() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "icon-btn-svg");
  svg.setAttribute("aria-hidden", "true");

  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", "M3 12a9 9 0 1 0 3-6.7L3 8");

  const arrow = document.createElementNS(SVG_NS, "path");
  arrow.setAttribute("d", "M3 3v5h5");

  svg.append(path, arrow);
  return svg;
}

function createArtistPlaceholder(name) {
  const placeholder = document.createElement("span");
  placeholder.className = "artist-avatar-placeholder";
  placeholder.setAttribute("aria-hidden", "true");
  placeholder.textContent = (name || "?").trim().charAt(0).toUpperCase() || "?";
  return placeholder;
}

function createArtistAvatar(artist) {
  const image = pickMediumImage(artist.images);
  if (image && isSafeHttpsUrl(image.url)) {
    const img = document.createElement("img");
    img.className = "artist-avatar";
    img.src = image.url;
    img.alt = `Photo of ${artist.name}`;
    img.width = 48;
    img.height = 48;
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener(
      "error",
      () => img.replaceWith(createArtistPlaceholder(artist.name)),
      { once: true }
    );
    return img;
  }

  return createArtistPlaceholder(artist.name);
}

export function renderHeaderActions({
  loggedIn,
  hasCustomBg = false,
  onLogin,
  onLogout,
  onChooseBg,
  onResetBg,
}) {
  elements.headerActions.replaceChildren();

  const bgGroup = document.createElement("div");
  bgGroup.className = "header-tools";

  const bgBtn = document.createElement("button");
  bgBtn.type = "button";
  bgBtn.className = "btn-icon";
  bgBtn.setAttribute("aria-label", "Change background photo");
  bgBtn.title = "Change background photo";
  bgBtn.append(createImageIcon());
  bgBtn.addEventListener("click", onChooseBg);
  bgGroup.append(bgBtn);

  if (hasCustomBg) {
    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "btn-icon";
    resetBtn.setAttribute("aria-label", "Reset background to default");
    resetBtn.title = "Reset background";
    resetBtn.append(createResetIcon());
    resetBtn.addEventListener("click", onResetBg);
    bgGroup.append(resetBtn);
  }

  const divider = document.createElement("span");
  divider.className = "header-divider";
  divider.setAttribute("aria-hidden", "true");

  elements.headerActions.append(bgGroup, divider);

  if (loggedIn) {
    const status = document.createElement("span");
    status.className = "header-status";
    status.textContent = "Connected";

    const logoutBtn = document.createElement("button");
    logoutBtn.type = "button";
    logoutBtn.className = "btn btn-secondary btn-compact";
    logoutBtn.textContent = "Log out";
    logoutBtn.addEventListener("click", onLogout);

    elements.headerActions.append(status, logoutBtn);
    return;
  }

  const loginBtn = document.createElement("button");
  loginBtn.type = "button";
  loginBtn.className = "btn btn-secondary btn-compact";
  loginBtn.textContent = "Log in";
  loginBtn.addEventListener("click", onLogin);

  elements.headerActions.append(loginBtn);
}

export function renderAuthState({ loggedIn }) {
  elements.authView.hidden = loggedIn;
  elements.appView.hidden = !loggedIn;
}

export function setSearchBusy(isBusy) {
  elements.searchButton.disabled = isBusy;
  elements.searchButton.textContent = isBusy ? "Searching..." : "Search";
}

export function showSearchFeedback(message) {
  elements.searchFeedback.textContent = message;
  elements.searchFeedback.hidden = false;
  elements.artistInput.setAttribute("aria-invalid", "true");
  elements.artistInput.setAttribute("aria-describedby", "search-feedback");
}

export function clearSearchFeedback() {
  elements.searchFeedback.textContent = "";
  elements.searchFeedback.hidden = true;
  elements.artistInput.removeAttribute("aria-invalid");
  elements.artistInput.removeAttribute("aria-describedby");
}

export function renderArtistLoading() {
  const fragment = document.createDocumentFragment();

  const srLabel = document.createElement("p");
  srLabel.className = "sr-only";
  srLabel.textContent = "Searching for artists...";
  fragment.append(srLabel);

  const list = document.createElement("div");
  list.className = "artist-list";
  list.setAttribute("aria-hidden", "true");

  for (let i = 0; i < 5; i += 1) {
    const row = document.createElement("div");
    row.className = "artist-skeleton-row";

    const circle = document.createElement("div");
    circle.className = "skeleton-circle";

    const stack = document.createElement("div");
    stack.className = "skeleton-stack";

    const nameLine = document.createElement("div");
    nameLine.className = "skeleton-line";

    const genreLine = document.createElement("div");
    genreLine.className = "skeleton-line skeleton-line-sm";

    stack.append(nameLine, genreLine);
    row.append(circle, stack);
    list.append(row);
  }

  fragment.append(list);
  elements.artistsSection.replaceChildren(fragment);
  elements.artistsSection.setAttribute("aria-busy", "true");
  elements.artistsSection.hidden = false;
}

export function renderArtistEmpty() {
  const wrapper = document.createElement("div");
  wrapper.className = "empty-state glass";

  const title = document.createElement("p");
  title.className = "empty-title";
  title.textContent = "No artist found";

  const description = document.createElement("p");
  description.className = "empty-description";
  description.textContent = "Check the spelling or try another name.";

  wrapper.append(title, description);
  elements.artistsSection.replaceChildren(wrapper);
  elements.artistsSection.removeAttribute("aria-busy");
  elements.artistsSection.hidden = false;
}

export function renderArtistList(artists, { selectedArtistId = null, onSelect }) {
  const label = document.createElement("h2");
  label.className = "artists-label";
  label.textContent = "Choose an artist";

  const list = document.createElement("ul");
  list.className = "artist-list glass";

  for (const artist of artists) {
    const item = document.createElement("li");
    item.className = "artist-item";

    const button = document.createElement("button");
    button.type = "button";
    button.className = "artist-button";
    button.dataset.artistId = artist.id;
    button.setAttribute("aria-pressed", String(artist.id === selectedArtistId));
    button.addEventListener("click", () => onSelect(artist));

    const meta = document.createElement("span");
    meta.className = "artist-meta";

    const name = document.createElement("span");
    name.className = "artist-name";
    name.textContent = artist.name;
    meta.append(name);

    if (artist.genres.length > 0) {
      const genres = document.createElement("span");
      genres.className = "artist-genres";
      genres.textContent = artist.genres.slice(0, 3).join(", ");
      meta.append(genres);
    }

    const selectedTag = document.createElement("span");
    selectedTag.className = "artist-selected-tag";
    selectedTag.textContent = artist.id === selectedArtistId ? "Selected" : "";

    button.append(createArtistAvatar(artist), meta, selectedTag);
    item.append(button);
    list.append(item);
  }

  elements.artistsSection.replaceChildren(label, list);
  elements.artistsSection.removeAttribute("aria-busy");
  elements.artistsSection.hidden = false;
}

// Perbarui status pilihan di tempat agar fokus keyboard tetap berada di tombol yang ditekan.
export function updateSelectedArtistInList(selectedArtistId) {
  const buttons = elements.artistsSection.querySelectorAll(".artist-button");
  for (const button of buttons) {
    const isSelected = button.dataset.artistId === selectedArtistId;
    button.setAttribute("aria-pressed", String(isSelected));
    const tag = button.querySelector(".artist-selected-tag");
    if (tag) {
      tag.textContent = isSelected ? "Selected" : "";
    }
  }
}

function createAlbumPlaceholder() {
  const placeholder = document.createElement("div");
  placeholder.className = "album-cover-placeholder";
  placeholder.setAttribute("aria-hidden", "true");
  return placeholder;
}

function createAlbumCover(album) {
  const image = pickMediumImage(album.images);
  if (image && isSafeHttpsUrl(image.url)) {
    const img = document.createElement("img");
    img.className = "album-cover";
    img.src = image.url;
    img.alt = `Album cover for ${album.name}`;
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener(
      "error",
      () => img.replaceWith(createAlbumPlaceholder()),
      { once: true }
    );
    return img;
  }

  return createAlbumPlaceholder();
}

function createResultsHeader(artistName, subtitleText) {
  const header = document.createElement("div");
  header.className = "results-header";

  const title = document.createElement("h2");
  title.className = "section-title";
  title.textContent = artistName;

  const subtitle = document.createElement("p");
  subtitle.className = "results-subtitle";
  subtitle.textContent = subtitleText;

  header.append(title, subtitle);
  return header;
}

export function renderAlbumLoading(artist) {
  const header = createResultsHeader(artist.name, "Loading albums...");
  const subtitle = header.querySelector(".results-subtitle");
  if (subtitle) {
    subtitle.dataset.loadingStatus = "true";
  }

  const grid = document.createElement("div");
  grid.className = "album-grid";
  grid.setAttribute("aria-hidden", "true");

  for (let i = 0; i < 10; i += 1) {
    const item = document.createElement("div");
    item.className = "album-item";

    const cover = document.createElement("div");
    cover.className = "skeleton-cover";

    const titleLine = document.createElement("div");
    titleLine.className = "skeleton-line skeleton-album-title";

    const metaLine = document.createElement("div");
    metaLine.className = "skeleton-line skeleton-album-meta";

    item.append(cover, titleLine, metaLine);
    grid.append(item);
  }

  elements.albumsSection.replaceChildren(header, grid);
  elements.albumsSection.setAttribute("aria-busy", "true");
  elements.albumsSection.hidden = false;
}

export function updateAlbumLoadingProgress(loadedCount) {
  const status = elements.albumsSection.querySelector('[data-loading-status="true"]');
  if (status && loadedCount > 0) {
    status.textContent = `Loading albums... (${loadedCount} loaded)`;
  }
}

export function renderAlbumGrid(artist, albums) {
  const releaseLabel =
    albums.length === 1 ? "album or single" : "albums & singles";
  const header = createResultsHeader(
    artist.name,
    `${albums.length} ${releaseLabel}`
  );

  if (albums.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state glass";

    const title = document.createElement("p");
    title.className = "empty-title";
    title.textContent = "No albums or singles yet";

    const description = document.createElement("p");
    description.className = "empty-description";
    description.textContent =
      "This artist has no album or single releases on Spotify.";

    empty.append(title, description);
    elements.albumsSection.replaceChildren(header, empty);
    elements.albumsSection.removeAttribute("aria-busy");
    elements.albumsSection.hidden = false;
    return;
  }

  const grid = document.createElement("ul");
  grid.className = "album-grid";

  for (const album of albums) {
    const item = document.createElement("li");
    item.className = "album-item";

    const spotifyUrl = album.external_urls?.spotify;
    const hasLink = isSafeHttpsUrl(spotifyUrl);
    const card = document.createElement(hasLink ? "a" : "div");
    card.className = "album-card";

    if (hasLink) {
      card.href = spotifyUrl;
      card.target = "_blank";
      card.rel = "noopener noreferrer";
    }

    const title = document.createElement("p");
    title.className = "album-title";
    title.textContent = album.name;

    // release_date Spotify bisa hanya tahun (YYYY), jadi cukup ambil 4 karakter pertama.
    const year = album.release_date ? String(album.release_date).slice(0, 4) : "-";
    const trackWord = album.total_tracks === 1 ? "track" : "tracks";
    const meta = document.createElement("p");
    meta.className = "album-meta";
    meta.textContent = `${year} · ${album.total_tracks} ${trackWord}`;

    card.append(createAlbumCover(album), title, meta);

    if (hasLink) {
      const srHint = document.createElement("span");
      srHint.className = "sr-only";
      srHint.textContent = " (opens on Spotify in a new tab)";
      card.append(srHint);
    }

    item.append(card);
    grid.append(item);
  }

  elements.albumsSection.replaceChildren(header, grid);
  elements.albumsSection.removeAttribute("aria-busy");
  elements.albumsSection.hidden = false;
}

export function clearArtists() {
  elements.artistsSection.replaceChildren();
  elements.artistsSection.removeAttribute("aria-busy");
  elements.artistsSection.hidden = true;
}

export function clearAlbums() {
  elements.albumsSection.replaceChildren();
  elements.albumsSection.removeAttribute("aria-busy");
  elements.albumsSection.hidden = true;
}

export function resetSearchUi() {
  elements.artistInput.value = "";
  setSearchBusy(false);
  clearSearchFeedback();
  clearArtists();
  clearAlbums();
}

export function showLoading(message) {
  const banner = document.createElement("div");
  banner.className = "loading-banner glass";
  banner.setAttribute("role", "status");

  const label = document.createElement("p");
  label.className = "loading-label";
  label.textContent = message;

  const skeleton = document.createElement("div");
  skeleton.className = "skeleton-line";
  skeleton.setAttribute("aria-hidden", "true");

  banner.append(label, skeleton);
  elements.statusRegion.replaceChildren(banner);
}

export function showError(message, { onRetry, retryLabel = "Try again" } = {}) {
  const box = document.createElement("div");
  box.className = "error-box glass";
  box.setAttribute("role", "alert");

  const content = document.createElement("div");
  content.className = "error-content";

  const text = document.createElement("p");
  text.className = "error-message";
  text.textContent = message;

  content.append(createAlertIcon(), text);
  box.append(content);

  if (typeof onRetry === "function") {
    const retryBtn = document.createElement("button");
    retryBtn.type = "button";
    retryBtn.className = "btn btn-secondary btn-compact";
    retryBtn.textContent = retryLabel;
    retryBtn.addEventListener("click", onRetry);
    box.append(retryBtn);
  }

  elements.statusRegion.replaceChildren(box);
}

export function clearStatus() {
  elements.statusRegion.replaceChildren();
}
