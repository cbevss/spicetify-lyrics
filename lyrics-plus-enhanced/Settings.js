const ButtonSVG = ({ icon, active = true, onClick }) => {
  return react.createElement(
    "button",
    {
      className: `switch${active ? "" : " disabled"}`,
      onClick,
    },
    react.createElement("svg", {
      width: 16,
      height: 16,
      viewBox: "0 0 16 16",
      fill: "currentColor",
      dangerouslySetInnerHTML: {
        __html: icon,
      },
    }),
  );
};

const SwapButton = ({ icon, disabled, onClick }) => {
  return react.createElement(
    "button",
    {
      className: "switch small",
      onClick,
      disabled,
    },
    react.createElement("svg", {
      width: 10,
      height: 10,
      viewBox: "0 0 16 16",
      fill: "currentColor",
      dangerouslySetInnerHTML: {
        __html: icon,
      },
    }),
  );
};

const CacheButton = () => {
  let lyrics = {};

  try {
    const localLyrics = JSON.parse(localStorage.getItem("lyrics-plus-enhanced:local-lyrics"));
    if (!localLyrics || typeof localLyrics !== "object") {
      throw "";
    }
    lyrics = localLyrics;
  } catch {
    lyrics = {};
  }

  const [count, setCount] = useState(Object.keys(lyrics).length);
  const text = count ? "Clear all cached lyrics" : "No cached lyrics";

  return react.createElement(
    "button",
    {
      className: "btn",
      onClick: () => {
        localStorage.removeItem("lyrics-plus-enhanced:local-lyrics");
        setCount(0);
      },
      disabled: !count,
    },
    text,
  );
};

const ConfigButton = ({ name, text, onChange = () => {} }) => {
  return react.createElement(
    "div",
    {
      className: "setting-row",
    },
    react.createElement(
      "label",
      {
        className: "col description",
      },
      name,
    ),
    react.createElement(
      "div",
      {
        className: "col action",
      },
      react.createElement(
        "button",
        {
          className: "btn",
          onClick: onChange,
        },
        text,
      ),
    ),
  );
};

const ConfigSlider = ({ name, defaultValue, onChange = () => {} }) => {
  const [active, setActive] = useState(defaultValue);

  useEffect(() => {
    setActive(defaultValue);
  }, [defaultValue]);

  const toggleState = useCallback(() => {
    const state = !active;
    setActive(state);
    onChange(state);
  }, [active]);

  return react.createElement(
    "div",
    {
      className: "setting-row",
    },
    react.createElement(
      "label",
      {
        className: "col description",
      },
      name,
    ),
    react.createElement(
      "div",
      {
        className: "col action",
      },
      react.createElement(ButtonSVG, {
        icon: Spicetify.SVGIcons.check,
        active,
        onClick: toggleState,
      }),
    ),
  );
};

const ConfigSelection = ({ name, defaultValue, options, onChange = () => {} }) => {
  const [value, setValue] = useState(defaultValue);

  const setValueCallback = useCallback(
    (event) => {
      let value = event.target.value;
      if (!Number.isNaN(Number(value))) {
        value = Number.parseInt(value);
      }
      setValue(value);
      onChange(value);
    },
    [value, options],
  );

  useEffect(() => {
    setValue(defaultValue);
  }, [defaultValue]);

  if (!Object.keys(options).length) return null;

  return react.createElement(
    "div",
    {
      className: "setting-row",
    },
    react.createElement(
      "label",
      {
        className: "col description",
      },
      name,
    ),
    react.createElement(
      "div",
      {
        className: "col action",
      },
      react.createElement(
        "select",
        {
          className: "main-dropDown-dropDown",
          value,
          onChange: setValueCallback,
        },
        Object.keys(options).map((item) =>
          react.createElement(
            "option",
            {
              value: item,
            },
            options[item],
          ),
        ),
      ),
    ),
  );
};

const ConfigRange = ({ name, defaultValue, min, max, step = 1, onChange = () => {} }) => {
  const [value, setValue] = useState(Number(defaultValue) || min);
  useEffect(() => setValue(Number(defaultValue) || min), [defaultValue]);
  return react.createElement(
    "div",
    { className: "setting-row" },
    react.createElement("label", { className: "col description" }, name),
    react.createElement(
      "div",
      { className: "col action lyrics-range-action" },
      react.createElement("input", {
        className: "lyrics-setting-range",
        type: "range",
        min,
        max,
        step,
        value,
        onChange: (event) => {
          const next = Number(event.target.value);
          setValue(next);
          onChange(next);
        },
      }),
      react.createElement("span", { className: "lyrics-setting-range-value" }, value),
    ),
  );
};

