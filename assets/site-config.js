/*
  Website settings
  1. GAME_FILE is the game page used by the Play iframe.
  2. GAME_DOWNLOAD_URL points to the standalone HTML game download.
  3. Place the intro MP4 at media/intro.mp4, or change INTRO_VIDEO_FILE below.
*/
window.SITE_CONFIG = {
  GAME_READY: true,
  GAME_FILE: "game/index.html",
  GAME_DOWNLOAD_URL: "https://github.com/untitledhorseracing/horse-racing-website/releases/download/v.2.3.5_html/untitled-horse-racing-game.zip.html",
  GAME_VERSION: "v2.3.5",
  GAME_SIZE_LABEL: "HTML download · 129.3 MB",
  DEFAULT_GAME_FORMAT: "html",
  GAME_DOWNLOADS: {
    html: {
      url: "https://github.com/untitledhorseracing/horse-racing-website/releases/download/v.2.3.5_html/untitled-horse-racing-game.zip.html",
      sizeLabel: "HTML download · 129.3 MB",
      displayName: "HTML version",
      buttonLabel: "download HTML"
    },
    zip: {
      url: "https://github.com/untitledhorseracing/horse-racing-website/releases/download/v.2.3.5/untitled-horse-racing-game.zip",
      sizeLabel: "ZIP download · 101.2 MB",
      displayName: "ZIP version",
      buttonLabel: "download ZIP"
    }
  },
  INTRO_VIDEO_FILE: "media/intro.mp4"
};
