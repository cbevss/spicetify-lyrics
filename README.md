# Lyrics Plus Enhanced

An unofficial Spicetify custom app based on the built-in Lyrics Plus app. It keeps the familiar Spotify lyrics layout and adds a configurable active-line highlight, smooth scrolling, manual lyric browsing, and playback controls.

## Features

- Karaoke, synced and unsynced lyric modes.
- Provider fallback across Spotify, LRCLIB, lrc.red, Netease and local lyrics.
- Spotify-style lyric presentation, selectable lyric colors, white active-line toggle and blur control.
- Adjustable animation rate from 5 to 240 FPS, plus Unlimited (display refresh rate).
- Smooth line movement, manual scrolling and a Follow lyrics button.
- Lyrics cache and .lrc or .txt file loading.
- Optional Windows-wide play/pause, next and previous shortcuts through the included helper.

Lyrics availability depends on each provider’s catalog and network access; no source can guarantee lyrics for every track.

## Install

Marketplace lists custom apps, but they still need manual installation:

1. Download this repository as a ZIP.
2. Copy the lyrics-plus-enhanced folder into your Spicetify CustomApps folder. The command spicetify path -a root shows that folder.
3. Run these commands in PowerShell:

       spicetify config custom_apps lyrics-plus-enhanced
       spicetify apply

Keep the folder name lyrics-plus-enhanced; the route and settings use it.

## Optional global playback shortcuts on Windows

Spotify cannot receive custom shortcuts while another app is focused. The included helper registers Windows media shortcuts and communicates with Spotify through a loopback-only listener on 127.0.0.1:18765.

1. Open the lyrics-plus-enhanced\helpers folder.
2. Run install-global-hotkeys.ps1 from PowerShell. It copies the helper into your Spicetify config folder, adds a shortcut to your Windows Startup folder, and starts the helper for this session. It does not require administrator access.
3. Set the play/pause, next and previous keys in Lyrics Plus Enhanced settings.

The helper accepts requests only from Spotify’s desktop webview origin. To remove its automatic startup, delete Lyrics Plus Enhanced Global Hotkeys.lnk from your Windows Startup folder and delete LyricsPlusEnhancedGlobalHotkeys.ps1 from %APPDATA%\spicetify.

## Marketplace listing

For Marketplace indexing, publish this repository publicly on GitHub and add the spicetify-apps topic. Marketplace custom apps still require the manual install steps above.

## Credits and license

This is an unofficial fork of [Spicetify CLI Lyrics Plus](https://github.com/spicetify/cli/tree/main/CustomApps/lyrics-plus). The upstream app’s README credits Spotify UI code and the Netease, Kuroshiro, OpenCC, opencc-js, aromanize-js and traditional-or-simplified projects; see [NOTICE.md](NOTICE.md). The upstream CLI repository uses LGPL-2.1; the license text is included here. Spotify and Spicetify are trademarks of their respective owners.
