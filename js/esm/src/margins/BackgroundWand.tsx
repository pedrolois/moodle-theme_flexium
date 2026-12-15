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

import {useEffect, useId, useState} from 'react';
import {fetchOne} from '@moodle/lms/core/ajax';
import type {ImageUpload} from '@moodle/lms/theme_flexium/catalog/types';
import BackgroundPicker, {cssImage, isColour, showPreview, usePalette, type Palette}
    from '@moodle/lms/theme_flexium/home/Background';

/** Background of each scope (site, home, catalog): colour, picture value or '' for the theme's. */
type Backgrounds = Record<string, string>;

interface BackgroundWandProps {
    backgrounds: Backgrounds;
    /** Specific scope of this page ('home', 'catalog') or '' when only the whole site applies. */
    pagescope: string;
    palette: Palette;
    /** Moodle's file picker upload, null when uploads are not available. */
    upload: ImageUpload | null;
    strings: Record<string, string>;
}

/** Body selector of each scope, as \theme_flexium\local\margins::SCOPES. */
const SCOPES: Record<string, string> = {site: '', home: '#page-site-index', catalog: '.flexium-catalogpage'};

/**
 * CSS of the backgrounds, as \theme_flexium\local\pagebackgrounds::css() (written after it, so the preview wins).
 *
 * @param backgrounds
 * @param palette
 */
const backgroundCss = (backgrounds: Backgrounds, palette: Palette): string =>
    Object.entries(SCOPES).map(([scope, body]) => {
        const value = backgrounds[scope] ?? '';
        if (isColour(value)) {
            return `html body${body} { background-color: ${value}; background-image: none; }`;
        }
        const image = cssImage(value, palette);
        if (image) {
            return `html body${body} { background-image: ${image}; background-size: cover;`
                + ' background-position: center; background-attachment: fixed; }';
        }
        return '';
    }).join('\n');

/**
 * Scope shown first: the home page or catalogue when it has its own background, else all pages.
 *
 * @param backgrounds
 * @param pagescope
 */
const startScope = (backgrounds: Backgrounds, pagescope: string): string =>
    (pagescope && backgrounds[pagescope] ? pagescope : 'site');

/**
 * "Apply to": the background shown moves to the chosen scope. To all pages: this page drops its own, so it shows the
 * same. To this page only: it becomes this page's own, and all pages get their saved one back.
 *
 * @param draft
 * @param saved
 * @param from scope edited until now
 * @param to chosen scope
 */
const moveTo = (draft: Backgrounds, saved: Backgrounds, from: string, to: string): Backgrounds => (to === 'site'
    ? {...draft, site: draft[from], [from]: ''}
    : {...draft, [to]: draft[from], site: saved.site});

