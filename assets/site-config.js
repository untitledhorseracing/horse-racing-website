/*
  Release sync target: v.2.3.7b
  Website settings
  1. GAME_FILE is the game page used by the Play iframe.
  2. GAME_DOWNLOAD_URL points to the standalone HTML game download.
  3. Place the intro MP4 at media/intro.mp4, or change INTRO_VIDEO_FILE below.
*/
window.SITE_CONFIG = {
  GAME_READY: true,
  GAME_FILE: "game/index.html?v=20261203-v237b",
  GAME_DOWNLOAD_URL: "https://github.com/untitledhorseracing/horse-racing-website/releases/download/v.2.3.7b/v.2.3.7b.html",
  GAME_VERSION: "v.2.3.7b",
  GAME_SIZE_LABEL: "HTML download · 129.5 MB",
  DEFAULT_GAME_FORMAT: "html",
  GAME_DOWNLOADS: {
    html: {
      url: "https://github.com/untitledhorseracing/horse-racing-website/releases/download/v.2.3.7b/v.2.3.7b.html",
      sizeLabel: "HTML download · 129.5 MB",
      displayName: "HTML version",
      buttonLabel: "download HTML"
    },
    zip: {
      url: "https://github.com/untitledhorseracing/horse-racing-website/releases/download/v.2.3.7b/v.2.3.7b_web.zip",
      sizeLabel: "ZIP download · 100.7 MB",
      displayName: "ZIP version",
      buttonLabel: "download ZIP"
    }
  },
  INTRO_VIDEO_FILE: "media/intro.mp4"
};
