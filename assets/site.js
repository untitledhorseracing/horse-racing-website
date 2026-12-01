(() => {
  const config = window.SITE_CONFIG || {};
  const path = window.location.pathname.split("/").pop() || "index.html";

  // Highlight the current page in the shared navigation.
  document.querySelectorAll(".site-nav a[data-page]").forEach((link) => {
    if (link.dataset.page === path) {
      link.classList.add("is-current");
      link.setAttribute("aria-current", "page");
    }
  });

  // Show the configured intro video, if one has been supplied.
  const videoSlot = document.querySelector("[data-video-slot]");
  if (videoSlot && config.INTRO_VIDEO_EMBED_URL) {
    const frame = document.createElement("iframe");
    frame.title = "Game introduction video";
    frame.loading = "lazy";
    frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    frame.src = config.INTRO_VIDEO_EMBED_URL;
    videoSlot.replaceChildren(frame);
    videoSlot.classList.add("has-video");
  }

  // The Play page loads the website-hosted game files.
  document.querySelectorAll("[data-game-frame]").forEach((frame) => {
    if (config.GAME_FILE) frame.src = config.GAME_FILE;
  });

  // Expand only the game viewport into browser fullscreen. Escape exits fullscreen.
  const gameContainer = document.querySelector("[data-game-container]");
  const fullscreenButton = document.querySelector("[data-game-fullscreen]");
  if (gameContainer && fullscreenButton) {
    const syncFullscreenButton = () => {
      const isFullscreen = document.fullscreenElement === gameContainer;
      fullscreenButton.textContent = isFullscreen ? "exit fullscreen" : "fullscreen";
      fullscreenButton.setAttribute("aria-label", isFullscreen ? "Exit fullscreen" : "View game fullscreen");
      fullscreenButton.setAttribute("aria-pressed", String(isFullscreen));
    };

    fullscreenButton.addEventListener("click", async () => {
      try {
        if (document.fullscreenElement === gameContainer) {
          await document.exitFullscreen();
        } else if (!document.fullscreenElement && gameContainer.requestFullscreen) {
          await gameContainer.requestFullscreen({ navigationUI: "hide" });
        }
      } catch (error) {
        console.error("Could not enter game fullscreen:", error);
      }
    });

    document.addEventListener("fullscreenchange", syncFullscreenButton);
    syncFullscreenButton();
  }

  // Download the complete packaged game ZIP from the published GitHub Release.
  const download = document.querySelector("[data-game-download]");
  if (download) {
    const downloadUrl = config.GAME_DOWNLOAD_URL || config.GAME_FILE;
    const ready = config.GAME_READY === true && Boolean(downloadUrl);

    if (ready) {
      download.href = downloadUrl;
      download.removeAttribute("download");
      download.removeAttribute("aria-disabled");
      download.classList.remove("is-disabled");
      download.querySelector(".button-label").textContent = "download game";

      const status = document.querySelector("[data-download-status]");
      if (status) status.textContent = config.GAME_SIZE_LABEL || "Game download ready";
    } else {
      download.href = "#game-file-not-added";
      download.setAttribute("aria-disabled", "true");
      download.classList.add("is-disabled");
      download.querySelector(".button-label").textContent = "game file not added yet";
      download.addEventListener("click", (event) => event.preventDefault());

      const status = document.querySelector("[data-download-status]");
      if (status) status.textContent = "Add the packaged game download to enable downloads.";
    }
  }

  // Mobile navigation toggle.
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const expanded = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("is-open", !expanded);
    });
  }
})();
