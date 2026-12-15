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
 * Top bar wand (edit mode, site administrators): colour, gradient or picture of the top navigation bar and its text
 * colour, with a live preview and a contrast check. Shown in the bar itself, before the user menu.
 *
 * @module     theme_flexium/margins/NavbarWand
 * @copyright  2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { fetchOne } from "@moodle/lms/core/ajax";
import BackgroundPicker, {
  ColourInput,
  contrastRatio,
  cssImage,
  isColour,
  isLightColour,
  parseGradient,
  showPreview,
  usePalette
} from "@moodle/lms/theme_flexium/home/Background";
const SCOPE = 'html:not([data-bs-theme="dark"]) .navbar.fixed-top';
const DEFAULT_TEXT = "#1d2125";
const activeCss = /* @__PURE__ */ __name((text, activebg, activetext) => {
  const background = activebg || (text ? `color-mix(in srgb, ${text} 18%, transparent)` : "");
  const colour = activetext || text;
  const rules = (background ? `background-color: ${background} !important; ` : "") + (colour ? `color: ${colour} !important; ` : "");
  return rules ? `${SCOPE} .mds-nav-pill:hover, ${SCOPE} .mds-nav-pill:focus-visible, ${SCOPE} .mds-nav-pill--selected { ${rules}}
` : "";
}, "activeCss");
const navbarCss = /* @__PURE__ */ __name(({ background, text, activebg, activetext }, palette) => {
  const image = cssImage(background, palette);
  let css = "";
  if (isColour(background)) {
    css = `${SCOPE} { background-color: ${background} !important; border-bottom-color: transparent; }
`;
  } else if (image) {
    css = `${SCOPE} { background-image: ${image} !important; background-size: cover; background-position: center; border-bottom-color: transparent; }
`;
  }
  if (text) {
    css += `${SCOPE}, ${SCOPE} .nav-link, ${SCOPE} .navbar-brand, ${SCOPE} .btn, ${SCOPE} .icon, ${SCOPE} .usermenu .login a, ${SCOPE} .mds-nav-pill:not(.mds-nav-pill--selected), ${SCOPE} .mds-switch-label { color: ${text} !important; }
`;
  }
  return css + activeCss(text, activebg, activetext);
}, "navbarCss");
const backgroundColours = /* @__PURE__ */ __name((background) => {
  if (isColour(background)) {
    return [background];
  }
  const gradient = parseGradient(background);
  return gradient ? [gradient.from, gradient.to] : [];
}, "backgroundColours");
const textContrast = /* @__PURE__ */ __name(({ background, text }) => {
  const colours = backgroundColours(background);
  if (!colours.length) {
    return { contrast: null, suggested: "#ffffff" };
  }
  const textcolour = text || DEFAULT_TEXT;
  return {
    contrast: Math.min(...colours.map((colour) => contrastRatio(textcolour, colour))),
    suggested: colours.every((colour) => isLightColour(colour)) ? DEFAULT_TEXT : "#ffffff"
  };
}, "textContrast");
function NavbarWand({
  background,
  text,
  activebg,
  activetext,
  palette: savedpalette,
  upload,
  strings
}) {
  const initial = { background, text, activebg, activetext };
  const id = useId();
  const str = /* @__PURE__ */ __name((key, a = "") => (strings[key] ?? key).replace("{$a}", a), "str");
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [palette, setPalette] = usePalette(savedpalette);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("idle");
  const [slot, setSlot] = useState(null);
  useEffect(() => {
    const usernav = document.getElementById("usernavigation");
    if (!usernav) {
      return void 0;
    }
    const element = document.createElement("div");
    element.className = "flexium-navbarwand d-flex align-items-center me-2";
    usernav.prepend(element);
    setSlot(element);
    return () => element.remove();
  }, []);
  const dirty = JSON.stringify(saved) !== JSON.stringify(draft);
  const changed = JSON.stringify(draft) !== JSON.stringify(initial);
  useEffect(() => {
    if (!changed) {
      return void 0;
    }
    return showPreview("flexium-navbar-preview", "theme-flexium-navbar", navbarCss(draft, palette));
  }, [draft, palette, changed]);
  const change = /* @__PURE__ */ __name((next) => {
    setDraft({ ...draft, ...next });
    setStatus("idle");
  }, "change");
  const save = /* @__PURE__ */ __name(() => {
    setStatus("saving");
    fetchOne({ methodname: "theme_flexium_save_navbar_style", args: draft }).then((result) => {
      setSaved(result);
      setDraft(result);
      setStatus("saved");
      return result;
    }).catch(() => setStatus("error"));
  }, "save");
  const { contrast, suggested } = textContrast(draft);
  const picture = draft.background !== "" && !isColour(draft.background) && !parseGradient(draft.background);
  const panel = open && /* @__PURE__ */ jsxDEV(
    "section",
    {
      id: `${id}-panel`,
      className: "flexium-marginspanel flexium-marginspanel--navbar",
      "aria-labelledby": `${id}-title`,
      children: [
        /* @__PURE__ */ jsxDEV("div", { className: "flexium-marginspanel__header", children: [
          /* @__PURE__ */ jsxDEV("h2", { id: `${id}-title`, className: "h6 m-0", children: [
            /* @__PURE__ */ jsxDEV("i", { className: "fa fa-window-maximize me-2", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
              lineNumber: 192,
              columnNumber: 21
            }, this),
            str("navbar_title")
          ] }, void 0, true, {
            fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
            lineNumber: 191,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: "btn-close",
              "aria-label": str("editor_closepanel"),
              onClick: () => setOpen(false)
            },
            void 0,
            false,
            {
              fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
              lineNumber: 194,
              columnNumber: 17
            },
            this
          )
        ] }, void 0, true, {
          fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
          lineNumber: 190,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "flexium-marginspanel__help", children: str("navbar_help") }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
          lineNumber: 197,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "flexium-marginspanel__label mb-1", children: str("navbar_background") }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
          lineNumber: 199,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(
          BackgroundPicker,
          {
            value: draft.background,
            onChange: (value) => change({ background: value }),
            palette,
            label: str("navbar_background"),
            strings,
            colour: true,
            upload,
            onPaletteChange: setPalette,
            help: false
          },
          void 0,
          false,
          {
            fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
            lineNumber: 200,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV("p", { className: "flexium-feature__help", children: str("navbar_picturesize") }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
          lineNumber: 203,
          columnNumber: 13
        }, this),
        draft.background !== "" && /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-link btn-sm p-0 mb-2", onClick: () => change({ background: "" }), children: [
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-rotate-left me-1", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
            lineNumber: 206,
            columnNumber: 21
          }, this),
          str("navbar_default")
        ] }, void 0, true, {
          fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
          lineNumber: 205,
          columnNumber: 17
        }, this),
        /* @__PURE__ */ jsxDEV("label", { htmlFor: `${id}-text`, className: "flexium-marginspanel__label d-block mt-2", children: str("navbar_text") }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
          lineNumber: 210,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(ColourInput, { id: `${id}-text`, value: draft.text, onChange: (value) => change({ text: value }), strings }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
          lineNumber: 211,
          columnNumber: 13
        }, this),
        contrast !== null && contrast < 4.5 && /* @__PURE__ */ jsxDEV("div", { className: "alert alert-warning py-2 px-3 mt-2 mb-0 small", role: "alert", children: [
          str("navbar_contrast", contrast.toFixed(1)),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: "btn btn-link btn-sm p-0 ms-1 align-baseline",
              onClick: () => change({ text: suggested }),
              children: str("navbar_suggest")
            },
            void 0,
            false,
            {
              fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
              lineNumber: 215,
              columnNumber: 21
            },
            this
          )
        ] }, void 0, true, {
          fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
          lineNumber: 213,
          columnNumber: 17
        }, this),
        picture && /* @__PURE__ */ jsxDEV("p", { className: "flexium-feature__help mt-2", children: str("navbar_picturetext") }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
          lineNumber: 219,
          columnNumber: 25
        }, this),
        /* @__PURE__ */ jsxDEV("fieldset", { className: "mt-3", children: [
          /* @__PURE__ */ jsxDEV("legend", { className: "flexium-marginspanel__label mb-1", children: str("navbar_active") }, void 0, false, {
            fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
            lineNumber: 222,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "flexium-feature__help", children: str("navbar_activehelp") }, void 0, false, {
            fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
            lineNumber: 223,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV("label", { htmlFor: `${id}-activebg`, className: "small d-block", children: str("navbar_activebg") }, void 0, false, {
            fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
            lineNumber: 224,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV(
            ColourInput,
            {
              id: `${id}-activebg`,
              value: draft.activebg,
              onChange: (value) => change({ activebg: value }),
              strings
            },
            void 0,
            false,
            {
              fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
              lineNumber: 225,
              columnNumber: 17
            },
            this
          ),
          /* @__PURE__ */ jsxDEV("label", { htmlFor: `${id}-activetext`, className: "small d-block mt-2", children: str("navbar_activetext") }, void 0, false, {
            fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
            lineNumber: 227,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV(
            ColourInput,
            {
              id: `${id}-activetext`,
              value: draft.activetext,
              onChange: (value) => change({ activetext: value }),
              strings
            },
            void 0,
            false,
            {
              fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
              lineNumber: 228,
              columnNumber: 17
            },
            this
          )
        ] }, void 0, true, {
          fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
          lineNumber: 221,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: `flexium-marginspanel__actions${dirty ? " is-dirty" : ""}`, children: [
          /* @__PURE__ */ jsxDEV("span", { role: "status", className: "flexium-marginspanel__status", children: [
            status === "saving" && str("editor_saving"),
            status === "saved" && !dirty && str("editor_saved"),
            status === "error" && str("editor_error"),
            status !== "saving" && dirty && str("editor_unsaved")
          ] }, void 0, true, {
            fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
            lineNumber: 233,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: "btn btn-sm btn-outline-secondary",
              disabled: !dirty || status === "saving",
              onClick: () => {
                setDraft(saved);
                setStatus("idle");
              },
              children: str("editor_reset")
            },
            void 0,
            false,
            {
              fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
              lineNumber: 239,
              columnNumber: 17
            },
            this
          ),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: `btn btn-sm ${dirty ? "btn-danger" : "btn-primary"}`,
              disabled: !dirty || status === "saving",
              onClick: save,
              children: str("editor_save")
            },
            void 0,
            false,
            {
              fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
              lineNumber: 244,
              columnNumber: 17
            },
            this
          )
        ] }, void 0, true, {
          fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
          lineNumber: 232,
          columnNumber: 13
        }, this)
      ]
    },
    void 0,
    true,
    {
      fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
      lineNumber: 188,
      columnNumber: 9
    },
    this
  );
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    slot && createPortal(
      /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: "btn btn-primary btn-sm rounded-pill flexium-navbarwand__btn",
          "aria-expanded": open,
          "aria-controls": `${id}-panel`,
          title: str("navbar_title"),
          onClick: () => setOpen(!open),
          children: [
            /* @__PURE__ */ jsxDEV("i", { className: "fa fa-wand-magic-sparkles me-1", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
              lineNumber: 257,
              columnNumber: 21
            }, this),
            str("navbar_wand")
          ]
        },
        void 0,
        true,
        {
          fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
          lineNumber: 254,
          columnNumber: 17
        },
        this
      ),
      slot
    ),
    panel
  ] }, void 0, true, {
    fileName: "public/theme/flexium/js/esm/src/margins/NavbarWand.tsx",
    lineNumber: 252,
    columnNumber: 9
  }, this);
}
__name(NavbarWand, "NavbarWand");
export {
  NavbarWand as default
};
//# sourceMappingURL=NavbarWand.dev.js.map
