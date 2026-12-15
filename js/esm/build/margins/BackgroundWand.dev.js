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
 * Background styles wand (edit mode, site administrators): colour or picture around the page content, for the whole
 * site or only the home page / catalogue, with a live preview. Mounted on every page by
 * core_renderer::background_wand(), above the page margins wand.
 *
 * @module     theme_flexium/margins/BackgroundWand
 * @copyright  2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useId, useState } from "react";
import { fetchOne } from "@moodle/lms/core/ajax";
import BackgroundPicker, { cssImage, isColour, showPreview, usePalette } from "@moodle/lms/theme_flexium/home/Background";
const SCOPES = { site: "", home: "#page-site-index", catalog: ".flexium-catalogpage" };
const backgroundCss = /* @__PURE__ */ __name((backgrounds, palette) => Object.entries(SCOPES).map(([scope, body]) => {
  const value = backgrounds[scope] ?? "";
  if (isColour(value)) {
    return `html body${body} { background-color: ${value}; background-image: none; }`;
  }
  const image = cssImage(value, palette);
  if (image) {
    return `html body${body} { background-image: ${image}; background-size: cover; background-position: center; background-attachment: fixed; }`;
  }
  return "";
}).join("\n"), "backgroundCss");
const startScope = /* @__PURE__ */ __name((backgrounds, pagescope) => pagescope && backgrounds[pagescope] ? pagescope : "site", "startScope");
const moveTo = /* @__PURE__ */ __name((draft, saved, from, to) => to === "site" ? { ...draft, site: draft[from], [from]: "" } : { ...draft, [to]: draft[from], site: saved.site }, "moveTo");
function BackgroundWand({
  backgrounds,
  pagescope,
  palette: savedpalette,
  upload,
  strings
}) {
  const id = useId();
  const str = /* @__PURE__ */ __name((key, a = "") => (strings[key] ?? key).replace("{$a}", a), "str");
  const [saved, setSaved] = useState(backgrounds);
  const [draft, setDraft] = useState(backgrounds);
  const [palette, setPalette] = usePalette(savedpalette);
  const [open, setOpen] = useState(false);
  const [scope, setScope] = useState(() => startScope(backgrounds, pagescope));
  const [status, setStatus] = useState("idle");
  const dirty = JSON.stringify(saved) !== JSON.stringify(draft);
  const classes = dirty ? { actions: " is-dirty", save: "btn-danger" } : { actions: "", save: "btn-primary" };
  const value = draft[scope] ?? "";
  const overridden = scope === "site" && pagescope !== "" && Boolean(draft[pagescope]);
  const preview = open && overridden ? { ...draft, [pagescope]: draft.site } : draft;
  const previewCss = backgroundCss(preview, palette);
  useEffect(() => {
    if (previewCss === backgroundCss(backgrounds, savedpalette)) {
      return void 0;
    }
    return showPreview("flexium-background-preview", "theme-flexium-pagebackgrounds", previewCss);
  }, [previewCss]);
  const applyTo = /* @__PURE__ */ __name((key) => {
    setDraft(moveTo(draft, saved, scope, key));
    setScope(key);
    setStatus("idle");
  }, "applyTo");
  const choose = /* @__PURE__ */ __name((next) => {
    setDraft({ ...draft, [scope]: next });
    setStatus("idle");
  }, "choose");
  const save = /* @__PURE__ */ __name(() => {
    setStatus("saving");
    fetchOne({
      methodname: "theme_flexium_save_page_backgrounds",
      args: { backgrounds: Object.entries(draft).map(([key, item]) => ({ scope: key, value: item })) }
    }).then((result) => {
      const next = {};
      result.forEach((item) => {
        next[item.scope] = item.value;
      });
      setSaved(next);
      setDraft(next);
      setStatus("saved");
      return next;
    }).catch(() => setStatus("error"));
  }, "save");
  const scopes = ["site", ...pagescope ? [pagescope] : []];
  const wand = /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      className: "btn btn-primary flexium-marginswand flexium-marginswand--background",
      "aria-expanded": open,
      "aria-controls": `${id}-panel`,
      onClick: () => setOpen(!open),
      children: [
        /* @__PURE__ */ jsxDEV("i", { className: "fa fa-wand-magic-sparkles me-2", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
          lineNumber: 157,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("i", { className: "fa fa-fill-drip me-2", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
          lineNumber: 158,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("span", { className: "flexium-marginswand__label", children: str("pagebg_title") }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
          lineNumber: 159,
          columnNumber: 13
        }, this)
      ]
    },
    void 0,
    true,
    {
      fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
      lineNumber: 155,
      columnNumber: 9
    },
    this
  );
  const panel = open && /* @__PURE__ */ jsxDEV(
    "section",
    {
      id: `${id}-panel`,
      className: "flexium-marginspanel flexium-marginspanel--background",
      "aria-labelledby": `${id}-title`,
      children: [
        /* @__PURE__ */ jsxDEV("div", { className: "flexium-marginspanel__header", children: [
          /* @__PURE__ */ jsxDEV("h2", { id: `${id}-title`, className: "h6 m-0", children: [
            /* @__PURE__ */ jsxDEV("i", { className: "fa fa-fill-drip me-2", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
              lineNumber: 168,
              columnNumber: 21
            }, this),
            str("pagebg_title")
          ] }, void 0, true, {
            fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
            lineNumber: 167,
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
              fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
              lineNumber: 170,
              columnNumber: 17
            },
            this
          )
        ] }, void 0, true, {
          fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
          lineNumber: 166,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "flexium-marginspanel__help", children: str("pagebg_help") }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
          lineNumber: 173,
          columnNumber: 13
        }, this),
        scopes.length > 1 && /* @__PURE__ */ jsxDEV("fieldset", { className: "flexium-marginspanel__scopes", children: [
          /* @__PURE__ */ jsxDEV("legend", { className: "flexium-marginspanel__label", children: str("pagebg_scope") }, void 0, false, {
            fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
            lineNumber: 177,
            columnNumber: 21
          }, this),
          scopes.map((key) => /* @__PURE__ */ jsxDEV("div", { className: "form-check form-check-inline", children: [
            /* @__PURE__ */ jsxDEV(
              "input",
              {
                id: `${id}-scope-${key}`,
                type: "radio",
                className: "form-check-input",
                name: `${id}-scope`,
                checked: scope === key,
                onChange: () => applyTo(key)
              },
              void 0,
              false,
              {
                fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
                lineNumber: 180,
                columnNumber: 29
              },
              this
            ),
            /* @__PURE__ */ jsxDEV("label", { htmlFor: `${id}-scope-${key}`, className: "form-check-label", children: str(`pagebg_scope_${key}`) }, void 0, false, {
              fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
              lineNumber: 182,
              columnNumber: 29
            }, this)
          ] }, key, true, {
            fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
            lineNumber: 179,
            columnNumber: 25
          }, this))
        ] }, void 0, true, {
          fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
          lineNumber: 176,
          columnNumber: 17
        }, this),
        /* @__PURE__ */ jsxDEV(
          BackgroundPicker,
          {
            value,
            onChange: choose,
            palette,
            label: str("pagebg_title"),
            strings,
            colour: true,
            upload,
            onPaletteChange: setPalette,
            help: false
          },
          void 0,
          false,
          {
            fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
            lineNumber: 190,
            columnNumber: 13
          },
          this
        ),
        value === "" ? /* @__PURE__ */ jsxDEV("p", { className: "flexium-feature__help mt-2", children: str("pagebg_isdefault") }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
          lineNumber: 194,
          columnNumber: 19
        }, this) : /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-link btn-sm p-0 mt-2", onClick: () => choose(""), children: [
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-rotate-left me-1", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
            lineNumber: 197,
            columnNumber: 25
          }, this),
          str("pagebg_default")
        ] }, void 0, true, {
          fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
          lineNumber: 196,
          columnNumber: 21
        }, this),
        overridden && /* @__PURE__ */ jsxDEV("div", { className: "flexium-marginspanel__note", children: [
          /* @__PURE__ */ jsxDEV("p", { className: "mb-1", children: str("pagebg_override") }, void 0, false, {
            fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
            lineNumber: 203,
            columnNumber: 21
          }, this),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: "btn btn-link btn-sm p-0",
              onClick: () => {
                setDraft({ ...draft, [pagescope]: "" });
                setStatus("idle");
              },
              children: [
                /* @__PURE__ */ jsxDEV("i", { className: "fa fa-eraser me-1", "aria-hidden": "true" }, void 0, false, {
                  fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
                  lineNumber: 209,
                  columnNumber: 25
                }, this),
                str("pagebg_useall")
              ]
            },
            void 0,
            true,
            {
              fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
              lineNumber: 204,
              columnNumber: 21
            },
            this
          )
        ] }, void 0, true, {
          fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
          lineNumber: 202,
          columnNumber: 17
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: `flexium-marginspanel__actions${classes.actions}`, children: [
          /* @__PURE__ */ jsxDEV("span", { role: "status", className: "flexium-marginspanel__status", children: [
            status === "saving" && str("editor_saving"),
            status === "saved" && !dirty && str("editor_saved"),
            status === "error" && str("editor_error"),
            status !== "saving" && dirty && str("editor_unsaved")
          ] }, void 0, true, {
            fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
            lineNumber: 215,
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
              fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
              lineNumber: 221,
              columnNumber: 17
            },
            this
          ),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: `btn btn-sm ${classes.save}`,
              disabled: !dirty || status === "saving",
              onClick: save,
              children: str("editor_save")
            },
            void 0,
            false,
            {
              fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
              lineNumber: 226,
              columnNumber: 17
            },
            this
          )
        ] }, void 0, true, {
          fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
          lineNumber: 214,
          columnNumber: 13
        }, this)
      ]
    },
    void 0,
    true,
    {
      fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
      lineNumber: 164,
      columnNumber: 9
    },
    this
  );
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    wand,
    panel
  ] }, void 0, true, {
    fileName: "public/theme/flexium/js/esm/src/margins/BackgroundWand.tsx",
    lineNumber: 234,
    columnNumber: 9
  }, this);
}
__name(BackgroundWand, "BackgroundWand");
export {
  BackgroundWand as default
};
//# sourceMappingURL=BackgroundWand.dev.js.map