const ConfigFpsRange = ({ name, defaultValue, onChange = () => {} }) => {
  const toSliderValue = (storedValue) => {
    const fps = Number(storedValue);
    if (fps === 0) return 245;
    if (!Number.isFinite(fps) || fps < 5) return 30;
    return Math.min(240, Math.max(5, Math.round(fps / 5) * 5));
  };
  const [value, setValue] = useState(toSliderValue(defaultValue));
  useEffect(() => setValue(toSliderValue(defaultValue)), [defaultValue]);

  return react.createElement(
    "div",
    { className: "setting-row lyrics-fps-setting-row" },
    react.createElement("label", { className: "col description" }, name),
    react.createElement(
      "div",
      { className: "col action lyrics-range-action lyrics-fps-range-action" },
      react.createElement("input", {
        className: "lyrics-setting-range lyrics-fps-range",
        type: "range",
        min: 5,
        max: 245,
        step: 5,
        value,
        "aria-label": name,
        onChange: (event) => {
          const next = Number(event.target.value);
          setValue(next);
          onChange(next === 245 ? 0 : next);
        },
      }),
      react.createElement("span", { className: "lyrics-setting-range-value lyrics-fps-range-value" }, value === 245 ? "Unlimited" : String(value) + " FPS"),
    ),
  );
};
const LYRICS_COLOR_SWATCHES = [
  { name: "Black", value: "#000000" },
  { name: "White", value: "#FFFFFF" },
  { name: "Red", value: "#E53935" },
  { name: "Orange", value: "#FB8C00" },
  { name: "Yellow", value: "#FDD835" },
  { name: "Green", value: "#43A047" },
  { name: "Teal", value: "#00ACC1" },
  { name: "Blue", value: "#1E88E5" },
  { name: "Purple", value: "#8E24AA" },
  { name: "Pink", value: "#EC407A" },
];

const ConfigColor = ({ name, defaultValue, onChange = () => {} }) => {
  const [value, setValue] = useState(defaultValue);
  useEffect(() => setValue(defaultValue), [defaultValue]);
  return react.createElement(
    "div",
    { className: "setting-row lyrics-color-setting-row" },
    react.createElement("label", { className: "col description" }, name),
    react.createElement(
      "div",
      { className: "col action lyrics-color-palette" },
      LYRICS_COLOR_SWATCHES.map((color) =>
        react.createElement("button", {
          type: "button",
          className: `lyrics-color-swatch${String(value).toUpperCase() === color.value ? " selected" : ""}`,
          style: { "--swatch-color": color.value },
          title: color.name,
          "aria-label": `${color.name} lyrics color`,
          "aria-pressed": String(value).toUpperCase() === color.value,
          onClick: () => {
            setValue(color.value);
            onChange(color.value);
          },
        }),
      ),
    ),
  );
};

const ConfigInput = ({ name, defaultValue, onChange = () => {} }) => {
  const [value, setValue] = useState(defaultValue);

  const setValueCallback = useCallback(
    (event) => {
      const value = event.target.value;
      setValue(value);
      onChange(value);
    },
    [value],
  );

  return react.createElement(
    "div",
    {
      className: "setting-row",
    },
    react.createElement(
      "label",
      {
        className: "col description",
      },
      name,
    ),
    react.createElement(
      "div",
      {
        className: "col action",
      },
      react.createElement("input", {
        value,
        onChange: setValueCallback,
      }),
    ),
  );
};

