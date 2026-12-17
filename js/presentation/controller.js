import { SpotifyApiError } from "../application/errors.js";
import { applyCustomBackground, clearCustomBackground as clearBackgroundView } from "./background.js";
import {
  clearAlbums,
  clearArtists,
  clearSearchFeedback,
  clearStatus,
  renderAlbumGrid,
  renderAlbumLoading,
  renderArtistEmpty,
  renderArtistList,
  renderArtistLoading,
  renderAuthState,
  renderHeaderActions,
  resetSearchUi,
  setSearchBusy,
  showError,
  showLoading,
  showSearchFeedback,
  updateAlbumLoadingProgress,
  updateSelectedArtistInList,
} from "./ui.js";

export function startController({ auth, catalog, background }) {
  const {
    getValidAccessToken,
    handleAuthCallback,
    isLoggedIn,
    loginWithSpotify,
    logout,
  } = auth;
  const { getArtistAlbums, searchArtists } = catalog;
  const {
    clearCustomBackground: clearBackgroundStorage,
    restoreSavedBackground,
    saveCustomBackgroundFromFile,
  } = background;

  const loginButton = document.getElementById("login-button");
  const searchForm = document.getElementById("search-form");
  const artistInput = document.getElementById("artist-input");
  const bgFileInput = document.getElementById("bg-file-input");

  let isLoggingIn = false;
  let isSearching = false;
  let hasCustomBg = false;
  let currentArtists = [];
  let loadedArtistId = null;
  let albumAbortController = null;

  function cancelAlbumLoad() {
    if (albumAbortController) {
      albumAbortController.abort();
      albumAbortController = null;
    }
  }

  function syncAuthUi() {
    const loggedIn = isLoggedIn();
    renderHeaderActions({
      loggedIn,
      hasCustomBg,
      onLogin: startLogin,
      onLogout: handleLogout,
      onChooseBg: handleChooseBg,
      onResetBg: handleResetBg,
    });
    renderAuthState({ loggedIn });
  }

  function handleChooseBg() {
    bgFileInput.click();
  }

  async function handleBgFileChange(event) {
    const file = event.target.files?.[0];
    // Kosongkan value agar memilih file dengan nama yang sama tetap memicu event change.
    event.target.value = "";
    if (!file) {
      return;
    }

    clearStatus();
    try {
      const dataUrl = await saveCustomBackgroundFromFile(file);
      applyCustomBackground(dataUrl);
      hasCustomBg = true;
      syncAuthUi();
    } catch (error) {
      showError(error.message || "Could not apply the selected background image.");
    }
  }

  function handleResetBg() {
    clearBackgroundStorage();
    clearBackgroundView();
    hasCustomBg = false;
    clearStatus();
    syncAuthUi();
  }

  async function startLogin() {
    if (isLoggingIn) {
      return;
    }
    isLoggingIn = true;
    clearStatus();
    try {
      await loginWithSpotify();
    } catch (error) {
      isLoggingIn = false;
      showError(error.message || "Could not start Spotify login.");
    }
  }

  function handleLogout() {
    cancelAlbumLoad();
    logout();
    currentArtists = [];
    loadedArtistId = null;
    isSearching = false;
    resetSearchUi();
    clearStatus();
    syncAuthUi();
  }

  function handleApiFailure(error, fallbackMessage, onRetry) {
    if (error instanceof SpotifyApiError && error.code === "UNAUTHORIZED") {
      cancelAlbumLoad();
      logout();
      currentArtists = [];
      loadedArtistId = null;
      resetSearchUi();
      syncAuthUi();
      showError(error.message, {
        onRetry: startLogin,
        retryLabel: "Log in again",
      });
      return;
    }

    const message =
      error instanceof SpotifyApiError ? error.message : fallbackMessage;
    showError(message, { onRetry, retryLabel: "Try again" });
  }

  async function loadArtistAlbums(artist) {
    // Batalkan request pagination sebelumnya jika user cepat berpindah ke artis lain.
    cancelAlbumLoad();
    loadedArtistId = null;
    const controller = new AbortController();
    albumAbortController = controller;

    clearStatus();
    renderAlbumLoading(artist);

    try {
      const albums = await getArtistAlbums(artist.id, {
        signal: controller.signal,
        onProgress: (count) => {
          if (!controller.signal.aborted) {
            updateAlbumLoadingProgress(count);
          }
        },
      });

      if (controller.signal.aborted) {
        return;
      }

      loadedArtistId = artist.id;
      renderAlbumGrid(artist, albums);
    } catch (error) {
      if (error?.name === "AbortError") {
        return;
      }
      loadedArtistId = null;
      clearAlbums();
      handleApiFailure(
        error,
        "Something went wrong while loading albums. Please try again.",
        () => loadArtistAlbums(artist)
      );
    } finally {
      if (albumAbortController === controller) {
        albumAbortController = null;
      }
    }
  }

  function handleSelectArtist(artist) {
    if (loadedArtistId === artist.id && !albumAbortController) {
      return;
    }
    if (currentArtists.length > 1) {
      updateSelectedArtistInList(artist.id);
    }
    loadArtistAlbums(artist);
  }

  async function runArtistSearch(query) {
    if (isSearching) {
      return;
    }

    cancelAlbumLoad();
    isSearching = true;
    currentArtists = [];
    loadedArtistId = null;
    clearSearchFeedback();
    clearStatus();
    clearAlbums();
    setSearchBusy(true);
    renderArtistLoading();

    try {
      const artists = await searchArtists(query);
      currentArtists = artists;

      if (artists.length === 0) {
        renderArtistEmpty();
        return;
      }

      if (artists.length === 1) {
        clearArtists();
        handleSelectArtist(artists[0]);
        return;
      }

      renderArtistList(artists, { onSelect: handleSelectArtist });
    } catch (error) {
      clearArtists();
      handleApiFailure(
        error,
        "Something went wrong while searching for artists. Please try again.",
        () => runArtistSearch(query)
      );
    } finally {
      isSearching = false;
      setSearchBusy(false);
    }
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    const query = artistInput.value.trim();

    if (!query) {
      showSearchFeedback("Enter an artist name first.");
      artistInput.focus();
      return;
    }

    runArtistSearch(query);
  }

  async function init() {
    hasCustomBg = applyCustomBackground(restoreSavedBackground());

    const params = new URLSearchParams(window.location.search);

    if (params.has("code")) {
      showLoading("Finishing Spotify login...");
    }

    const callbackResult = await handleAuthCallback();
    if (callbackResult.handled) {
      if (callbackResult.ok) {
        clearStatus();
      } else {
        showError(callbackResult.error, {
          onRetry: startLogin,
          retryLabel: "Try again",
        });
      }
      syncAuthUi();
      return;
    }

    // Perbarui token secara otomatis saat halaman dibuka ulang dengan sesi yang kedaluwarsa.
    if (isLoggedIn()) {
      try {
        const token = await getValidAccessToken();
        if (!token) {
          showError("Your Spotify session has expired. Please log in again.", {
            onRetry: startLogin,
            retryLabel: "Log in again",
          });
        }
      } catch {
        showError(
          "Connection failed while refreshing your Spotify session. Check your internet connection and try again.",
          { onRetry: init, retryLabel: "Try again" }
        );
      }
    }

    syncAuthUi();
  }

  loginButton.addEventListener("click", startLogin);
  searchForm.addEventListener("submit", handleSearchSubmit);
  artistInput.addEventListener("input", clearSearchFeedback);
  bgFileInput.addEventListener("change", handleBgFileChange);
  init();
}
