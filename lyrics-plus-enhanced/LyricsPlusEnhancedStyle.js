(function lyricsPlusEnhancedNativeStyle() {
  if (!window.Spicetify?.LocalStorage) {
    setTimeout(lyricsPlusEnhancedNativeStyle, 100);
    return;
  }

  const storage = Spicetify.LocalStorage;
  const initialisedKey = "lyricsPlusEnhancedNativeStyle:initialised";
  const styleKey = "lyricsPlusEnhancedNativeStyle:spotifyStyle";
  const whiteKey = "lyricsPlusEnhancedNativeStyle:whiteActiveLine";
  const root = document.documentElement;
  const styleClass = "lyrics-plus-enhanced-native-look";
  const whiteClass = "lyrics-plus-enhanced-white-active";

  if (storage.get(initialisedKey) !== "true") {
    storage.set("lyrics-plus-enhanced:visual:playbar-button", "true");
    storage.set("lyrics-plus-enhanced:provider:lrclib:on", "true");
    storage.set("lyrics-plus-enhanced:provider:lrcred:on", "true");
    storage.set("lyrics-plus-enhanced:provider:spotify:on", "true");
    storage.set("lyrics-plus-enhanced:provider:netease:on", "true");
    storage.set("lyrics-plus-enhanced:provider:local:on", "true");
    storage.set("lyrics-plus-enhanced:services-order", JSON.stringify(["lrclib", "lrcred", "spotify", "netease", "local", "genius"]));
    storage.set(initialisedKey, "true");
  }

  const css = document.createElement("style");
  css.id = "lyrics-plus-enhanced-native-look-style";
  css.textContent = `
    a[href="/lyrics-plus-enhanced"],
    a[href^="/lyrics-plus-enhanced?"],
    [data-id="/lyrics-plus-enhanced"],
    button[aria-label="Lyrics Plus"],
    [role="button"][aria-label="Lyrics Plus"],
    button:has(svg path[d^="m224.9832,74.42656"]),
    a:has(svg path[d^="m224.9832,74.42656"]),
    li:has(svg path[d^="m224.9832,74.42656"]) {
      display: none !important;
    }

    html.${styleClass} .lyrics-lyricsContainer-LyricsContainer {
      --lyrics-align-text: left !important;
      --lyrics-font-size: clamp(32px, 4.5vw, 48px) !important;
    }

    html.${styleClass} .lyrics-lyricsContainer-SyncedLyricsPage,
    html.${styleClass} .lyrics-lyricsContainer-UnsyncedLyricsPage {
      text-align: left !important;
      --lyrics-align-text: left !important;
      --lyrics-font-size: clamp(32px, 4.5vw, 48px) !important;
    }

    html.${styleClass} .lyrics-lyricsContainer-LyricsLine,
    html.${styleClass} .lyrics-versionSelector {
      margin-left: clamp(48px, 6.5vw, 88px) !important;
      margin-right: clamp(48px, 6.5vw, 88px) !important;
      text-align: left !important;
    }

    html.${styleClass} .lyrics-lyricsContainer-SyncedLyrics .lyrics-lyricsContainer-LyricsLine {
      transform-origin: left center !important;
      transition-timing-function: linear !important;
      transition-duration: var(--lyrics-line-slide-duration, 420ms) !important;
    }

    html.${styleClass} .lyrics-lyricsContainer-SyncedLyrics .lyrics-lyricsContainer-LyricsLine-active {
      color: var(--lyrics-color-active) !important;
      transform: translateY(calc(var(--position-index) * var(--lyrics-line-height) + var(--offset))) scale(1) !important;
    }

    html.${styleClass} .lyrics-lyricsContainer-UnsyncedLyricsPage .lyrics-lyricsContainer-LyricsLine {
      transition: color 220ms ease-out, opacity var(--lyrics-line-slide-duration, 220ms) ease-out;
    }

    html.${styleClass} .lyrics-lyricsContainer-UnsyncedLyricsPage .lyrics-lyricsContainer-LyricsLine-active {
      color: var(--lyrics-color-active) !important;
      animation: lyrics-plus-enhanced-plain-line-arrive var(--lyrics-line-slide-duration, 360ms) ease-out both;
    }

    html.${styleClass} .lyrics-lyricsContainer-LyricsLine.lyrics-lyricsContainer-LyricsLine-past {
      color: var(--lyrics-color-inactive) !important;
      opacity: 1 !important;
    }

    html.${whiteClass} .lyrics-lyricsContainer-LyricsLine-active,
    html.${whiteClass} .lyrics-lyricsContainer-Karaoke-WordActive {
      color: #fff !important;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.75), 0 0 6px rgba(0, 0, 0, 0.45);
    }

    html.${styleClass} .lyrics-lyricsContainer-LyricsLine:hover {
      text-decoration: none !important;
    }

    @keyframes lyrics-plus-enhanced-line-arrive {
      from {
        opacity: 0.42;
        transform: translateY(calc(var(--position-index) * var(--lyrics-line-height) + var(--offset) + 10px)) scale(0.985);
      }
      to {
        opacity: 1;
        transform: translateY(calc(var(--position-index) * var(--lyrics-line-height) + var(--offset))) scale(1);
      }
    }

    @keyframes lyrics-plus-enhanced-plain-line-arrive {
      from { opacity: 0.48; letter-spacing: -0.085em; }
      to { opacity: 1; letter-spacing: -0.04em; }
    }

    @media (prefers-reduced-motion: reduce) {
      html.${styleClass} .lyrics-lyricsContainer-LyricsLine-active {
        animation: none !important;
      }
      html.${styleClass} .lyrics-lyricsContainer-SyncedLyrics .lyrics-lyricsContainer-LyricsLine {
        transition-duration: 0.01ms !important;
      }
    }
  `;
  document.head.appendChild(css);

  let spotifyStyle = storage.get(styleKey) !== "false";
  let whiteActive = storage.get(whiteKey) !== "false";

  const applyAppearance = () => {
    root.classList.toggle(styleClass, spotifyStyle);
    root.classList.toggle(whiteClass, whiteActive);
  };

  applyAppearance();

  window.addEventListener("lyrics-plus-enhanced-native-style", (event) => {
    if (typeof event.detail?.spotifyStyle === "boolean") spotifyStyle = event.detail.spotifyStyle;
    if (typeof event.detail?.whiteActive === "boolean") whiteActive = event.detail.whiteActive;
    applyAppearance();
  });

  window.dispatchEvent(new CustomEvent("lyrics-plus-enhanced", {
    detail: {
      name: "playbar-button",
      value: storage.get("lyrics-plus-enhanced:visual:playbar-button") === "true",
    },
  }));
})();