const ConfigAdjust = ({ name, defaultValue, step, min, max, onChange = () => {} }) => {
  const [value, setValue] = useState(defaultValue);

  function adjust(dir) {
    let temp = value + dir * step;
    if (temp < min) {
      temp = min;
    } else if (temp > max) {
      temp = max;
    }
    setValue(temp);
    onChange(temp);
  }
  return react.createElement(
    "div",
    {
      className: "setting-row",
    },
    react.createElement(
      "label",
      {
        className: "col description",
      },
      name,
    ),
    react.createElement(
      "div",
      {
        className: "col action",
      },
      react.createElement(SwapButton, {
        icon: `<path d="M2 7h12v2H0z"/>`,
        onClick: () => adjust(-1),
        disabled: value === min,
      }),
      react.createElement(
        "p",
        {
          className: "adjust-value",
        },
        value,
      ),
      react.createElement(SwapButton, {
        icon: Spicetify.SVGIcons.plus2px,
        onClick: () => adjust(1),
        disabled: value === max,
      }),
    ),
  );
};

const ConfigHotkey = ({ name, defaultValue, onChange = () => {} }) => {
  const [value, setValue] = useState(defaultValue);
  const [trap] = useState(new Spicetify.Mousetrap());

  function record() {
    trap.handleKey = (character, modifiers, e) => {
      if (e.type === "keydown") {
        const sequence = [...new Set([...modifiers, character])];
        if (sequence.length === 1 && sequence[0] === "esc") {
          onChange("");
          setValue("");
          return;
        }
        setValue(sequence.join("+"));
      }
    };
  }

  function finishRecord() {
    trap.handleKey = () => {};
    onChange(value);
  }

  return react.createElement(
    "div",
    {
      className: "setting-row",
    },
    react.createElement(
      "label",
      {
        className: "col description",
      },
      name,
    ),
    react.createElement(
      "div",
      {
        className: "col action",
      },
      react.createElement("input", {
        value,
        onFocus: record,
        onBlur: finishRecord,
      }),
    ),
  );
};

const ServiceOption = ({ item, onToggle, onSwap, isFirst = false, isLast = false }) => {
  const [active, setActive] = useState(item.on);

  const toggleActive = useCallback(() => {
    if (item.name === "genius" && spotifyVersion >= "1.2.31") return;
    const state = !active;
    setActive(state);
    onToggle(item.name, state);
  }, [active]);

  return react.createElement(
    "div",
    null,
    react.createElement(
      "div",
      {
        className: "setting-row",
      },
      react.createElement(
        "h3",
        {
          className: "col description",
        },
        item.label || item.name,
      ),
      react.createElement(
        "div",
        {
          className: "col action",
        },
        item.name === "local" && react.createElement(CacheButton),
        react.createElement(SwapButton, {
          icon: Spicetify.SVGIcons["chart-up"],
          onClick: () => onSwap(item.name, -1),
          disabled: isFirst,
        }),
        react.createElement(SwapButton, {
          icon: Spicetify.SVGIcons["chart-down"],
          onClick: () => onSwap(item.name, 1),
          disabled: isLast,
        }),
        react.createElement(ButtonSVG, {
          icon: Spicetify.SVGIcons.check,
          active,
          onClick: toggleActive,
        }),
      ),
    ),
    react.createElement("span", {
      dangerouslySetInnerHTML: {
        __html: item.desc,
      },
    }),
  );
};

const ServiceList = ({ itemsList, onListChange = () => {}, onToggle = () => {} }) => {
  const [items, setItems] = useState(itemsList);
  const maxIndex = items.length - 1;

  const onSwap = useCallback(
    (name, direction) => {
      const curPos = items.findIndex((val) => val === name);
      const newPos = curPos + direction;
      [items[curPos], items[newPos]] = [items[newPos], items[curPos]];
      onListChange(items);
      setItems([...items]);
    },
    [items],
  );

  return items.map((key, index) => {
    const item = CONFIG.providers[key];
    item.name = key;
    return react.createElement(ServiceOption, {
      item,
      key,
      isFirst: index === 0,
      isLast: index === maxIndex,
      onSwap,
      onToggle,
    });
  });
};

const corsProxyTemplate = () => {
  const [proxyValue, setProxyValue] = react.useState(localStorage.getItem("spicetify:corsProxyTemplate") || "https://cors-proxy.spicetify.app/{url}");

  return react.createElement("input", {
    placeholder: "CORS Proxy Template",
    value: proxyValue,
    onChange: (event) => {
      const value = event.target.value;
      setProxyValue(value);

      if (value === "" || !value) return localStorage.removeItem("spicetify:corsProxyTemplate");
      localStorage.setItem("spicetify:corsProxyTemplate", value);
    },
  });
};

