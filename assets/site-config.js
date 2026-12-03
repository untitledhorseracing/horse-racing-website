/*
  Website settings
  1. GAME_FILE is the game page used by the Play iframe.
  2. GAME_DOWNLOAD_URL points to the standalone HTML game download.
  3. Place the intro MP4 at media/intro.mp4, or change INTRO_VIDEO_FILE below.
*/
window.SITE_CONFIG = {
  GAME_READY: true,
  GAME_FILE: "game/index.html?v=20261202-v237a",
  GAME_DOWNLOAD_URL: "https://github.com/untitledhorseracing/horse-racing-website/releases/download/v.2.3.7_accounts/v2.3.7a.html",
  GAME_VERSION: "v.2.3.7a",
  GAME_SIZE_LABEL: "HTML download · 119.9 MB",
  DEFAULT_GAME_FORMAT: "html",
  GAME_DOWNLOADS: {
    html: {
      url: "https://github.com/untitledhorseracing/horse-racing-website/releases/download/v.2.3.7_accounts/v2.3.7a.html",
      sizeLabel: "HTML download · 119.9 MB",
      displayName: "HTML version",
      buttonLabel: "download HTML"
    },
    zip: {
      url: "https://github.com/untitledhorseracing/horse-racing-website/releases/download/v.2.3.7_accounts/v.2.3.7a-web.zip",
      sizeLabel: "ZIP download · 93.2 MB",
      displayName: "ZIP version",
      buttonLabel: "download ZIP"
    }
  },
  INTRO_VIDEO_FILE: "media/intro.mp4"
};
