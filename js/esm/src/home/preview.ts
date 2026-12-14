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

import {useEffect, useState} from 'react';
import {fetchOne} from '@moodle/lms/core/ajax';
import type {Field, Settings} from './types';

/** Wait after the last change before asking the server (milliseconds). */
const DELAY = 350;
/** Most texts per call (\theme_flexium\external\format_texts::MAX_TEXTS). */
const BATCH = 200;

/** Formatted texts, by setting key and typed text. */
const cache = new Map<string, string>();
/** Texts waiting for the server. */
const queue = new Map<string, {key: string; text: string}>();
/** Components to render again when texts arrive. */
const listeners = new Set<() => void>();
let timer = 0;

const cacheKey = (key: string, text: string): string => `${key}\u0000${text}`;

/**
 * What a multi-language text shows until the server answers: in each group of <span lang="xx" class="multilang">
 * entries, the one in the page language, else the first. Other texts are shown as typed.
 *
 * @param text
 */
const interim = (text: string): string => {
    if (!text.includes('multilang')) {
        return text;
    }
    const lang = (document.documentElement.lang || 'en').toLowerCase().replace('-', '_');
    const span = /<span(?=[^>]*class="multilang")[^>]*\slang="([a-zA-Z0-9_-]+)"[^>]*>([\s\S]*?)<\/span>/g;
    const group = /(?:<span(?=[^>]*class="multilang")[^>]*\slang="[a-zA-Z0-9_-]+"[^>]*>[\s\S]*?<\/span>\s*)+/g;
    return text.replace(group, match => {
        const entries = [...match.matchAll(span)].map(entry => ({lang: entry[1].toLowerCase().replace('-', '_'),
            text: entry[2]}));
        const chosen = entries.find(entry => entry.lang === lang)
            ?? entries.find(entry => lang.startsWith(`${entry.lang}_`)) ?? entries[0];
        return chosen?.text ?? match;
    });
};

const notify = () => listeners.forEach(listener => listener());

const flush = () => {
    timer = 0;
    const batch = [...queue.entries()].slice(0, BATCH);
    batch.forEach(([id]) => queue.delete(id));
    if (queue.size) {
        timer = window.setTimeout(flush, 0);
    }
    fetchOne<string[]>({methodname: 'theme_flexium_format_texts', args: {texts: batch.map(([, item]) => item)}})
        .then(result => batch.forEach(([id, item], index) => cache.set(id, result[index] ?? item.text)))
        // Without an answer the preview keeps the interim text: never the typed tags.
        .catch(() => batch.forEach(([id, item]) => cache.set(id, interim(item.text))))
        .finally(notify);
};

/**
 * A text as visitors see it. Asks the server for texts it has not formatted yet.
 *
 * @param key the setting the text belongs to ('html' is content, the others are strings)
 * @param text the text as typed
 */
export const formatted = (key: string, text: string): string => {
    if (text === '') {
        return text;
    }
    const id = cacheKey(key, text);
    const known = cache.get(id);
    if (known !== undefined) {
        return known;
    }
    if (!queue.has(id)) {
        queue.set(id, {key, text});
        window.clearTimeout(timer);
        timer = window.setTimeout(flush, DELAY);
    }
    return interim(text);
};

/** Whether a field holds text that the filters change (as \theme_flexium\local\home\home::format_settings()). */
const isText = (field: Field): boolean => (field.type === 'text' || field.type === 'textarea') && field.key !== 'email';

/**
 * Settings of a section or footer block with their texts as visitors see them.
 *
 * @param settings as typed
 * @param fields their field definitions
 */
export const previewSettings = (settings: Settings, fields: Field[]): Settings => {
    const result: Settings = {...settings};
    fields.forEach(field => {
        const value = settings[field.key];
        if (field.type === 'items' && Array.isArray(value)) {
            result[field.key] = value.map(item => (item && typeof item === 'object'
                ? previewSettings(item as Settings, field.fields ?? []) : item));
        } else if (isText(field) && typeof value === 'string') {
            result[field.key] = formatted(field.key, value);
        }
    });
    return result;
};

/**
 * Remember the saved texts as the server formatted them with the page, so the preview needs no call for them.
 *
 * @param settings as saved
 * @param shown the same settings formatted by the server
 * @param fields their field definitions
 */
export const seedSettings = (settings: Settings, shown: Settings | undefined, fields: Field[]): void => {
    if (!shown) {
        return;
    }
    fields.forEach(field => {
        const value = settings[field.key];
        const output = shown[field.key];
        if (field.type === 'items' && Array.isArray(value) && Array.isArray(output)) {
            value.forEach((item, index) => {
                if (item && typeof item === 'object') {
                    seedSettings(item as Settings, output[index] as Settings | undefined, field.fields ?? []);
                }
            });
        } else if (isText(field) && typeof value === 'string' && typeof output === 'string') {
            cache.set(cacheKey(field.key, value), output);
        }
    });
};

/**
 * Remember one saved text as the server formatted it.
 *
 * @param key the setting the text belongs to
 * @param text as saved
 * @param shown as formatted by the server
 */
export const seedText = (key: string, text: string, shown: string | undefined): void => {
    if (text !== '' && typeof shown === 'string') {
        cache.set(cacheKey(key, text), shown);
    }
};

/** Render the component again when formatted texts arrive. */
export const usePreviewTexts = (): void => {
    const [, setVersion] = useState(0);
    useEffect(() => {
        const listener = () => setVersion(version => version + 1);
        listeners.add(listener);
        return () => {
            listeners.delete(listener);
        };
    }, []);
};