const OptionList = ({ type, items, onChange }) => {
  const [itemList, setItemList] = useState(items);
  const [, forceUpdate] = useState();

  useEffect(() => {
    if (!type) return;

    const eventListener = (event) => {
      if (event.detail?.type !== type) return;
      setItemList(event.detail.items);
    };
    document.addEventListener("lyrics-plus-enhanced", eventListener);

    return () => document.removeEventListener("lyrics-plus-enhanced", eventListener);
  }, []);

  return itemList.map((item) => {
    if (!item || (item.when && !item.when())) {
      return;
    }

    const onChangeItem = item.onChange || onChange;

    return react.createElement(
      "div",
      null,
      react.createElement(item.type, {
        ...item,
        name: item.desc,
        defaultValue: CONFIG.visual[item.key],
        onChange: (value) => {
          onChangeItem(item.key, value);
          forceUpdate({});
        },
      }),
      item.info &&
        react.createElement("span", {
          dangerouslySetInnerHTML: {
            __html: item.info,
          },
        }),
    );
  });
};

function getContrastingLyricsBackground(color) {
  const match = /^#([0-9a-f]{6})$/i.exec(color);
  if (!match) return "#121212";
  const hex = match[1];
  const channels = [0, 2, 4].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const luminance = channels
    .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))
    .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
  const contrast = (background) => {
    const level = background === "#F5F5F5" ? 0.956 : 0.006;
    return (Math.max(luminance, level) + 0.05) / (Math.min(luminance, level) + 0.05);
  };
  return contrast("#121212") >= contrast("#F5F5F5") ? "#121212" : "#F5F5F5";
}

const GLOBAL_HOTKEY_TOKEN = "lp-98af5bff107d49428b46294d872d69d6";
let globalHotkeySyncPending = false;

function syncGlobalPlaybackHotkeys(silent = false) {
  if (globalHotkeySyncPending) return;
  globalHotkeySyncPending = true;
  const payload = {
    play: CONFIG.visual["play-pause-key"] || "",
    next: CONFIG.visual["next-track-key"] || "",
    previous: CONFIG.visual["previous-track-key"] || "",
  };
  fetch(`http://127.0.0.1:18765/hotkeys?token=${GLOBAL_HOTKEY_TOKEN}`, {
    method: "POST",
    mode: "cors",
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify(payload),
  })
    .then((response) => response.json())
    .then((result) => {
      if (!silent && result.failed?.length) {
        Spicetify.showNotification(`Some global shortcuts could not be registered: ${result.failed.join(", ")}`, true);
      } else if (!silent) {
        Spicetify.showNotification("Global playback shortcuts updated");
      }
    })
    .catch(() => {
      if (!silent) Spicetify.showNotification("Global shortcut helper is not running", true);
    })
    .finally(() => {
      globalHotkeySyncPending = false;
    });
}

window.lyricsPlusEnhancedSyncGlobalPlaybackHotkeys = syncGlobalPlaybackHotkeys;

