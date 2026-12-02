(() => {
  const config = window.SITE_CONFIG || {};
  const path = window.location.pathname.split("/").pop() || "index.html";

  // Give the horse favicon a fresh random hue on every page load.
  const faviconLink = document.querySelector('link[rel~="icon"]');
  if (faviconLink) {
    const faviconUrl = new URL(faviconLink.getAttribute("href"), document.baseURI).href;
    const faviconImage = new Image();
    faviconImage.onload = () => {
      try {
        const width = faviconImage.naturalWidth || faviconImage.width;
        const height = faviconImage.naturalHeight || faviconImage.height;
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        if (!context) return;
        const randomHue = Math.floor(Math.random() * 360);
        context.filter = `hue-rotate(${randomHue}deg) saturate(1.4)`;
        context.drawImage(faviconImage, 0, 0, width, height);
        context.filter = "none";
        faviconLink.href = canvas.toDataURL("image/png");
      } catch (error) {
        console.warn("Could not recolor the favicon:", error);
      }
    };
    faviconImage.src = faviconUrl;
  }

  // Highlight the current page in the shared navigation.
  document.querySelectorAll(".site-nav a[data-page]").forEach((link) => {
    if (link.dataset.page === path) {
      link.classList.add("is-current");
      link.setAttribute("aria-current", "page");
    }
  });

  // Build an always-visible MP4 player with controls positioned inside the frame.
  const videoSlot = document.querySelector("[data-video-slot]");
  if (videoSlot && config.INTRO_VIDEO_FILE) {
    const video = document.createElement("video");
    video.className = "video-main";
    video.title = "Game introduction video";
    video.autoplay = false;
    video.controls = false;
    video.playsInline = true;
    video.preload = "metadata";
    video.volume = 0.8;
    video.src = config.INTRO_VIDEO_FILE;

    const controls = document.createElement("div");
    controls.className = "video-controls";

    const seek = document.createElement("input");
    seek.className = "video-seek";
    seek.type = "range";
    seek.min = "0";
    seek.max = "1000";
    seek.step = "1";
    seek.value = "0";
    seek.setAttribute("aria-label", "Seek video");

    const row = document.createElement("div");
    row.className = "video-control-row";

    const playButton = document.createElement("button");
    playButton.className = "video-control-button";
    playButton.type = "button";
    playButton.textContent = "▶";
    playButton.setAttribute("aria-label", "Play video");

    const time = document.createElement("span");
    time.className = "video-time";
    time.textContent = "0:00 / 0:00";

    const spacer = document.createElement("span");
    spacer.className = "video-control-spacer";

    const muteButton = document.createElement("button");
    muteButton.className = "video-control-button";
    muteButton.type = "button";
    muteButton.textContent = "🔊";
    muteButton.setAttribute("aria-label", "Mute video");

    const volume = document.createElement("input");
    volume.className = "video-volume";
    volume.type = "range";
    volume.min = "0";
    volume.max = "1";
    volume.step = "0.05";
    volume.value = "0.8";
    volume.setAttribute("aria-label", "Volume");

    const fullscreenButton = document.createElement("button");
    fullscreenButton.className = "video-control-button";
    fullscreenButton.type = "button";
    fullscreenButton.textContent = "⛶";
    fullscreenButton.setAttribute("aria-label", "Fullscreen");

    const formatTime = (value) => {
      if (!Number.isFinite(value)) return "0:00";
      const seconds = Math.floor(value);
      const minutes = Math.floor(seconds / 60);
      return minutes + ":" + String(seconds % 60).padStart(2, "0");
    };

    const updateTime = () => {
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      time.textContent = formatTime(video.currentTime) + " / " + formatTime(duration);
      seek.value = duration > 0 ? String(Math.round((video.currentTime / duration) * 1000)) : "0";
    };

    const updatePlayButton = () => {
      const playing = !video.paused && !video.ended;
      playButton.textContent = playing ? "Ⅱ" : "▶";
      playButton.setAttribute("aria-label", playing ? "Pause video" : "Play video");
    };

    playButton.addEventListener("click", () => {
      if (video.paused) video.play().catch(() => {});
      else video.pause();
    });
    video.addEventListener("click", () => {
      if (video.paused) video.play().catch(() => {});
      else video.pause();
    });
    video.addEventListener("play", updatePlayButton);
    video.addEventListener("pause", updatePlayButton);
    video.addEventListener("ended", updatePlayButton);
    video.addEventListener("loadedmetadata", updateTime);
    video.addEventListener("durationchange", updateTime);
    video.addEventListener("timeupdate", updateTime);

    seek.addEventListener("input", () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        video.currentTime = (Number(seek.value) / 1000) * video.duration;
      }
    });
    muteButton.addEventListener("click", () => {
      video.muted = !video.muted;
      muteButton.textContent = video.muted || video.volume === 0 ? "🔇" : "🔊";
      muteButton.setAttribute("aria-label", video.muted ? "Unmute video" : "Mute video");
    });
    volume.addEventListener("input", () => {
      video.volume = Number(volume.value);
      video.muted = video.volume === 0;
      muteButton.textContent = video.muted ? "🔇" : "🔊";
      muteButton.setAttribute("aria-label", video.muted ? "Unmute video" : "Mute video");
    });
    fullscreenButton.addEventListener("click", async () => {
      try {
        if (document.fullscreenElement === videoSlot) await document.exitFullscreen();
        else if (videoSlot.requestFullscreen) await videoSlot.requestFullscreen();
      } catch (error) {
        console.error("Could not enter video fullscreen:", error);
      }
    });
    document.addEventListener("fullscreenchange", () => {
      const active = document.fullscreenElement === videoSlot;
      fullscreenButton.textContent = active ? "⛶" : "⛶";
      fullscreenButton.setAttribute("aria-label", active ? "Exit fullscreen" : "Fullscreen");
    });

    row.append(playButton, time, spacer, muteButton, volume, fullscreenButton);
    controls.append(seek, row);
    videoSlot.replaceChildren(video, controls);
    videoSlot.classList.add("has-video");
    updatePlayButton();
    updateTime();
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

  // Download the selected HTML or ZIP release.
  const download = document.querySelector("[data-game-download]");
  if (download) {
    const picker = document.querySelector("[data-download-format-picker]");
    const formatToggle = document.querySelector("[data-download-format-toggle]");
    const formatMenu = document.querySelector("[data-download-format-menu]");
    const currentFormat = document.querySelector("[data-download-format-current]");
    const formatOptions = Array.from(document.querySelectorAll("[data-download-format]"));
    const status = document.querySelector("[data-download-status]");
    const formatMap = config.GAME_DOWNLOADS || {};
    const ready = config.GAME_READY === true;
    let selectedFormat = String(config.DEFAULT_GAME_FORMAT || "html").toLowerCase();

    const closeFormatMenu = () => {
      if (!formatMenu || !formatToggle) return;
      formatMenu.hidden = true;
      formatToggle.setAttribute("aria-expanded", "false");
    };

    const applyFormat = (formatName) => {
      const format = formatMap[formatName];
      const fallbackUrl = formatName === "html" ? config.GAME_DOWNLOAD_URL : "";
      const url = format && format.url ? format.url : fallbackUrl;
      if (!ready || !url) {
        download.href = "#game-file-not-added";
        download.setAttribute("aria-disabled", "true");
        download.classList.add("is-disabled");
        download.querySelector(".button-label").textContent = "game file not added yet";
        if (status) status.textContent = "This download format is not available.";
        return;
      }

      selectedFormat = formatName;
      download.href = url;
      download.removeAttribute("download");
      download.removeAttribute("aria-disabled");
      download.classList.remove("is-disabled");
      download.querySelector(".button-label").textContent =
        (format && format.buttonLabel) || "download " + formatName.toUpperCase();

      if (status) {
        status.textContent = (format && format.sizeLabel) ||
          (formatName === "html" ? config.GAME_SIZE_LABEL : "Download ready");
      }
      if (currentFormat) {
        currentFormat.textContent = (format && format.displayName) ||
          formatName.toUpperCase() + " version";
      }
      formatOptions.forEach((option) => {
        const selected = option.dataset.downloadFormat === selectedFormat;
        option.classList.toggle("is-selected", selected);
        option.setAttribute("aria-pressed", String(selected));
      });
    };

    if (formatToggle && formatMenu && picker) {
      formatToggle.addEventListener("click", () => {
        const opening = formatMenu.hidden;
        formatMenu.hidden = !opening;
        formatToggle.setAttribute("aria-expanded", String(opening));
      });
      formatOptions.forEach((option) => {
        option.addEventListener("click", () => {
          applyFormat(String(option.dataset.downloadFormat || "html").toLowerCase());
          closeFormatMenu();
          formatToggle.focus();
        });
      });
      document.addEventListener("click", (event) => {
        if (!picker.contains(event.target)) closeFormatMenu();
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && formatMenu && !formatMenu.hidden) {
          closeFormatMenu();
          formatToggle.focus();
        }
      });
    }

    if (ready) {
      applyFormat(selectedFormat);
    } else {
      download.href = "#game-file-not-added";
      download.setAttribute("aria-disabled", "true");
      download.classList.add("is-disabled");
      download.querySelector(".button-label").textContent = "game file not added yet";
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
