var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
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
 * Settings form of a home page section, generated from its fields (\theme_flexium\local\home\fields).
 *
 * @module     theme_flexium/home/SchemaForm
 * @copyright  2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useId, useState } from "react";
import BackgroundPicker, { ColourInput } from "./Background";
import { formatted } from "./preview";
const str = /* @__PURE__ */ __name((strings, key, a = "") => (strings[key] ?? key).replace("{$a}", String(a)), "str");
const swap = /* @__PURE__ */ __name((list, a, b) => {
  const copy = [...list];
  [copy[a], copy[b]] = [copy[b], copy[a]];
  return copy;
}, "swap");
function ItemsControl({ field, value, onChange, context }) {
  const list = Array.isArray(value) ? value : [];
  const [open, setOpen] = useState(null);
  const set = /* @__PURE__ */ __name((next) => onChange(next), "set");
  const titleof = /* @__PURE__ */ __name((item, index) => {
    const key = ["title", "question", "name", "quote"].find((name) => item[name] !== void 0) ?? "title";
    return formatted(key, String(item[key] ?? "")).slice(0, 60) || `#${index + 1}`;
  }, "titleof");
  return /* @__PURE__ */ jsxDEV("div", { className: "flexium-homeform__items", children: [
    list.map((item, index) => /* @__PURE__ */ jsxDEV("div", { className: `flexium-homeform__item${open === index ? " is-open" : ""}`, children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flexium-homeform__itembar", children: [
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "flexium-homeform__itemtoggle",
            "aria-expanded": open === index,
            onClick: () => setOpen(open === index ? null : index),
            children: titleof(item, index)
          },
          void 0,
          false,
          {
            fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
            lineNumber: 85,
            columnNumber: 25
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "flexium-widget__btn",
            disabled: index === 0,
            "aria-label": str(context.strings, "home_moveup"),
            onClick: () => set(swap(list, index, index - 1)),
            children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-arrow-up", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
              lineNumber: 92,
              columnNumber: 29
            }, this)
          },
          void 0,
          false,
          {
            fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
            lineNumber: 89,
            columnNumber: 25
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "flexium-widget__btn",
            disabled: index === list.length - 1,
            "aria-label": str(context.strings, "home_movedown"),
            onClick: () => set(swap(list, index, index + 1)),
            children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-arrow-down", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
              lineNumber: 97,
              columnNumber: 29
            }, this)
          },
          void 0,
          false,
          {
            fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
            lineNumber: 94,
            columnNumber: 25
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "flexium-widget__btn flexium-widget__btn--remove",
            "aria-label": str(context.strings, "home_removeitem"),
            onClick: () => set(list.filter((_, position) => position !== index)),
            children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
              lineNumber: 102,
              columnNumber: 29
            }, this)
          },
          void 0,
          false,
          {
            fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
            lineNumber: 99,
            columnNumber: 25
          },
          this
        )
      ] }, void 0, true, {
        fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
        lineNumber: 84,
        columnNumber: 21
      }, this),
      open === index && /* @__PURE__ */ jsxDEV("div", { className: "flexium-homeform__itembody", children: field.fields.map((subfield) => /* @__PURE__ */ jsxDEV(
        FieldControl,
        {
          field: subfield,
          value: item[subfield.key],
          context,
          onChange: (next) => set(list.map((entry, position) => position === index ? { ...entry, [subfield.key]: next } : entry))
        },
        subfield.key,
        false,
        {
          fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
          lineNumber: 108,
          columnNumber: 33
        },
        this
      )) }, void 0, false, {
        fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
        lineNumber: 106,
        columnNumber: 25
      }, this)
    ] }, index, true, {
      fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
      lineNumber: 83,
      columnNumber: 17
    }, this)),
    /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-sm btn-outline-primary", onClick: () => {
      const blank = {};
      field.fields.forEach((subfield) => {
        blank[subfield.key] = subfield.type === "icon" ? Object.values(context.icons)[0] : "";
      });
      set([...list, blank]);
      setOpen(list.length);
    }, children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-plus me-1", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
        lineNumber: 124,
        columnNumber: 17
      }, this),
      str(context.strings, "home_additem")
    ] }, void 0, true, {
      fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
      lineNumber: 116,
      columnNumber: 13
    }, this)
  ] }, void 0, true, {
    fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
    lineNumber: 81,
    columnNumber: 9
  }, this);
}
__name(ItemsControl, "ItemsControl");
function FieldControl({ field, value, onChange, context }) {
  const id = useId();
  const label = /* @__PURE__ */ jsxDEV("label", { htmlFor: id, className: "flexium-feature__label", children: field.label }, void 0, false, {
    fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
    lineNumber: 135,
    columnNumber: 19
  }, this);
  const textvalue = typeof value === "string" || typeof value === "number" ? String(value) : "";
  switch (field.type) {
    case "bool":
      return /* @__PURE__ */ jsxDEV("div", { className: "form-check form-switch flexium-homeform__field", "data-field": field.key, children: [
        /* @__PURE__ */ jsxDEV(
          "input",
          {
            id,
            type: "checkbox",
            role: "switch",
            className: "form-check-input",
            checked: value === true,
            onChange: (event) => onChange(event.target.checked)
          },
          void 0,
          false,
          {
            fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
            lineNumber: 142,
            columnNumber: 21
          },
          this
        ),
        /* @__PURE__ */ jsxDEV("label", { htmlFor: id, className: "form-check-label flexium-feature__label", children: field.label }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
          lineNumber: 144,
          columnNumber: 21
        }, this)
      ] }, void 0, true, {
        fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
        lineNumber: 141,
        columnNumber: 17
      }, this);
    case "textarea":
      return /* @__PURE__ */ jsxDEV("div", { className: "flexium-homeform__field", "data-field": field.key, children: [
        label,
        /* @__PURE__ */ jsxDEV(
          "textarea",
          {
            id,
            className: "form-control form-control-sm",
            rows: 3,
            value: textvalue,
            onChange: (event) => onChange(event.target.value)
          },
          void 0,
          false,
          {
            fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
            lineNumber: 151,
            columnNumber: 21
          },
          this
        )
      ] }, void 0, true, {
        fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
        lineNumber: 149,
        columnNumber: 17
      }, this);
    case "select":
      return /* @__PURE__ */ jsxDEV("div", { className: "flexium-homeform__field", "data-field": field.key, children: [
        label,
        /* @__PURE__ */ jsxDEV(
          "select",
          {
            id,
            className: "form-select form-select-sm",
            value: textvalue,
            onChange: (event) => onChange(event.target.value),
            children: field.choices.map((choice) => /* @__PURE__ */ jsxDEV("option", { value: choice.key, children: choice.label }, choice.key, false, {
              fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
              lineNumber: 161,
              columnNumber: 54
            }, this))
          },
          void 0,
          false,
          {
            fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
            lineNumber: 159,
            columnNumber: 21
          },
          this
        )
      ] }, void 0, true, {
        fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
        lineNumber: 157,
        columnNumber: 17
      }, this);
    case "category":
      return /* @__PURE__ */ jsxDEV("div", { className: "flexium-homeform__field", "data-field": field.key, children: [
        label,
        /* @__PURE__ */ jsxDEV(
          "select",
          {
            id,
            className: "form-select form-select-sm",
            value: textvalue,
            onChange: (event) => onChange(Number(event.target.value)),
            children: [
              /* @__PURE__ */ jsxDEV("option", { value: "0", children: "-" }, void 0, false, {
                fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
                lineNumber: 171,
                columnNumber: 25
              }, this),
              (context.data?.categories ?? []).map((category) => /* @__PURE__ */ jsxDEV("option", { value: category.id, children: category.name }, category.id, false, {
                fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
                lineNumber: 173,
                columnNumber: 29
              }, this))
            ]
          },
          void 0,
          true,
          {
            fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
            lineNumber: 169,
            columnNumber: 21
          },
          this
        )
      ] }, void 0, true, {
        fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
        lineNumber: 167,
        columnNumber: 17
      }, this);
    case "palette":
      return /* @__PURE__ */ jsxDEV("div", { className: "flexium-homeform__field", "data-field": field.key, children: [
        /* @__PURE__ */ jsxDEV("span", { className: "flexium-feature__label", children: field.label }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
          lineNumber: 181,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV(
          BackgroundPicker,
          {
            value: textvalue,
            onChange,
            palette: context.palette,
            label: field.label,
            strings: context.strings,
            colour: field.colour,
            upload: context.upload,
            onPaletteChange: context.onPaletteChange
          },
          void 0,
          false,
          {
            fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
            lineNumber: 182,
            columnNumber: 21
          },
          this
        )
      ] }, void 0, true, {
        fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
        lineNumber: 180,
        columnNumber: 17
      }, this);
    case "color":
      return /* @__PURE__ */ jsxDEV("div", { className: "flexium-homeform__field", "data-field": field.key, children: [
        label,
        /* @__PURE__ */ jsxDEV(ColourInput, { id, value: textvalue, onChange, strings: context.strings }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
          lineNumber: 191,
          columnNumber: 21
        }, this)
      ] }, void 0, true, {
        fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
        lineNumber: 189,
        columnNumber: 17
      }, this);
    case "icon":
      return /* @__PURE__ */ jsxDEV("div", { className: "flexium-homeform__field", "data-field": field.key, children: [
        /* @__PURE__ */ jsxDEV("span", { className: "flexium-feature__label", children: field.label }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
          lineNumber: 197,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "flexium-homeform__icons", role: "radiogroup", "aria-label": field.label, children: Object.entries(context.icons).map(([key, classes]) => /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": textvalue === classes,
            "aria-label": key,
            className: `flexium-homeform__icon${textvalue === classes ? " is-active" : ""}`,
            onClick: () => onChange(classes),
            children: /* @__PURE__ */ jsxDEV("i", { className: classes, "aria-hidden": "true" }, void 0, false, {
              fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
              lineNumber: 203,
              columnNumber: 33
            }, this)
          },
          key,
          false,
          {
            fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
            lineNumber: 200,
            columnNumber: 29
          },
          this
        )) }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
          lineNumber: 198,
          columnNumber: 21
        }, this)
      ] }, void 0, true, {
        fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
        lineNumber: 196,
        columnNumber: 17
      }, this);
    case "checklist": {
      const chosen = Array.isArray(value) ? value : [];
      return /* @__PURE__ */ jsxDEV("fieldset", { className: "flexium-homeform__field", "data-field": field.key, children: [
        /* @__PURE__ */ jsxDEV("legend", { className: "flexium-feature__label", children: field.label }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
          lineNumber: 213,
          columnNumber: 21
        }, this),
        field.choices.map((choice) => /* @__PURE__ */ jsxDEV("div", { className: "form-check", children: [
          /* @__PURE__ */ jsxDEV(
            "input",
            {
              id: `${id}-${choice.key}`,
              type: "checkbox",
              className: "form-check-input",
              checked: chosen.includes(choice.key),
              onChange: (event) => onChange(event.target.checked ? field.choices.map((item) => item.key).filter((key) => key === choice.key || chosen.includes(key)) : chosen.filter((key) => key !== choice.key))
            },
            void 0,
            false,
            {
              fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
              lineNumber: 216,
              columnNumber: 29
            },
            this
          ),
          /* @__PURE__ */ jsxDEV("label", { htmlFor: `${id}-${choice.key}`, className: "form-check-label", children: choice.label }, void 0, false, {
            fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
            lineNumber: 221,
            columnNumber: 29
          }, this)
        ] }, choice.key, true, {
          fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
          lineNumber: 215,
          columnNumber: 25
        }, this))
      ] }, void 0, true, {
        fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
        lineNumber: 212,
        columnNumber: 17
      }, this);
    }
    case "items":
      return /* @__PURE__ */ jsxDEV("div", { className: "flexium-homeform__field", "data-field": field.key, children: [
        /* @__PURE__ */ jsxDEV("span", { className: "flexium-feature__label", children: field.label }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
          lineNumber: 230,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV(ItemsControl, { field, value, onChange, context }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
          lineNumber: 231,
          columnNumber: 21
        }, this)
      ] }, void 0, true, {
        fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
        lineNumber: 229,
        columnNumber: 17
      }, this);
    default:
      return /* @__PURE__ */ jsxDEV("div", { className: "flexium-homeform__field", "data-field": field.key, children: [
        label,
        /* @__PURE__ */ jsxDEV(
          "input",
          {
            id,
            type: field.type === "url" ? "url" : "text",
            className: "form-control form-control-sm",
            value: textvalue,
            onChange: (event) => onChange(event.target.value)
          },
          void 0,
          false,
          {
            fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
            lineNumber: 238,
            columnNumber: 21
          },
          this
        )
      ] }, void 0, true, {
        fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
        lineNumber: 236,
        columnNumber: 17
      }, this);
  }
}
__name(FieldControl, "FieldControl");
function SchemaForm({
  fields,
  settings,
  onChange,
  strings,
  palette,
  icons,
  data,
  upload,
  onPaletteChange
}) {
  const context = { strings, palette, icons, data, upload, onPaletteChange };
  return /* @__PURE__ */ jsxDEV("div", { className: "flexium-homeform", children: fields.map((field) => /* @__PURE__ */ jsxDEV(
    FieldControl,
    {
      field,
      value: settings[field.key],
      context,
      onChange: (value) => onChange({ ...settings, [field.key]: value })
    },
    field.key,
    false,
    {
      fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
      lineNumber: 257,
      columnNumber: 17
    },
    this
  )) }, void 0, false, {
    fileName: "public/theme/flexium/js/esm/src/home/SchemaForm.tsx",
    lineNumber: 255,
    columnNumber: 9
  }, this);
}
__name(SchemaForm, "SchemaForm");
export {
  SchemaForm as default
};
//# sourceMappingURL=SchemaForm.dev.js.map