function openConfig() {
  syncGlobalPlaybackHotkeys(true);
  const actions = window.lyricsPlusEnhancedActions;
  const currentMode = actions?.getCurrentMode?.() || CONFIG.visual["lyrics-mode"] || "synced";
  CONFIG.visual["lyrics-mode"] = currentMode;
  const availableModes = actions?.getAvailableModes?.() || ["karaoke", "synced", "unsynced"];
  const modeOptions = {};
  for (const mode of availableModes) {
    if (["karaoke", "synced", "unsynced"].includes(mode)) {
      modeOptions[mode] = mode === "karaoke" ? "Karaoke" : mode === "synced" ? "Synced" : "Unsynced";
    }
  }
  if (!Object.keys(modeOptions).length) {
    modeOptions.synced = "Synced";
    CONFIG.visual["lyrics-mode"] = "synced";
  }

  const configContainer = react.createElement(
    "div",
    { id: `${APP_NAME}-config-container` },
    react.createElement("h2", null, "Lyrics"),
    react.createElement(OptionList, {
      items: [
        {
          desc: "Lyrics mode",
          key: "lyrics-mode",
          type: ConfigSelection,
          options: modeOptions,
          onChange: (_name, value) => {
            CONFIG.visual["lyrics-mode"] = value;
            localStorage.setItem(`${APP_NAME}:visual:lyrics-mode`, value);
            actions?.setMode?.(value);
          },
        },
        {
          desc: "Lyrics color",
          key: "lyrics-color",
          type: ConfigColor,
          onChange: (_name, value) => {
            const background = getContrastingLyricsBackground(value);
            CONFIG.visual["lyrics-color"] = value;
            CONFIG.visual["active-color"] = value;
            CONFIG.visual["inactive-color"] = value;
            CONFIG.visual["background-color"] = background;
            CONFIG.visual.colorful = false;
            for (const [key, stored] of Object.entries({
              "lyrics-color": value,
              "active-color": value,
              "inactive-color": value,
              "background-color": background,
              colorful: false,
            })) {
              localStorage.setItem(`${APP_NAME}:visual:${key}`, stored);
            }
            lyricContainerUpdate?.();
          },
        },
        {
          desc: "White current lyric",
          key: "white-active",
          type: ConfigSlider,
          onChange: (_name, value) => {
            CONFIG.visual["white-active"] = value;
            localStorage.setItem("lyricsPlusEnhancedNativeStyle:whiteActiveLine", String(value));
            document.documentElement.classList.toggle("lyrics-plus-enhanced-white-active", value);
            window.dispatchEvent(new CustomEvent("lyrics-plus-enhanced-native-style", { detail: { whiteActive: value } }));
          },
        },
        {
          desc: "Spotify-style lyrics and motion",
          key: "spotify-style",
          type: ConfigSlider,
          onChange: (_name, value) => {
            CONFIG.visual["spotify-style"] = value;
            localStorage.setItem("lyricsPlusEnhancedNativeStyle:spotifyStyle", String(value));
            document.documentElement.classList.toggle("lyrics-plus-enhanced-native-look", value);
            window.dispatchEvent(new CustomEvent("lyrics-plus-enhanced-native-style", { detail: { spotifyStyle: value } }));
          },
        },
        {
          desc: "Animation frame rate",
          key: "animation-fps",
          info: "Up to 240 FPS; Unlimited follows your display refresh rate.",
          type: ConfigFpsRange,
        },
        {
          desc: "Line slide speed",
          key: "line-slide-speed",
          info: "Higher values move to the next line faster.",
          type: ConfigRange,
          min: 1,
          max: 10,
          step: 1,
        },
        {
          desc: "Lines to keep above the current line",
          key: "lines-before",
          type: ConfigSelection,
          options: [0, 1, 2, 3, 4, 5, 6, 8, 10, 12],
        },
        {
          desc: "Lines to show after the current line",
          key: "lines-after",
          type: ConfigSelection,
          options: [0, 1, 2, 3, 4, 5, 6],
        },
        {
          desc: "Allow manual lyrics scrolling",
          key: "manual-scroll",
          type: ConfigSlider,
        },
        {
          desc: "Playbar button",
          key: "playbar-button",
          info: "Use the Lyrics Plus button in Spotify's bottom player bar.",
          type: ConfigSlider,
        },
        {
          desc: "Cache current lyrics",
          text: "Cache or uncache this song",
          type: ConfigButton,
          onChange: () => actions?.toggleCurrentCache?.(),
        },
        {
          desc: "Load lyrics from file",
          text: "Choose .lrc or .txt file",
          type: ConfigButton,
          onChange: () => actions?.loadLyricsFile?.(),
        },
      ],
      onChange: (name, value) => {
        CONFIG.visual[name] = value;
        localStorage.setItem(`${APP_NAME}:visual:${name}`, value);
        lyricContainerUpdate?.();
        window.dispatchEvent(new CustomEvent("lyrics-plus-enhanced", { detail: { type: "config", name, value } }));
      },
    }),
    react.createElement("h2", null, "Keyboard shortcuts"),
    react.createElement("p", { className: "lyrics-shortcut-note" }, "These playback keys work while Spotify is in the background. Use Ctrl, Alt, or Shift with the key."),
    react.createElement(OptionList, {
      items: [
        { desc: "Play or pause", key: "play-pause-key", type: ConfigHotkey },
        { desc: "Next track", key: "next-track-key", type: ConfigHotkey },
        { desc: "Previous track", key: "previous-track-key", type: ConfigHotkey },
        { desc: "Fullscreen", key: "fullscreen-key", type: ConfigHotkey },
      ],
      onChange: (name, value) => {
        CONFIG.visual[name] = value;
        localStorage.setItem(`${APP_NAME}:visual:${name}`, value);
        if (["play-pause-key", "next-track-key", "previous-track-key"].includes(name)) {
          window.lyricsPlusEnhancedSyncGlobalPlaybackHotkeys?.();
        }
        lyricContainerUpdate?.();
        window.dispatchEvent(new CustomEvent("lyrics-plus-enhanced", { detail: { type: "config", name, value } }));
      },
    }),
    react.createElement("h2", null, "Adjustments"),
    react.createElement(OptionList, {
      items: [
        {
          desc: "Font size",
          key: "font-size",
          type: ConfigAdjust,
          min: fontSizeLimit.min,
          max: fontSizeLimit.max,
          step: fontSizeLimit.step,
        },
        {
          desc: "Romanization font size",
          key: "romanization-font-size",
          type: ConfigAdjust,
          min: fontSizeLimit.min,
          max: fontSizeLimit.max,
          step: fontSizeLimit.step,
        },
        {
          desc: "Track delay",
          key: "delay",
          type: ConfigAdjust,
          min: -10000,
          max: 10000,
          step: 250,
        },
        {
          desc: "Global delay",
          key: "global-delay",
          info: "Offset (in ms) across all tracks.",
          type: ConfigAdjust,
          min: -10000,
          max: 10000,
          step: 250,
        },
        {
          desc: "Text alignment",
          key: "alignment",
          type: ConfigSelection,
          options: { left: "Left", center: "Center", right: "Right" },
        },
        {
          desc: "Compact synced lyrics",
          key: "synced-compact",
          type: ConfigSlider,
        },
        {
          desc: "Show performers",
          key: "show-performers",
          type: ConfigSlider,
        },
        {
          desc: "Dual Genius panel",
          key: "dual-genius",
          type: ConfigSlider,
        },
        {
          desc: "Remove blur from lyrics",
          key: "disable-blur",
          type: ConfigSlider,
        },
        {
          desc: "Noise overlay",
          key: "noise",
          type: ConfigSlider,
        },
        {
          desc: "Clear memory cache",
          text: "Clear memory cache",
          type: ConfigButton,
          onChange: () => reloadLyrics?.(),
        },
      ],
      onChange: (name, value) => {
        CONFIG.visual[name] = value;
        localStorage.setItem(`${APP_NAME}:visual:${name}`, value);
        if (["play-pause-key", "next-track-key", "previous-track-key"].includes(name)) {
          window.lyricsPlusEnhancedSyncGlobalPlaybackHotkeys?.();
        }
        if (name === "delay") {
          localStorage.setItem(`lyrics-delay:${Spicetify.Player.data.item.uri}`, value);
        }
        lyricContainerUpdate?.();
        window.dispatchEvent(new CustomEvent("lyrics-plus-enhanced", { detail: { type: "config", name, value } }));
      },
    }),
    react.createElement("h2", null, "Providers"),
    react.createElement(ServiceList, {
      itemsList: CONFIG.providersOrder,
      onListChange: (list) => {
        CONFIG.providersOrder = list;
        localStorage.setItem(`${APP_NAME}:services-order`, JSON.stringify(list));
        reloadLyrics?.();
      },
      onToggle: (name, value) => {
        CONFIG.providers[name].on = value;
        localStorage.setItem(`${APP_NAME}:provider:${name}:on`, value);
        reloadLyrics?.();
      },
    }),
    react.createElement("h2", null, "CORS Proxy Template"),
    react.createElement("span", {
      dangerouslySetInnerHTML: {
        __html: "Use this to bypass CORS restrictions. Replace the URL with your cors proxy server of your choice. <code>{url}</code> will be replaced with the request URL.",
      },
    }),
    react.createElement(corsProxyTemplate),
    react.createElement("span", {
      dangerouslySetInnerHTML: {
        __html: "Spotify will reload its webview after applying. Leave empty to restore default: <code>https://cors-proxy.spicetify.app/{url}</code>",
      },
    }),
  );

  Spicetify.PopupModal.display({ title: "Lyrics Plus", content: configContainer, isLarge: true });
}
