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
 * In-place editing of the catalogue (edit mode, site administrators): a magic wand on each part of the page that can
 * change (card image, texts, badges, footer, toolbar, filters, header). Clicking it highlights that part and opens a
 * side panel with its options, previewed at once.
 *
 * @module     theme_flexium/catalog/EditZones
 * @copyright  2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { createContext, useContext, useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import FeatureControl from "@moodle/lms/theme_flexium/catalog/FeatureControl";
import { parseLabels } from "@moodle/lms/theme_flexium/catalog/QuickFilters";
import WidgetList from "@moodle/lms/theme_flexium/catalog/WidgetList";
import { str } from "./utils";
const ZONES = {
  image: { features: ["statusbadges", "defaultimage", "quickview", "quickviewstyle", "favourites", "progress"] },
  text: { features: [], card: ["showcategory", "showsummary"] },
  badges: { features: [], card: ["badges"] },
  footer: { features: [], card: ["footer"] },
  toolbar: { features: ["sharelink", "defaultsort", "skeletons"] },
  views: { features: ["viewswitch", "defaultview", "gridcolumns", "viewcards", "listparts", "listimage"] },
  filters: {
    features: [
      "quickfilters",
      "daterange",
      "expandall",
      "optioncounts",
      "showemptyoptions",
      "groupsearch",
      "groupclear",
      "rememberopen"
    ],
    options: ["filtersdraweropen"]
  },
  heading: { features: ["pageheading", "pageheadingtext"] },
  filtertoggle: { features: ["filtericon", "filtericoncolour", "filtericonsize", "filtericonposition"] },
  blocktoggle: { features: ["blockicon", "blockiconcolour", "blockiconsize", "blockiconposition"] },
  quickfilters: { features: ["quickfilters", "optioncounts"] },
  breadcrumbs: { features: [
    "bc_enabled",
    "bc_pages",
    "bc_source",
    "bc_home",
    "bc_maxitems",
    "bc_maxlength",
    "bc_hidelast",
    "bc_hidecategories",
    "bc_hidesections",
    "bc_separator",
    "bc_style",
    "bc_mobile"
  ] },
  banner: { features: ["banner", "bannertitle", "bannertext", "bannerstyle"] },
  coursepage: { features: ["coursepage"] }
};
const ZONE_GROUPS = {
  header: ["breadcrumbs", "heading", "banner"],
  filters: ["filtertoggle", "filters", "quickfilters"],
  results: ["toolbar", "views"],
  cards: ["image", "text", "badges", "footer"],
  other: ["blocktoggle", "coursepage"]
};
const DRAWER_ZONES = ["filters", "quickfilters"];
const FILTERS_DRAWER = "theme_boost-drawers-courseindex";
const WIDE = "(min-width: 992px)";
const EditZonesContext = createContext(null);
const EditZonesProvider = EditZonesContext.Provider;
const useEditZones = /* @__PURE__ */ __name(() => useContext(EditZonesContext), "useEditZones");
function Wand({ zone, edit }) {
  const title = str(edit.editor.strings, `editzone_${zone}`);
  const active = edit.active === zone || edit.active === "all" && edit.focus === zone;
  return /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      className: "flexium-editzone__wand",
      "data-zone": zone,
      "aria-expanded": active,
      "aria-label": str(edit.editor.strings, "editor_wand", title),
      title: str(edit.editor.strings, "editor_wand", title),
      onClick: () => edit.setActive(active ? "" : zone),
      children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-wand-magic-sparkles", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
        lineNumber: 127,
        columnNumber: 13
      }, this)
    },
    void 0,
    false,
    {
      fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
      lineNumber: 124,
      columnNumber: 9
    },
    this
  );
}
__name(Wand, "Wand");
function ExternalZone({ zone, selector }) {
  const edit = useEditZones();
  const [element] = useState(() => document.querySelector(selector));
  const editing = !!edit;
  const active = editing && (edit.active === zone || edit.active === "all" && edit.focus === zone);
  useEffect(() => {
    if (!element || !editing) {
      return void 0;
    }
    element.classList.add("flexium-editzone", "flexium-editzone--padded");
    return () => element.classList.remove("flexium-editzone", "flexium-editzone--padded");
  }, [element, editing]);
  useEffect(() => {
    element?.classList.toggle("flexium-editzone--active", active);
  }, [element, active]);
  return edit && element ? createPortal(/* @__PURE__ */ jsxDEV(Wand, { zone, edit }, void 0, false, {
    fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
    lineNumber: 154,
    columnNumber: 43
  }, this), element) : null;
}
__name(ExternalZone, "ExternalZone");
function EditZone({ zone, children, enabled = true, className = "" }) {
  const edit = useEditZones();
  if (!edit || !enabled) {
    return /* @__PURE__ */ jsxDEV(Fragment, { children }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
      lineNumber: 164,
      columnNumber: 16
    }, this);
  }
  const active = edit.active === zone || edit.active === "all" && edit.focus === zone;
  return /* @__PURE__ */ jsxDEV("div", { className: `flexium-editzone${active ? " flexium-editzone--active" : ""} ${className}`, children: [
    children,
    /* @__PURE__ */ jsxDEV(Wand, { zone, edit }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
      lineNumber: 170,
      columnNumber: 13
    }, this)
  ] }, void 0, true, {
    fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
    lineNumber: 168,
    columnNumber: 9
  }, this);
}
__name(EditZone, "EditZone");
function CardControl({ setting, edit }) {
  const id = useId();
  const strings = edit.editor.strings;
  const set = /* @__PURE__ */ __name((changes) => edit.onCardChange({ ...edit.card, ...changes }), "set");
  if (setting === "badges") {
    const colourof = /* @__PURE__ */ __name((source) => edit.card.badgecolours.find((item) => item.source === source)?.colour ?? "primary", "colourof");
    const setColour = /* @__PURE__ */ __name((source, colour) => set({ badgecolours: [
      ...edit.card.badgecolours.filter((item) => item.source !== source),
      { source, colour }
    ] }), "setColour");
    return /* @__PURE__ */ jsxDEV(Fragment, { children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flexium-feature flexium-feature--wide", "data-feature": "card-badges", children: [
        /* @__PURE__ */ jsxDEV("p", { className: "flexium-feature__label mb-1", children: str(strings, "cardbadges") }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
          lineNumber: 193,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV(
          WidgetList,
          {
            title: str(strings, "cardbadges"),
            value: edit.card.badges,
            choices: edit.editor.badgechoices,
            onChange: (value) => set({ badges: value }),
            strings,
            renderExtra: (source) => (
              // Colour of this source's badges.
              /* @__PURE__ */ jsxDEV(
                "div",
                {
                  className: "flexium-colours",
                  role: "radiogroup",
                  "aria-label": str(strings, "cardbadgecolour", source),
                  children: edit.editor.badgecolours.map((colour) => /* @__PURE__ */ jsxDEV(
                    "button",
                    {
                      type: "button",
                      role: "radio",
                      "aria-checked": colourof(source) === colour,
                      className: `flexium-colours__swatch text-bg-${colour}` + (colourof(source) === colour ? " is-active" : ""),
                      title: colour,
                      "aria-label": colour,
                      onClick: () => setColour(source, colour)
                    },
                    colour,
                    false,
                    {
                      fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
                      lineNumber: 201,
                      columnNumber: 37
                    },
                    this
                  ))
                },
                void 0,
                false,
                {
                  fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
                  lineNumber: 198,
                  columnNumber: 29
                },
                this
              )
            )
          },
          void 0,
          false,
          {
            fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
            lineNumber: 194,
            columnNumber: 21
          },
          this
        )
      ] }, void 0, true, {
        fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
        lineNumber: 192,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flexium-feature", "data-feature": "card-badgerows", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "form-check form-switch", children: [
          /* @__PURE__ */ jsxDEV(
            "input",
            {
              id,
              type: "checkbox",
              role: "switch",
              className: "form-check-input",
              checked: edit.card.badgerows,
              onChange: (event) => set({ badgerows: event.target.checked })
            },
            void 0,
            false,
            {
              fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
              lineNumber: 211,
              columnNumber: 25
            },
            this
          ),
          /* @__PURE__ */ jsxDEV("label", { htmlFor: id, className: "form-check-label flexium-feature__label", children: str(strings, "cardbadgerows") }, void 0, false, {
            fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
            lineNumber: 213,
            columnNumber: 25
          }, this)
        ] }, void 0, true, {
          fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
          lineNumber: 210,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "flexium-feature__help", children: str(strings, "cardbadgerows_desc") }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
          lineNumber: 217,
          columnNumber: 21
        }, this)
      ] }, void 0, true, {
        fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
        lineNumber: 209,
        columnNumber: 17
      }, this)
    ] }, void 0, true, {
      fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
      lineNumber: 191,
      columnNumber: 13
    }, this);
  }
  if (setting === "footer") {
    return /* @__PURE__ */ jsxDEV("div", { className: "flexium-feature flexium-feature--wide", "data-feature": "card-footer", children: [
      /* @__PURE__ */ jsxDEV("p", { className: "flexium-feature__label mb-1", children: str(strings, "cardfooter") }, void 0, false, {
        fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
        lineNumber: 225,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV(
        WidgetList,
        {
          title: str(strings, "cardfooter"),
          value: edit.card.footer,
          choices: edit.editor.footerchoices,
          onChange: (value) => set({ footer: value }),
          strings
        },
        void 0,
        false,
        {
          fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
          lineNumber: 226,
          columnNumber: 17
        },
        this
      )
    ] }, void 0, true, {
      fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
      lineNumber: 224,
      columnNumber: 13
    }, this);
  }
  if (setting !== "showcategory" && setting !== "showsummary") {
    return null;
  }
  const key = setting === "showcategory" ? "cardshowcategory" : "cardshowsummary";
  return /* @__PURE__ */ jsxDEV("div", { className: "flexium-feature", "data-feature": `card-${setting}`, children: /* @__PURE__ */ jsxDEV("div", { className: "form-check form-switch", children: [
    /* @__PURE__ */ jsxDEV(
      "input",
      {
        id,
        type: "checkbox",
        role: "switch",
        className: "form-check-input",
        checked: edit.card[setting],
        onChange: (event) => set({ [setting]: event.target.checked })
      },
      void 0,
      false,
      {
        fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
        lineNumber: 238,
        columnNumber: 17
      },
      this
    ),
    /* @__PURE__ */ jsxDEV("label", { htmlFor: id, className: "form-check-label flexium-feature__label", children: str(strings, key) }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
      lineNumber: 240,
      columnNumber: 17
    }, this)
  ] }, void 0, true, {
    fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
    lineNumber: 237,
    columnNumber: 13
  }, this) }, void 0, false, {
    fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
    lineNumber: 236,
    columnNumber: 9
  }, this);
}
__name(CardControl, "CardControl");
function OptionControl({ edit }) {
  const id = useId();
  return /* @__PURE__ */ jsxDEV("div", { className: "flexium-feature", "data-feature": "option-filtersdraweropen", children: /* @__PURE__ */ jsxDEV("div", { className: "form-check form-switch", children: [
    /* @__PURE__ */ jsxDEV(
      "input",
      {
        id,
        type: "checkbox",
        role: "switch",
        className: "form-check-input",
        checked: edit.options.filtersdraweropen,
        onChange: (event) => edit.onOptionsChange({ ...edit.options, filtersdraweropen: event.target.checked })
      },
      void 0,
      false,
      {
        fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
        lineNumber: 257,
        columnNumber: 17
      },
      this
    ),
    /* @__PURE__ */ jsxDEV("label", { htmlFor: id, className: "form-check-label flexium-feature__label", children: str(edit.editor.strings, "editor_filtersdraweropen") }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
      lineNumber: 260,
      columnNumber: 17
    }, this)
  ] }, void 0, true, {
    fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
    lineNumber: 256,
    columnNumber: 13
  }, this) }, void 0, false, {
    fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
    lineNumber: 255,
    columnNumber: 9
  }, this);
}
__name(OptionControl, "OptionControl");
function QuickLabels({ edit }) {
  const id = useId();
  const strings = edit.editor.strings;
  const keys = (edit.features.quickfilters ?? "").split(",").filter(Boolean);
  const labels = parseLabels(edit.features.quicklabels ?? "");
  if (!keys.length) {
    return null;
  }
  const set = /* @__PURE__ */ __name((key, name) => {
    const next = { ...labels, [key]: name };
    if (!name) {
      delete next[key];
    }
    edit.onFeatureChange("quicklabels", Object.keys(next).length ? JSON.stringify(next) : "");
  }, "set");
  return /* @__PURE__ */ jsxDEV("div", { className: "flexium-feature", "data-feature": "quicklabels", children: [
    /* @__PURE__ */ jsxDEV("p", { className: "flexium-feature__label mb-1", children: str(strings, "feature_quicklabels") }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
      lineNumber: 291,
      columnNumber: 13
    }, this),
    /* @__PURE__ */ jsxDEV("p", { className: "flexium-feature__help", children: str(strings, "feature_quicklabels_desc") }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
      lineNumber: 292,
      columnNumber: 13
    }, this),
    keys.map((key) => /* @__PURE__ */ jsxDEV("div", { className: "mt-2", children: [
      /* @__PURE__ */ jsxDEV("label", { htmlFor: `${id}-${key}`, className: "visually-hidden", children: str(strings, `quick_${key}`) }, void 0, false, {
        fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
        lineNumber: 295,
        columnNumber: 21
      }, this),
      /* @__PURE__ */ jsxDEV(
        "input",
        {
          id: `${id}-${key}`,
          type: "text",
          className: "form-control form-control-sm",
          maxLength: 40,
          "data-quick": key,
          value: labels[key] ?? "",
          placeholder: str(strings, `quick_${key}`),
          onChange: (event) => set(key, event.target.value)
        },
        void 0,
        false,
        {
          fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
          lineNumber: 296,
          columnNumber: 21
        },
        this
      )
    ] }, key, true, {
      fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
      lineNumber: 294,
      columnNumber: 17
    }, this))
  ] }, void 0, true, {
    fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
    lineNumber: 290,
    columnNumber: 9
  }, this);
}
__name(QuickLabels, "QuickLabels");
function ZoneControls({ zone, edit }) {
  const definition = ZONES[zone];
  return /* @__PURE__ */ jsxDEV("div", { className: "flexium-editpanel__controls", children: [
    definition.card?.map((setting) => /* @__PURE__ */ jsxDEV(CardControl, { setting, edit }, setting, false, {
      fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
      lineNumber: 316,
      columnNumber: 46
    }, this)),
    definition.options?.map((option) => /* @__PURE__ */ jsxDEV(OptionControl, { edit }, option, false, {
      fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
      lineNumber: 317,
      columnNumber: 48
    }, this)),
    (zone === "filters" || zone === "quickfilters") && /* @__PURE__ */ jsxDEV(QuickLabels, { edit }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
      lineNumber: 318,
      columnNumber: 65
    }, this),
    definition.features.map((key) => {
      const feature = edit.editor.featuredefs.find((item) => item.key === key);
      return feature && /* @__PURE__ */ jsxDEV(
        FeatureControl,
        {
          definition: feature,
          value: edit.features[key] ?? "",
          onChange: (value) => edit.onFeatureChange(key, value),
          palette: edit.palette,
          strings: edit.editor.strings,
          upload: edit.editor.imageupload,
          onUploaded: edit.onImageUploaded,
          onPaletteChange: edit.onPaletteChange
        },
        key,
        false,
        {
          fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
          lineNumber: 322,
          columnNumber: 21
        },
        this
      );
    })
  ] }, void 0, true, {
    fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
    lineNumber: 315,
    columnNumber: 9
  }, this);
}
__name(ZoneControls, "ZoneControls");
const highlightedElement = /* @__PURE__ */ __name((zone) => {
  const element = document.querySelector(".flexium-editzone--active");
  const part = zone === "filters" && element?.closest(`#${FILTERS_DRAWER}`) || element;
  const rect = part?.getBoundingClientRect();
  return part && rect && rect.width > 0 && rect.right > 0 && rect.left < window.innerWidth ? part : null;
}, "highlightedElement");
const useFiltersDrawer = /* @__PURE__ */ __name((needed) => {
  useEffect(() => {
    const drawer = document.getElementById(FILTERS_DRAWER);
    if (!needed || !drawer || drawer.classList.contains("show") || !window.matchMedia(WIDE).matches) {
      return void 0;
    }
    document.querySelector(`[data-toggler="drawers"][data-action="toggle"][data-target="${FILTERS_DRAWER}"]`)?.click();
    return () => {
      if (drawer.classList.contains("show")) {
        drawer.querySelector('[data-action="closedrawer"]')?.click();
      }
    };
  }, [needed]);
}, "useFiltersDrawer");
function Spotlight({ zone }) {
  const [rect, setRect] = useState(null);
  useEffect(() => {
    const measure = /* @__PURE__ */ __name(() => {
      setRect(highlightedElement(zone)?.getBoundingClientRect() ?? null);
    }, "measure");
    highlightedElement(zone)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    measure();
    const timer = window.setInterval(measure, 250);
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
    };
  }, [zone]);
  if (!rect) {
    return null;
  }
  const margin = 6;
  return /* @__PURE__ */ jsxDEV("div", { className: "flexium-spotlight", "aria-hidden": "true", style: {
    top: rect.top - margin,
    left: rect.left - margin,
    width: rect.width + 2 * margin,
    height: rect.height + 2 * margin
  } }, void 0, false, {
    fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
    lineNumber: 395,
    columnNumber: 9
  }, this);
}
__name(Spotlight, "Spotlight");
function HiddenZoneNote({ zone, edit }) {
  const [hidden, setHidden] = useState(zone === "coursepage");
  useEffect(() => {
    const timer = window.setInterval(() => setHidden(!highlightedElement(zone)), 600);
    return () => window.clearInterval(timer);
  }, [zone]);
  return hidden ? /* @__PURE__ */ jsxDEV("p", { className: "flexium-editpanel__note", role: "status", children: [
    /* @__PURE__ */ jsxDEV("i", { className: "fa fa-circle-info me-2", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
      lineNumber: 422,
      columnNumber: 13
    }, this),
    str(edit.editor.strings, zone === "coursepage" ? "editzone_otherpage" : "editzone_notshown")
  ] }, void 0, true, {
    fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
    lineNumber: 421,
    columnNumber: 9
  }, this) : null;
}
__name(HiddenZoneNote, "HiddenZoneNote");
function Accordion({ edit }) {
  const id = useId();
  const strings = edit.editor.strings;
  return /* @__PURE__ */ jsxDEV("div", { className: "flexium-editpanel__accordion", children: Object.entries(ZONE_GROUPS).map(([group, zones]) => /* @__PURE__ */ jsxDEV("div", { className: "flexium-editpanel__group", role: "group", "aria-labelledby": `${id}-group-${group}`, children: [
    /* @__PURE__ */ jsxDEV("h3", { id: `${id}-group-${group}`, className: "flexium-editpanel__grouptitle", children: str(strings, `editgroup_${group}`) }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
      lineNumber: 442,
      columnNumber: 13
    }, this),
    zones.map((zone) => {
      const open = edit.focus === zone;
      return /* @__PURE__ */ jsxDEV("section", { className: `flexium-editpanel__section${open ? " is-open" : ""}`, "data-zone": zone, children: [
        /* @__PURE__ */ jsxDEV("h4", { className: "flexium-editpanel__sectionheading", children: /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            id: `${id}-${zone}`,
            "aria-expanded": open,
            "aria-controls": `${id}-${zone}-body`,
            className: "flexium-editpanel__sectiontoggle",
            onClick: () => edit.setFocus(open ? "" : zone),
            children: [
              str(strings, `editzone_${zone}`),
              /* @__PURE__ */ jsxDEV("i", { className: `fa fa-chevron-${open ? "up" : "down"}`, "aria-hidden": "true" }, void 0, false, {
                fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
                lineNumber: 451,
                columnNumber: 33
              }, this)
            ]
          },
          void 0,
          true,
          {
            fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
            lineNumber: 448,
            columnNumber: 29
          },
          this
        ) }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
          lineNumber: 447,
          columnNumber: 25
        }, this),
        /* @__PURE__ */ jsxDEV(
          "div",
          {
            id: `${id}-${zone}-body`,
            className: "flexium-editpanel__sectionbody",
            hidden: !open,
            role: "region",
            "aria-labelledby": `${id}-${zone}`,
            children: [
              open && /* @__PURE__ */ jsxDEV(HiddenZoneNote, { zone, edit }, void 0, false, {
                fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
                lineNumber: 456,
                columnNumber: 38
              }, this),
              open && /* @__PURE__ */ jsxDEV(ZoneControls, { zone, edit }, void 0, false, {
                fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
                lineNumber: 457,
                columnNumber: 38
              }, this)
            ]
          },
          void 0,
          true,
          {
            fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
            lineNumber: 454,
            columnNumber: 25
          },
          this
        )
      ] }, zone, true, {
        fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
        lineNumber: 446,
        columnNumber: 21
      }, this);
    })
  ] }, group, true, {
    fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
    lineNumber: 441,
    columnNumber: 13
  }, this)) }, void 0, false, {
    fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
    lineNumber: 439,
    columnNumber: 9
  }, this);
}
__name(Accordion, "Accordion");
function EditSidePanel() {
  const edit = useEditZones();
  const id = useId();
  const active = edit?.active ?? "";
  const close = edit?.setActive;
  const highlighted = active === "all" ? edit?.focus ?? "" : active;
  useFiltersDrawer(DRAWER_ZONES.includes(highlighted));
  useEffect(() => {
    if (!active || !close) {
      return void 0;
    }
    const onKey = /* @__PURE__ */ __name((event) => event.key === "Escape" && close(""), "onKey");
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, close]);
  if (!edit || !active) {
    return null;
  }
  const strings = edit.editor.strings;
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    highlighted && /* @__PURE__ */ jsxDEV(Spotlight, { zone: highlighted }, void 0, false, {
      fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
      lineNumber: 494,
      columnNumber: 25
    }, this),
    /* @__PURE__ */ jsxDEV("aside", { className: "flexium-editpanel", "aria-labelledby": `${id}-title`, children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flexium-editpanel__header", children: [
        /* @__PURE__ */ jsxDEV("h2", { id: `${id}-title`, className: "flexium-editpanel__title", children: [
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-wand-magic-sparkles me-2", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
            lineNumber: 498,
            columnNumber: 21
          }, this),
          str(strings, `editzone_${active}`)
        ] }, void 0, true, {
          fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
          lineNumber: 497,
          columnNumber: 17
        }, this),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "btn-close",
            "aria-label": str(strings, "editor_closepanel"),
            onClick: () => edit.setActive("")
          },
          void 0,
          false,
          {
            fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
            lineNumber: 501,
            columnNumber: 17
          },
          this
        )
      ] }, void 0, true, {
        fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
        lineNumber: 496,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flexium-editpanel__body", children: [
        /* @__PURE__ */ jsxDEV("p", { className: "flexium-feature__help mb-3", children: str(strings, "editor_aftersave") }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
          lineNumber: 505,
          columnNumber: 17
        }, this),
        active === "all" ? /* @__PURE__ */ jsxDEV(Accordion, { edit }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
          lineNumber: 506,
          columnNumber: 37
        }, this) : /* @__PURE__ */ jsxDEV(ZoneControls, { zone: active, edit }, void 0, false, {
          fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
          lineNumber: 506,
          columnNumber: 65
        }, this)
      ] }, void 0, true, {
        fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
        lineNumber: 504,
        columnNumber: 13
      }, this)
    ] }, void 0, true, {
      fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
      lineNumber: 495,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "public/theme/flexium/js/esm/src/catalog/EditZones.tsx",
    lineNumber: 493,
    columnNumber: 9
  }, this);
}
__name(EditSidePanel, "EditSidePanel");
export {
  EditSidePanel,
  EditZone,
  EditZonesProvider,
  ExternalZone,
  Spotlight,
  ZONES,
  useEditZones
};
//# sourceMappingURL=EditZones.dev.js.map
