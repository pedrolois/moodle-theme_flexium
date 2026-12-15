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
 * Help button wand (edit mode, site administrators): shows or hides Moodle's "?" footer button, at the bottom right of
 * every page, and sets its background and icon colours, with a live preview. Next to the button itself.
 *
 * Shown or hidden is the footer setting "Moodle's footer button": the footer editor hears about saved changes through
 * the "flexium:moodlebutton" event, so it does not save the old value back.
 *
 * @module     theme_flexium/margins/HelpButtonWand
 * @copyright  2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useId, useState } from "react";
import { fetchOne } from "@moodle/lms/core/ajax";
import { ColourInput, contrastRatio, showPreview } from "@moodle/lms/theme_flexium/home/Background";
const DEFAULT_BACKGROUND = "#ced4da";
const DEFAULT_COLOUR = "#1d2125";
const buttonCss = /* @__PURE__ */ __name(({ background, colour }) => {
  const rules = (background ? `background-color: ${background} !important; ` : "") + (colour ? `color: ${colour} !important; ` : "");
  return rules ? `#page-footer .btn-footer-popover { ${rules}}` : "";
}, "buttonCss");
const showButton = /* @__PURE__ */ __name((show) => document.body.classList.toggle("flexium-nomoodlefooter", !show), "showButton");
function HelpButtonWand({ show, background, colour, strings }) {
  const id = useId();
  const str = /* @__PURE__ */ __name((key, a = "") => (strings[key] ?? key).replace("{$a}", a), "str");
  const initial = { show, background, colour };
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("idle");
  const dirty = JSON.stringify(saved) !== JSON.stringify(draft);
  const css = buttonCss(draft);
  useEffect(() => {
    if (css === buttonCss(initial)) {
      return void 0;
    }
    return showPreview("flexium-helpbutton-preview", "theme-flexium-helpbutton", css);
  }, [css]);
  useEffect(() => {
    showButton(draft.show);
  }, [draft.show]);
  useEffect(() => {
    const listener = /* @__PURE__ */ __name((event) => {
      const { show: saved2 } = event.detail;
      setSaved((current) => ({ ...current, show: saved2 }));
      setDraft((current) => ({ ...current, show: saved2 }));
    }, "listener");
    document.addEventListener("flexium:moodlebutton", listener);
    return () => document.removeEventListener("flexium:moodlebutton", listener);
  }, []);
  const change = /* @__PURE__ */ __name((next) => {
    setDraft({ ...draft, ...next });
    setStatus("idle");
  }, "change");
  const save = /* @__PURE__ */ __name(() => {
    setStatus("saving");
    fetchOne({ methodname: "theme_flexium_save_help_button", args: draft }).then((result) => {
      setSaved(result);
      setDraft(result);
      setStatus("saved");
      document.dispatchEvent(new CustomEvent("flexium:moodlebutton", { detail: { show: result.show } }));
      return result;
    }).catch(() => setStatus("error"));
  }, "save");
  const contrast = contrastRatio(draft.colour || DEFAULT_COLOUR, draft.background || DEFAULT_BACKGROUND);
  const panel = open && /* @__PURE__ */ jsxDEV(
    "section",
    {
      id: `${id}-panel`,
      className: "flexium-marginspanel flexium-marginspanel--helpbutton",
      "aria-labelledby": `${id}-title`,
      children: [
        /* @__PURE__ */ jsxDEV("div", { className: "flexium-marginspanel__header", children: [
          /* @__PURE__ */ jsxDEV("h2", { id: `${id}-title`, className: "h6 m-0", children: [
            /* @__PURE__ */ jsxDEV("i", { className: "fa fa-circle-question me-2", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
              lineNumber: 130,
              columnNumber: 21
            }, this),
            str("helpbutton_title")
          ] }, void 0, true, {
            fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
            lineNumber: 129,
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
              fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
              lineNumber: 132,
              columnNumber: 17
            },
            this
          )
        ] }, void 0, true, {
          fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
          lineNumber: 128,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "flexium-marginspanel__help", children: str("helpbutton_help") }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
          lineNumber: 135,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "form-check form-switch mb-2", children: [
          /* @__PURE__ */ jsxDEV(
            "input",
            {
              id: `${id}-show`,
              type: "checkbox",
              role: "switch",
              className: "form-check-input",
              checked: draft.show,
              onChange: (event) => change({ show: event.target.checked })
            },
            void 0,
            false,
            {
              fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
              lineNumber: 138,
              columnNumber: 17
            },
            this
          ),
          /* @__PURE__ */ jsxDEV("label", { htmlFor: `${id}-show`, className: "form-check-label", children: str("helpbutton_show") }, void 0, false, {
            fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
            lineNumber: 140,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
          lineNumber: 137,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("label", { htmlFor: `${id}-background`, className: "flexium-marginspanel__label d-block", children: str("helpbutton_background") }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
          lineNumber: 143,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(
          ColourInput,
          {
            id: `${id}-background`,
            value: draft.background,
            onChange: (value) => change({ background: value }),
            strings
          },
          void 0,
          false,
          {
            fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
            lineNumber: 146,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV("label", { htmlFor: `${id}-colour`, className: "flexium-marginspanel__label d-block mt-2", children: str("helpbutton_colour") }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
          lineNumber: 148,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(
          ColourInput,
          {
            id: `${id}-colour`,
            value: draft.colour,
            onChange: (value) => change({ colour: value }),
            strings
          },
          void 0,
          false,
          {
            fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
            lineNumber: 151,
            columnNumber: 13
          },
          this
        ),
        contrast < 3 && /* @__PURE__ */ jsxDEV("div", { className: "alert alert-warning py-2 px-3 mt-2 mb-0 small", role: "alert", children: str("helpbutton_contrast", contrast.toFixed(1)) }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
          lineNumber: 154,
          columnNumber: 17
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: `flexium-marginspanel__actions${dirty ? " is-dirty" : ""}`, children: [
          /* @__PURE__ */ jsxDEV("span", { role: "status", className: "flexium-marginspanel__status", children: [
            status === "saving" && str("editor_saving"),
            status === "saved" && !dirty && str("editor_saved"),
            status === "error" && str("editor_error"),
            status !== "saving" && dirty && str("editor_unsaved")
          ] }, void 0, true, {
            fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
            lineNumber: 160,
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
              fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
              lineNumber: 166,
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
              fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
              lineNumber: 171,
              columnNumber: 17
            },
            this
          )
        ] }, void 0, true, {
          fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
          lineNumber: 159,
          columnNumber: 13
        }, this)
      ]
    },
    void 0,
    true,
    {
      fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
      lineNumber: 126,
      columnNumber: 9
    },
    this
  );
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "btn btn-primary btn-sm flexium-marginswand flexium-marginswand--helpbutton",
        "aria-expanded": open,
        "aria-controls": `${id}-panel`,
        title: str("helpbutton_title"),
        "aria-label": str("helpbutton_title"),
        onClick: () => setOpen(!open),
        children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-wand-magic-sparkles", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
          lineNumber: 183,
          columnNumber: 17
        }, this)
      },
      void 0,
      false,
      {
        fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
        lineNumber: 180,
        columnNumber: 13
      },
      this
    ),
    panel
  ] }, void 0, true, {
    fileName: "public/theme/flexium/js/esm/src/margins/HelpButtonWand.tsx",
    lineNumber: 179,
    columnNumber: 9
  }, this);
}
__name(HelpButtonWand, "HelpButtonWand");
export {
  HelpButtonWand as default
};
//# sourceMappingURL=HelpButtonWand.dev.js.map