export default function BackgroundWand({backgrounds, pagescope, palette: savedpalette, upload,
        strings}: BackgroundWandProps) {
    const id = useId();
    const str = (key: string, a = '') => (strings[key] ?? key).replace('{$a}', a);
    const [saved, setSaved] = useState<Backgrounds>(backgrounds);
    const [draft, setDraft] = useState<Backgrounds>(backgrounds);
    const [palette, setPalette] = usePalette(savedpalette);
    const [open, setOpen] = useState(false);
    const [scope, setScope] = useState(() => startScope(backgrounds, pagescope));
    const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

    const dirty = JSON.stringify(saved) !== JSON.stringify(draft);
    // Unsaved changes stand out in red.
    const classes = dirty ? {actions: ' is-dirty', save: 'btn-danger'} : {actions: '', save: 'btn-primary'};
    const value = draft[scope] ?? '';
    // On the home page or catalogue, their own background (when set) overrides the whole site one.
    const overridden = scope === 'site' && pagescope !== '' && Boolean(draft[pagescope]);

    // Live preview of the backgrounds being edited. It stays after saving: the CSS the page was loaded with is the
    // old one. While the whole site background is edited here, this page shows it even if it has its own.
    const preview = open && overridden ? {...draft, [pagescope]: draft.site} : draft;
    const previewCss = backgroundCss(preview, palette);
    useEffect(() => {
        if (previewCss === backgroundCss(backgrounds, savedpalette)) {
            return undefined;
        }
        return showPreview('flexium-background-preview', 'theme-flexium-pagebackgrounds', previewCss);
    }, [previewCss]);

    const applyTo = (key: string) => {
        setDraft(moveTo(draft, saved, scope, key));
        setScope(key);
        setStatus('idle');
    };

    const choose = (next: string) => {
        setDraft({...draft, [scope]: next});
        setStatus('idle');
    };

    const save = () => {
        setStatus('saving');
        fetchOne<{scope: string; value: string}[]>({
            methodname: 'theme_flexium_save_page_backgrounds',
            args: {backgrounds: Object.entries(draft).map(([key, item]) => ({scope: key, value: item}))},
        }).then(result => {
            const next: Backgrounds = {};
            result.forEach(item => {
                next[item.scope] = item.value;
            });
            setSaved(next);
            setDraft(next);
            setStatus('saved');
            return next;
        }).catch(() => setStatus('error'));
    };

    const scopes = ['site', ...(pagescope ? [pagescope] : [])];

    // Floating at the bottom left of the window, above the page margins wand.
    const wand = (
        <button type="button" className="btn btn-primary flexium-marginswand flexium-marginswand--background"
            aria-expanded={open} aria-controls={`${id}-panel`} onClick={() => setOpen(!open)}>
            <i className="fa fa-wand-magic-sparkles me-2" aria-hidden="true"></i>
            <i className="fa fa-fill-drip me-2" aria-hidden="true"></i>
            <span className="flexium-marginswand__label">{str('pagebg_title')}</span>
        </button>
    );

    const panel = open && (
        <section id={`${id}-panel`} className="flexium-marginspanel flexium-marginspanel--background"
            aria-labelledby={`${id}-title`}>
            <div className="flexium-marginspanel__header">
                <h2 id={`${id}-title`} className="h6 m-0">
                    <i className="fa fa-fill-drip me-2" aria-hidden="true"></i>{str('pagebg_title')}
                </h2>
                <button type="button" className="btn-close" aria-label={str('editor_closepanel')}
                    onClick={() => setOpen(false)}></button>
            </div>
            <p className="flexium-marginspanel__help">{str('pagebg_help')}</p>

            {scopes.length > 1 && (
                <fieldset className="flexium-marginspanel__scopes">
                    <legend className="flexium-marginspanel__label">{str('pagebg_scope')}</legend>
                    {scopes.map(key => (
                        <div key={key} className="form-check form-check-inline">
                            <input id={`${id}-scope-${key}`} type="radio" className="form-check-input" name={`${id}-scope`}
                                checked={scope === key} onChange={() => applyTo(key)} />
                            <label htmlFor={`${id}-scope-${key}`} className="form-check-label">
                                {str(`pagebg_scope_${key}`)}
                            </label>
                        </div>
                    ))}
                </fieldset>
            )}

            <BackgroundPicker value={value} onChange={choose} palette={palette} label={str('pagebg_title')}
                strings={strings} colour upload={upload} onPaletteChange={setPalette} help={false} />

            {value === ''
                ? <p className="flexium-feature__help mt-2">{str('pagebg_isdefault')}</p>
                : (
                    <button type="button" className="btn btn-link btn-sm p-0 mt-2" onClick={() => choose('')}>
                        <i className="fa fa-rotate-left me-1" aria-hidden="true"></i>{str('pagebg_default')}
                    </button>
                )}

            {overridden && (
                <div className="flexium-marginspanel__note">
                    <p className="mb-1">{str('pagebg_override')}</p>
                    <button type="button" className="btn btn-link btn-sm p-0"
                        onClick={() => {
                            setDraft({...draft, [pagescope]: ''});
                            setStatus('idle');
                        }}>
                        <i className="fa fa-eraser me-1" aria-hidden="true"></i>{str('pagebg_useall')}
                    </button>
                </div>
            )}

            <div className={`flexium-marginspanel__actions${classes.actions}`}>
                <span role="status" className="flexium-marginspanel__status">
                    {status === 'saving' && str('editor_saving')}
                    {status === 'saved' && !dirty && str('editor_saved')}
                    {status === 'error' && str('editor_error')}
                    {status !== 'saving' && dirty && str('editor_unsaved')}
                </span>
                <button type="button" className="btn btn-sm btn-outline-secondary" disabled={!dirty || status === 'saving'}
                    onClick={() => {
                        setDraft(saved);
                        setStatus('idle');
                    }}>{str('editor_reset')}</button>
                <button type="button" className={`btn btn-sm ${classes.save}`}
                    disabled={!dirty || status === 'saving'}
                    onClick={save}>{str('editor_save')}</button>
            </div>
        </section>
    );

    return (
        <>
            {wand}
            {panel}
        </>
    );
}
