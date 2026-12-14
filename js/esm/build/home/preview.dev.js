var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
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
 * The live preview of edit mode shows texts as visitors see them, while the editors keep them as typed.
 *
 * Like Moodle's in-place editing: the editors hold the typed text (language tags included), the page shows it run
 * through the filters by the server (theme_flexium_format_texts, the same formatting as when the page is shown). The
 * saved texts come formatted with the page (seedPreview); texts typed since are formatted in batches, shortly after
 * typing stops. Until the server answers, a multi-language text shows the part in the page language.
 *
 * @module     theme_flexium/home/preview
 * @copyright  2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useState } from "react";
import { fetchOne } from "@moodle/lms/core/ajax";
const DELAY = 350;
const BATCH = 200;
const cache = /* @__PURE__ */ new Map();
const queue = /* @__PURE__ */ new Map();
const listeners = /* @__PURE__ */ new Set();
let timer = 0;
const cacheKey = /* @__PURE__ */ __name((key, text) => `${key}\0${text}`, "cacheKey");
const interim = /* @__PURE__ */ __name((text) => {
  if (!text.includes("multilang")) {
    return text;
  }
  const lang = (document.documentElement.lang || "en").toLowerCase().replace("-", "_");
  const span = /<span(?=[^>]*class="multilang")[^>]*\slang="([a-zA-Z0-9_-]+)"[^>]*>([\s\S]*?)<\/span>/g;
  const group = /(?:<span(?=[^>]*class="multilang")[^>]*\slang="[a-zA-Z0-9_-]+"[^>]*>[\s\S]*?<\/span>\s*)+/g;
  return text.replace(group, (match) => {
    const entries = [...match.matchAll(span)].map((entry) => ({
      lang: entry[1].toLowerCase().replace("-", "_"),
      text: entry[2]
    }));
    const chosen = entries.find((entry) => entry.lang === lang) ?? entries.find((entry) => lang.startsWith(`${entry.lang}_`)) ?? entries[0];
    return chosen?.text ?? match;
  });
}, "interim");
const notify = /* @__PURE__ */ __name(() => listeners.forEach((listener) => listener()), "notify");
const flush = /* @__PURE__ */ __name(() => {
  timer = 0;
  const batch = [...queue.entries()].slice(0, BATCH);
  batch.forEach(([id]) => queue.delete(id));
  if (queue.size) {
    timer = window.setTimeout(flush, 0);
  }
  fetchOne({ methodname: "theme_flexium_format_texts", args: { texts: batch.map(([, item]) => item) } }).then((result) => batch.forEach(([id, item], index) => cache.set(id, result[index] ?? item.text))).catch(() => batch.forEach(([id, item]) => cache.set(id, interim(item.text)))).finally(notify);
}, "flush");
const formatted = /* @__PURE__ */ __name((key, text) => {
  if (text === "") {
    return text;
  }
  const id = cacheKey(key, text);
  const known = cache.get(id);
  if (known !== void 0) {
    return known;
  }
  if (!queue.has(id)) {
    queue.set(id, { key, text });
    window.clearTimeout(timer);
    timer = window.setTimeout(flush, DELAY);
  }
  return interim(text);
}, "formatted");
const isText = /* @__PURE__ */ __name((field) => (field.type === "text" || field.type === "textarea") && field.key !== "email", "isText");
const previewSettings = /* @__PURE__ */ __name((settings, fields) => {
  const result = { ...settings };
  fields.forEach((field) => {
    const value = settings[field.key];
    if (field.type === "items" && Array.isArray(value)) {
      result[field.key] = value.map((item) => item && typeof item === "object" ? previewSettings(item, field.fields ?? []) : item);
    } else if (isText(field) && typeof value === "string") {
      result[field.key] = formatted(field.key, value);
    }
  });
  return result;
}, "previewSettings");
const seedSettings = /* @__PURE__ */ __name((settings, shown, fields) => {
  if (!shown) {
    return;
  }
  fields.forEach((field) => {
    const value = settings[field.key];
    const output = shown[field.key];
    if (field.type === "items" && Array.isArray(value) && Array.isArray(output)) {
      value.forEach((item, index) => {
        if (item && typeof item === "object") {
          seedSettings(item, output[index], field.fields ?? []);
        }
      });
    } else if (isText(field) && typeof value === "string" && typeof output === "string") {
      cache.set(cacheKey(field.key, value), output);
    }
  });
}, "seedSettings");
const seedText = /* @__PURE__ */ __name((key, text, shown) => {
  if (text !== "" && typeof shown === "string") {
    cache.set(cacheKey(key, text), shown);
  }
}, "seedText");
const usePreviewTexts = /* @__PURE__ */ __name(() => {
  const [, setVersion] = useState(0);
  useEffect(() => {
    const listener = /* @__PURE__ */ __name(() => setVersion((version) => version + 1), "listener");
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);
}, "usePreviewTexts");
export {
  formatted,
  previewSettings,
  seedSettings,
  seedText,
  usePreviewTexts
};
//# sourceMappingURL=preview.dev.js.map
