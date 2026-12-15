var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/*
 * This file is part of Moodle - http://moodle.org/
 *
 * Moodle is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * Moodle is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with Moodle.  If not, see <http://www.gnu.org/licenses/>.
 *
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Backgrounds of the coloured bands (hero, call to action, catalogue header, footer): the default headers, pictures
 * uploaded by site administrators, or a colour. See \theme_flexium\local\backgrounds.
 *
 * @module     theme_flexium/home/Background
 * @copyright  2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useId, useRef, useState } from "react";
import { deleteBackground, uploadBackground } from "@moodle/lms/theme_flexium/catalog/repository";
const str = /* @__PURE__ */ __name((strings, key, a = "") => (strings[key] ?? key).replace("{$a}", a), "str");
const PALETTE_EVENT = "flexium:palette";
function usePalette(initial) {
  const [palette, setPalette] = useState(initial);
  useEffect(() => {
    const listener = /* @__PURE__ */ __name((event) => {
      const { key, url } = event.detail;
      setPalette((current) => {
        const next = { ...current };
        if (url) {
          next[key] = url;
        } else {
          delete next[key];
        }
        return next;
      });
    }, "listener");
    document.addEventListener(PALETTE_EVENT, listener);
    return () => document.removeEventListener(PALETTE_EVENT, listener);
  }, []);
  return [palette, setPalette];
}
__name(usePalette, "usePalette");
const showPreview = /* @__PURE__ */ __name((id, serverid, css) => {
  const server = document.getElementById(serverid);
  if (server) {
    server.disabled = true;
  }
  const style = document.createElement("style");
  style.id = id;
  style.textContent = css;
  document.body.appendChild(style);
  return () => {
    style.remove();
    if (server) {
      server.disabled = false;
    }
  };
}, "showPreview");
const DEFAULT_COLOUR = "#0f6cbf";
const isColour = /* @__PURE__ */ __name((value) => /^#[0-9a-f]{6}$/i.test(value), "isColour");
const parseGradient = /* @__PURE__ */ __name((value) => {
  const match = /^grad:(\d{1,3}):(#[0-9a-f]{6}):(#[0-9a-f]{6})$/i.exec(value);
  if (!match || Number(match[1]) > 315 || Number(match[1]) % 45 !== 0) {
    return null;
  }
  return { angle: Number(match[1]), from: match[2].toLowerCase(), to: match[3].toLowerCase() };
}, "parseGradient");
const gradientValue = /* @__PURE__ */ __name(({ angle, from, to }) => `grad:${angle}:${from}:${to}`, "gradientValue");
const gradientCss = /* @__PURE__ */ __name(({ angle, from, to }) => `linear-gradient(${angle}deg, ${from}, ${to})`, "gradientCss");
const cssImage = /* @__PURE__ */ __name((value, palette) => {
  const gradient = parseGradient(value);
  if (gradient) {
    return gradientCss(gradient);
  }
  return palette[value] ? `url("${palette[value]}")` : null;
}, "cssImage");
const COLOURS = [
  "#0f6cbf",
  "#003865",
  "#5b92e5",
  "#0dcaf0",
  "#20c997",
  "#198754",
  "#ffc107",
  "#fd7e14",
  "#dc3545",
  "#d63384",
  "#6f42c1",
  "#1d2125",
  "#495057",
  "#adb5bd",
  "#f1f3f5",
  "#ffffff"
];
const GRADIENTS = [
  "grad:135:#0f6cbf:#20c997",
  "grad:135:#003865:#5b92e5",
  "grad:135:#6f42c1:#d63384",
  "grad:90:#fd7e14:#dc3545",
  "grad:45:#198754:#ffc107",
  "grad:180:#0dcaf0:#0f6cbf",
  "grad:135:#1d2125:#495057",
  "grad:180:#ffffff:#dee2e6"
];
const DIRECTIONS = {
  "0": "\u2191",
  "45": "\u2197",
  "90": "\u2192",
  "135": "\u2198",
  "180": "\u2193",
  "225": "\u2199",
  "270": "\u2190",
  "315": "\u2196"
};
const luminance = /* @__PURE__ */ __name((hex) => {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}, "luminance");
const contrastRatio = /* @__PURE__ */ __name((a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}, "contrastRatio");
const isLightColour = /* @__PURE__ */ __name((hex) => {
  const light = luminance(hex);
  return (light + 0.05) / 0.05 > 1.05 / (light + 0.05);
}, "isLightColour");
const PICTURE_SHADE = "linear-gradient(rgba(0, 0, 0, .55), rgba(0, 0, 0, .55))";
const bandBackground = /* @__PURE__ */ __name((value, palette) => {
  if (isColour(value)) {
    return { style: { backgroundColor: value }, light: isLightColour(value) };
  }
  const gradient = parseGradient(value);
  if (gradient) {
    const average = (luminance(gradient.from) + luminance(gradient.to)) / 2;
    return { style: { backgroundImage: gradientCss(gradient) }, light: (average + 0.05) / 0.05 > 1.05 / (average + 0.05) };
  }
  const image = palette[value];
  if (!image) {
    return { style: {}, light: false };
  }
  const shade = /^[1-6]$/.test(value) ? "" : `${PICTURE_SHADE}, `;
  return { style: { backgroundImage: `${shade}url("${image}")` }, light: false };
}, "bandBackground");
function BackgroundPicker({
  value,
  onChange,
  palette,
  label,
  strings,
  colour = false,
  upload,
  onPaletteChange,
  help = colour
}) {
  const id = useId();
  const [status, setStatus] = useState({ state: "idle" });
  const manage = Boolean(upload && onPaletteChange);
  const add = /* @__PURE__ */ __name((file) => {
    if (!file || !upload || !onPaletteChange) {
      return;
    }
    setStatus({ state: "busy" });
    uploadBackground(file, upload).then(({ key, url }) => {
      onPaletteChange({ ...palette, [key]: url });
      document.dispatchEvent(new CustomEvent(PALETTE_EVENT, { detail: { key, url } }));
      onChange(key);
      setStatus({ state: "done" });
      return key;
    }).catch((error) => setStatus({ state: "error", message: error.message }));
  }, "add");
  const remove = /* @__PURE__ */ __name((key) => {
    if (!onPaletteChange || !window.confirm(str(strings, "background_delete_confirm"))) {
      return;
    }
    deleteBackground(key).then(() => {
      const next = { ...palette };
      delete next[key];
      onPaletteChange(next);
      document.dispatchEvent(new CustomEvent(PALETTE_EVENT, { detail: { key } }));
      return key;
    }).catch((error) => setStatus({ state: "error", message: error.message }));
  }, "remove");
  return /* @__PURE__ */ jsxDEV("div", { className: "flexium-background", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "flexium-feature__swatches", role: "radiogroup", "aria-label": label, children: Object.entries(palette).map(([key, url]) => /* @__PURE__ */ jsxDEV("span", { className: "flexium-background__item", children: [
      /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": value === key,
          "aria-label": key,
          className: `flexium-feature__swatch${value === key ? " is-active" : ""}`,
          style: { backgroundImage: `url("${url}")` },
          onClick: () => onChange(key)
        },
        void 0,
        false,
        {
          fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
          lineNumber: 301,
          columnNumber: 25
        },
        this
      ),
      manage && key.startsWith("img") && /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: "flexium-background__delete",
          "aria-label": str(strings, "background_delete"),
          title: str(strings, "background_delete"),
          onClick: () => remove(key),
          children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
            lineNumber: 308,
            columnNumber: 33
          }, this)
        },
        void 0,
        false,
        {
          fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
          lineNumber: 305,
          columnNumber: 29
        },
        this
      )
    ] }, key, true, {
      fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
      lineNumber: 300,
      columnNumber: 21
    }, this)) }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
      lineNumber: 298,
      columnNumber: 13
    }, this),
    colour && /* @__PURE__ */ jsxDEV(ColourEditor, { id: `${id}-colour`, value, onChange, strings }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
      lineNumber: 314,
      columnNumber: 24
    }, this),
    manage && /* @__PURE__ */ jsxDEV("div", { className: "flexium-feature__upload", children: [
      /* @__PURE__ */ jsxDEV("label", { htmlFor: id, className: `btn btn-sm btn-outline-primary${status.state === "busy" ? " disabled" : ""}`, children: [
        /* @__PURE__ */ jsxDEV("i", { className: "fa fa-upload me-1", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
          lineNumber: 318,
          columnNumber: 25
        }, this),
        str(strings, status.state === "busy" ? "background_uploading" : "background_upload")
      ] }, void 0, true, {
        fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
        lineNumber: 317,
        columnNumber: 21
      }, this),
      /* @__PURE__ */ jsxDEV(
        "input",
        {
          id,
          type: "file",
          className: "visually-hidden",
          accept: "image/jpeg,image/png,image/gif,image/webp",
          disabled: status.state === "busy",
          onChange: (event) => {
            add(event.target.files?.[0]);
            event.target.value = "";
          }
        },
        void 0,
        false,
        {
          fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
          lineNumber: 321,
          columnNumber: 21
        },
        this
      ),
      /* @__PURE__ */ jsxDEV("span", { role: "status", className: "flexium-feature__uploadstatus", children: [
        status.state === "done" && str(strings, "background_uploaded"),
        status.state === "error" && str(strings, "background_uploaderror", status.message ?? "")
      ] }, void 0, true, {
        fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
        lineNumber: 327,
        columnNumber: 21
      }, this)
    ] }, void 0, true, {
      fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
      lineNumber: 316,
      columnNumber: 17
    }, this),
    onPaletteChange && !upload && /* @__PURE__ */ jsxDEV("p", { className: "flexium-feature__help", children: str(strings, "image_noupload") }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
      lineNumber: 333,
      columnNumber: 44
    }, this),
    help && /* @__PURE__ */ jsxDEV("p", { className: "flexium-feature__help", children: str(strings, "background_help") }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
      lineNumber: 334,
      columnNumber: 22
    }, this)
  ] }, void 0, true, {
    fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
    lineNumber: 297,
    columnNumber: 9
  }, this);
}
__name(BackgroundPicker, "BackgroundPicker");
const hexToHsv = /* @__PURE__ */ __name((hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  let hue = 0;
  if (delta && max === r) {
    hue = (g - b) / delta % 6;
  } else if (delta && max === g) {
    hue = (b - r) / delta + 2;
  } else if (delta) {
    hue = (r - g) / delta + 4;
  }
  return [(hue * 60 + 360) % 360, max ? delta / max : 0, max];
}, "hexToHsv");
const hsvToHex = /* @__PURE__ */ __name(([hue, saturation, value]) => {
  const channel = /* @__PURE__ */ __name((n) => {
    const k = (n + hue / 60) % 6;
    const level = value - value * saturation * Math.max(0, Math.min(k, 4 - k, 1));
    return Math.round(level * 255).toString(16).padStart(2, "0");
  }, "channel");
  return `#${channel(5)}${channel(3)}${channel(1)}`;
}, "hsvToHex");
const hexToRgb = /* @__PURE__ */ __name((hex) => [1, 3, 5].map((i) => String(parseInt(hex.slice(i, i + 2), 16))), "hexToRgb");
const clamp = /* @__PURE__ */ __name((n) => Math.min(1, Math.max(0, n)), "clamp");
function ColourPicker({ value, onChange, label, strings }) {
  const colour = isColour(value) ? value.toLowerCase() : DEFAULT_COLOUR;
  const [hsv, setHsv] = useState(() => hexToHsv(colour));
  const [text, setText] = useState(colour);
  const [format, setFormat] = useState("hex");
  const [rgb, setRgb] = useState(() => hexToRgb(colour));
  const area = useRef(null);
  useEffect(() => {
    if (hsvToHex(hsv) !== colour) {
      const next = hexToHsv(colour);
      setHsv(next[1] && next[2] ? next : [hsv[0], next[1], next[2]]);
    }
    setText(colour);
    setRgb(hexToRgb(colour));
  }, [colour]);
  const update = /* @__PURE__ */ __name((next) => {
    setHsv(next);
    onChange(hsvToHex(next));
  }, "update");
  const pick = /* @__PURE__ */ __name((event) => {
    const box = area.current?.getBoundingClientRect();
    if (box) {
      const saturation = clamp((event.clientX - box.left) / box.width);
      update([hsv[0], saturation, 1 - clamp((event.clientY - box.top) / box.height)]);
    }
  }, "pick");
  const keys = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
  const EyeDropper = window.EyeDropper;
  return /* @__PURE__ */ jsxDEV("div", { className: "flexium-colourpicker", children: [
    /* @__PURE__ */ jsxDEV(
      "div",
      {
        ref: area,
        className: "flexium-colourpicker__area",
        role: "slider",
        tabIndex: 0,
        "aria-label": label,
        "aria-valuetext": colour,
        style: { backgroundColor: hsvToHex([hsv[0], 1, 1]) },
        onPointerDown: (event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          pick(event);
        },
        onPointerMove: (event) => event.buttons && pick(event),
        onKeyDown: (event) => {
          const step = keys[event.key];
          if (step) {
            event.preventDefault();
            update([hsv[0], clamp(hsv[1] + step[0] * 0.05), clamp(hsv[2] + step[1] * 0.05)]);
          }
        },
        children: /* @__PURE__ */ jsxDEV(
          "span",
          {
            className: "flexium-colourpicker__handle",
            style: { left: `${hsv[1] * 100}%`, top: `${(1 - hsv[2]) * 100}%`, backgroundColor: colour }
          },
          void 0,
          false,
          {
            fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
            lineNumber: 436,
            columnNumber: 17
          },
          this
        )
      },
      void 0,
      false,
      {
        fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
        lineNumber: 421,
        columnNumber: 13
      },
      this
    ),
    /* @__PURE__ */ jsxDEV("div", { className: "flexium-colourpicker__row", children: [
      EyeDropper && /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: "btn btn-sm btn-outline-secondary",
          title: str(strings, "background_eyedropper"),
          "aria-label": str(strings, "background_eyedropper"),
          onClick: () => {
            new EyeDropper().open().then((result) => onChange(result.sRGBHex.toLowerCase())).catch(() => null);
          },
          children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-eye-dropper", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
            lineNumber: 446,
            columnNumber: 25
          }, this)
        },
        void 0,
        false,
        {
          fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
          lineNumber: 441,
          columnNumber: 21
        },
        this
      ),
      /* @__PURE__ */ jsxDEV("span", { className: "flexium-colourpicker__preview", style: { backgroundColor: colour } }, void 0, false, {
        fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
        lineNumber: 449,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV(
        "input",
        {
          type: "range",
          className: "flexium-colourpicker__hue",
          min: 0,
          max: 359,
          value: Math.round(hsv[0]),
          "aria-label": `${label}: ${str(strings, "background_hue")}`,
          onChange: (event) => update([Number(event.target.value), hsv[1], hsv[2]])
        },
        void 0,
        false,
        {
          fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
          lineNumber: 450,
          columnNumber: 17
        },
        this
      )
    ] }, void 0, true, {
      fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
      lineNumber: 439,
      columnNumber: 13
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "flexium-colourpicker__value", children: [
      format === "hex" ? /* @__PURE__ */ jsxDEV(
        "input",
        {
          type: "text",
          className: "form-control form-control-sm flexium-colourpicker__hex",
          value: text,
          maxLength: 7,
          spellCheck: false,
          "aria-label": `${label}: HEX`,
          onChange: (event) => {
            const typed = event.target.value.trim();
            const hex = (typed.startsWith("#") ? typed : `#${typed}`).toLowerCase();
            setText(typed);
            if (isColour(hex)) {
              onChange(hex);
            }
          },
          onBlur: () => setText(colour)
        },
        void 0,
        false,
        {
          fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
          lineNumber: 456,
          columnNumber: 21
        },
        this
      ) : /* @__PURE__ */ jsxDEV("div", { className: "flexium-colourpicker__rgb", children: rgb.map((channel, index) => /* @__PURE__ */ jsxDEV(
        "input",
        {
          type: "number",
          min: 0,
          max: 255,
          inputMode: "numeric",
          className: "form-control form-control-sm",
          value: channel,
          "aria-label": `${label}: ${"RGB"[index]}`,
          onChange: (event) => {
            const next = [...rgb];
            next[index] = event.target.value;
            setRgb(next);
            const numbers = next.map(Number);
            if (next.every((item) => item !== "") && numbers.every((item) => Number.isInteger(item) && item >= 0 && item <= 255)) {
              onChange(`#${numbers.map((item) => item.toString(16).padStart(2, "0")).join("")}`);
            }
          },
          onBlur: () => setRgb(hexToRgb(colour))
        },
        "RGB"[index],
        false,
        {
          fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
          lineNumber: 470,
          columnNumber: 29
        },
        this
      )) }, void 0, false, {
        fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
        lineNumber: 468,
        columnNumber: 21
      }, this),
      /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: "btn btn-sm btn-link flexium-colourpicker__format",
          title: str(strings, "background_format"),
          "aria-label": str(strings, "background_format"),
          onClick: () => setFormat(format === "hex" ? "rgb" : "hex"),
          children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-arrows-up-down", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
            lineNumber: 490,
            columnNumber: 21
          }, this)
        },
        void 0,
        false,
        {
          fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
          lineNumber: 487,
          columnNumber: 17
        },
        this
      )
    ] }, void 0, true, {
      fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
      lineNumber: 454,
      columnNumber: 13
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "flexium-colourpicker__labels", "aria-hidden": "true", children: format === "hex" ? /* @__PURE__ */ jsxDEV("span", { children: "HEX" }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
      lineNumber: 494,
      columnNumber: 37
    }, this) : ["R", "G", "B"].map((letter) => /* @__PURE__ */ jsxDEV("span", { children: letter }, letter, false, {
      fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
      lineNumber: 494,
      columnNumber: 86
    }, this)) }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
      lineNumber: 493,
      columnNumber: 13
    }, this)
  ] }, void 0, true, {
    fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
    lineNumber: 420,
    columnNumber: 9
  }, this);
}
__name(ColourPicker, "ColourPicker");
function ColourEditor({ id, value, onChange, strings }) {
  const gradient = parseGradient(value);
  const [mode, setMode] = useState(gradient ? "gradient" : "solid");
  const [stop, setStop] = useState("from");
  const solid = isColour(value) ? value : gradient?.from ?? DEFAULT_COLOUR;
  const current = gradient ?? { angle: 135, from: solid, to: COLOURS[4] };
  const setGradient = /* @__PURE__ */ __name((change) => onChange(gradientValue({ ...current, ...change })), "setGradient");
  useEffect(() => {
    if (parseGradient(value)) {
      setMode("gradient");
    } else if (isColour(value)) {
      setMode("solid");
    }
  }, [value]);
  return /* @__PURE__ */ jsxDEV("div", { id, className: "flexium-colouredit", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "flexium-colouredit__header", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "flexium-colouredit__title", children: [
        /* @__PURE__ */ jsxDEV("i", { className: "fa fa-palette me-1", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
          lineNumber: 531,
          columnNumber: 21
        }, this),
        str(strings, "background_colour")
      ] }, void 0, true, {
        fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
        lineNumber: 530,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "btn-group btn-group-sm", role: "group", children: ["solid", "gradient"].map((key) => /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          "aria-pressed": mode === key,
          className: `btn ${mode === key ? "btn-primary" : "btn-outline-primary"}`,
          onClick: () => {
            setMode(key);
            onChange(key === "solid" ? solid : gradientValue(current));
          },
          children: [
            /* @__PURE__ */ jsxDEV("span", { className: "flexium-colourpicker__dot", "aria-hidden": "true", style: key === "solid" ? { backgroundColor: solid } : { backgroundImage: cssImage(gradientValue(current), {}) ?? void 0 } }, void 0, false, {
              fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
              lineNumber: 541,
              columnNumber: 29
            }, this),
            str(strings, `background_${key}`)
          ]
        },
        key,
        true,
        {
          fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
          lineNumber: 535,
          columnNumber: 25
        },
        this
      )) }, void 0, false, {
        fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
        lineNumber: 533,
        columnNumber: 17
      }, this)
    ] }, void 0, true, {
      fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
      lineNumber: 529,
      columnNumber: 13
    }, this),
    mode === "solid" ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flexium-colouredit__grid", role: "radiogroup", "aria-label": str(strings, "background_solid"), children: COLOURS.map((colour) => /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": value === colour,
          "aria-label": colour,
          title: colour,
          style: { backgroundColor: colour },
          className: `flexium-colouredit__chip${value === colour ? " is-active" : ""}`,
          onClick: () => onChange(colour)
        },
        colour,
        false,
        {
          fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
          lineNumber: 553,
          columnNumber: 29
        },
        this
      )) }, void 0, false, {
        fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
        lineNumber: 551,
        columnNumber: 21
      }, this),
      /* @__PURE__ */ jsxDEV(ColourPicker, { value: solid, onChange, label: str(strings, "background_own"), strings }, void 0, false, {
        fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
        lineNumber: 559,
        columnNumber: 21
      }, this)
    ] }, void 0, true, {
      fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
      lineNumber: 550,
      columnNumber: 17
    }, this) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
      /* @__PURE__ */ jsxDEV(
        "div",
        {
          className: "flexium-colouredit__grid",
          role: "radiogroup",
          "aria-label": str(strings, "background_gradient"),
          children: GRADIENTS.map((item) => /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              role: "radio",
              "aria-checked": value === item,
              "aria-label": item,
              style: { backgroundImage: cssImage(item, {}) ?? void 0 },
              className: `flexium-colouredit__chip${value === item ? " is-active" : ""}`,
              onClick: () => onChange(item)
            },
            item,
            false,
            {
              fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
              lineNumber: 566,
              columnNumber: 29
            },
            this
          ))
        },
        void 0,
        false,
        {
          fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
          lineNumber: 563,
          columnNumber: 21
        },
        this
      ),
      /* @__PURE__ */ jsxDEV("div", { className: "flexium-colouredit__gradient", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "btn-group btn-group-sm", role: "group", children: ["from", "to"].map((key) => /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            "aria-pressed": stop === key,
            className: `btn ${stop === key ? "btn-secondary" : "btn-outline-secondary"}`,
            onClick: () => setStop(key),
            children: [
              /* @__PURE__ */ jsxDEV("span", { className: "flexium-colourpicker__dot", style: { backgroundColor: current[key] } }, void 0, false, {
                fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
                lineNumber: 578,
                columnNumber: 37
              }, this),
              str(strings, `background_${key}`)
            ]
          },
          key,
          true,
          {
            fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
            lineNumber: 575,
            columnNumber: 33
          },
          this
        )) }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
          lineNumber: 573,
          columnNumber: 25
        }, this),
        /* @__PURE__ */ jsxDEV(
          "select",
          {
            className: "form-select form-select-sm w-auto",
            value: current.angle,
            "aria-label": str(strings, "background_direction"),
            title: str(strings, "background_direction"),
            onChange: (event) => setGradient({ angle: Number(event.target.value) }),
            children: Object.entries(DIRECTIONS).map(([angle, arrow]) => (
              // U+FE0E: the arrow as text, not as an emoji.
              /* @__PURE__ */ jsxDEV("option", { value: angle, children: `${arrow}\uFE0E ${angle}\xB0` }, angle, false, {
                fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
                lineNumber: 588,
                columnNumber: 33
              }, this)
            ))
          },
          void 0,
          false,
          {
            fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
            lineNumber: 583,
            columnNumber: 25
          },
          this
        )
      ] }, void 0, true, {
        fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
        lineNumber: 572,
        columnNumber: 21
      }, this),
      /* @__PURE__ */ jsxDEV(
        ColourPicker,
        {
          value: current[stop],
          onChange: (hex) => setGradient({ [stop]: hex }),
          label: str(strings, `background_${stop}`),
          strings
        },
        void 0,
        false,
        {
          fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
          lineNumber: 592,
          columnNumber: 21
        },
        this
      )
    ] }, void 0, true, {
      fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
      lineNumber: 562,
      columnNumber: 17
    }, this)
  ] }, void 0, true, {
    fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
    lineNumber: 528,
    columnNumber: 9
  }, this);
}
__name(ColourEditor, "ColourEditor");
function ColourInput({ id, value, onChange, strings }) {
  const chosen = isColour(value) ? value : "";
  return /* @__PURE__ */ jsxDEV("div", { className: "flexium-colourinput", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "flexium-colouredit__grid w-100", role: "radiogroup", "aria-label": str(strings, "background_solid"), children: COLOURS.map((colour) => /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        role: "radio",
        "aria-checked": chosen === colour,
        "aria-label": colour,
        title: colour,
        style: { backgroundColor: colour },
        className: `flexium-colouredit__chip${chosen === colour ? " is-active" : ""}`,
        onClick: () => onChange(colour)
      },
      colour,
      false,
      {
        fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
        lineNumber: 616,
        columnNumber: 21
      },
      this
    )) }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
      lineNumber: 614,
      columnNumber: 13
    }, this),
    /* @__PURE__ */ jsxDEV("div", { id, className: "w-100", children: /* @__PURE__ */ jsxDEV(
      ColourPicker,
      {
        value: chosen || DEFAULT_COLOUR,
        onChange,
        label: str(strings, "background_own"),
        strings
      },
      void 0,
      false,
      {
        fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
        lineNumber: 623,
        columnNumber: 17
      },
      this
    ) }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
      lineNumber: 622,
      columnNumber: 13
    }, this),
    chosen ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-sm btn-link", onClick: () => onChange(""), children: str(strings, "background_themecolour") }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
      lineNumber: 628,
      columnNumber: 21
    }, this) : /* @__PURE__ */ jsxDEV("span", { className: "flexium-colourinput__none", children: str(strings, "background_themecolour") }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
      lineNumber: 632,
      columnNumber: 19
    }, this)
  ] }, void 0, true, {
    fileName: "public/theme/flexium/js/esm/src/home/Background.tsx",
    lineNumber: 613,
    columnNumber: 9
  }, this);
}
__name(ColourInput, "ColourInput");
export {
  ColourInput,
  ColourPicker,
  bandBackground,
  contrastRatio,
  cssImage,
  BackgroundPicker as default,
  gradientValue,
  isColour,
  isLightColour,
  parseGradient,
  showPreview,
  usePalette
};
//# sourceMappingURL=Background.dev.js.map
