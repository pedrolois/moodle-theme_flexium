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

import {useEffect, useId, useState} from 'react';
import {createPortal} from 'react-dom';
import {fetchOne} from '@moodle/lms/core/ajax';
import type {ImageUpload} from '@moodle/lms/theme_flexium/catalog/types';
import BackgroundPicker, {ColourInput, contrastRatio, cssImage, isColour, isLightColour, parseGradient,
    showPreview, usePalette, type Palette} from '@moodle/lms/theme_flexium/home/Background';

interface Style {
    /** Colour, gradient, picture value or '' (theme default). */
    background: string;
    /** Text colour or '' (theme default). */
    text: string;
    /** Background of the selected and hovered items, '' to follow the text colour. */
    activebg: string;
    /** Text colour of the selected and hovered items, '' to follow the text colour. */
    activetext: string;
}

interface NavbarWandProps extends Style {
    palette: Palette;
    upload: ImageUpload | null;
    strings: Record<string, string>;
}

/** The bar, as in \theme_flexium\local\appearance::get_runtime_css() (light colour mode). */
const SCOPE = 'html:not([data-bs-theme="dark"]) .navbar.fixed-top';

/** Text colour of the bar when none is set (Bootstrap's body colour). */
const DEFAULT_TEXT = '#1d2125';

/**
 * CSS of the selected and hovered items, as appearance::navbar_active_css(): without their own colours they follow the
 * text colour, on a translucent tint of it.
 *
 * @param text
 * @param activebg
 * @param activetext
 */
const activeCss = (text: string, activebg: string, activetext: string): string => {
    const background = activebg || (text ? `color-mix(in srgb, ${text} 18%, transparent)` : '');
    const colour = activetext || text;
    const rules = (background ? `background-color: ${background} !important; ` : '')
        + (colour ? `color: ${colour} !important; ` : '');
    return rules
        ? `${SCOPE} .mds-nav-pill:hover, ${SCOPE} .mds-nav-pill:focus-visible, ${SCOPE} .mds-nav-pill--selected { ${rules}}\n`
        : '';
};

/**
 * CSS of the bar style, as appearance::get_runtime_css() (written after it, so the preview wins).
 *
 * @param style
 * @param palette
 */
const navbarCss = ({background, text, activebg, activetext}: Style, palette: Palette): string => {
    const image = cssImage(background, palette);
    let css = '';
    if (isColour(background)) {
        css = `${SCOPE} { background-color: ${background} !important; border-bottom-color: transparent; }\n`;
    } else if (image) {
        css = `${SCOPE} { background-image: ${image} !important; background-size: cover; background-position: center;`
            + ' border-bottom-color: transparent; }\n';
    }
    if (text) {
        css += `${SCOPE}, ${SCOPE} .nav-link, ${SCOPE} .navbar-brand, ${SCOPE} .btn, ${SCOPE} .icon,`
            + ` ${SCOPE} .usermenu .login a, ${SCOPE} .mds-nav-pill:not(.mds-nav-pill--selected),`
            + ` ${SCOPE} .mds-switch-label { color: ${text} !important; }\n`;
    }
    return css + activeCss(text, activebg, activetext);
};

/**
 * Colours the text is read on: the colour, or both ends of a gradient; none for pictures and the default.
 *
 * @param background
 */
const backgroundColours = (background: string): string[] => {
    if (isColour(background)) {
        return [background];
    }
    const gradient = parseGradient(background);
    return gradient ? [gradient.from, gradient.to] : [];
};

/**
 * Lowest contrast between the text and the colours it is read on (null for pictures and the default), and a
 * readable text colour.
 *
 * @param style
 */
const textContrast = ({background, text}: Style): {contrast: number | null; suggested: string} => {
    const colours = backgroundColours(background);
    if (!colours.length) {
        return {contrast: null, suggested: '#ffffff'};
    }
    const textcolour = text || DEFAULT_TEXT;
    return {
        contrast: Math.min(...colours.map(colour => contrastRatio(textcolour, colour))),
        suggested: colours.every(colour => isLightColour(colour)) ? DEFAULT_TEXT : '#ffffff',
    };
};

export default function NavbarWand({background, text, activebg, activetext, palette: savedpalette, upload,
        strings}: NavbarWandProps) {
    const initial: Style = {background, text, activebg, activetext};
    const id = useId();
    const str = (key: string, a = '') => (strings[key] ?? key).replace('{$a}', a);
    const [saved, setSaved] = useState<Style>(initial);
    const [draft, setDraft] = useState<Style>(initial);
    const [palette, setPalette] = usePalette(savedpalette);
    const [open, setOpen] = useState(false);
    const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
    // The wand lives in the bar, before the user menu.
    const [slot, setSlot] = useState<HTMLElement | null>(null);

    useEffect(() => {
        const usernav = document.getElementById('usernavigation');
        if (!usernav) {
            return undefined;
        }
        const element = document.createElement('div');
        element.className = 'flexium-navbarwand d-flex align-items-center me-2';
        usernav.prepend(element);
        setSlot(element);
        return () => element.remove();
    }, []);

    const dirty = JSON.stringify(saved) !== JSON.stringify(draft);

    // Live preview. It stays after saving: the CSS the page was loaded with is the old one.
    const changed = JSON.stringify(draft) !== JSON.stringify(initial);
    useEffect(() => {
        if (!changed) {
            return undefined;
        }
        return showPreview('flexium-navbar-preview', 'theme-flexium-navbar', navbarCss(draft, palette));
    }, [draft, palette, changed]);

    const change = (next: Partial<Style>) => {
        setDraft({...draft, ...next});
        setStatus('idle');
    };

    const save = () => {
        setStatus('saving');
        fetchOne<Style>({methodname: 'theme_flexium_save_navbar_style', args: draft})
            .then(result => {
                setSaved(result);
                setDraft(result);
                setStatus('saved');
                return result;
            })
            .catch(() => setStatus('error'));
    };

    const {contrast, suggested} = textContrast(draft);
    const picture = draft.background !== '' && !isColour(draft.background) && !parseGradient(draft.background);

    const panel = open && (
        <section id={`${id}-panel`} className="flexium-marginspanel flexium-marginspanel--navbar"
            aria-labelledby={`${id}-title`}>
            <div className="flexium-marginspanel__header">
                <h2 id={`${id}-title`} className="h6 m-0">
                    <i className="fa fa-window-maximize me-2" aria-hidden="true"></i>{str('navbar_title')}
                </h2>
                <button type="button" className="btn-close" aria-label={str('editor_closepanel')}
                    onClick={() => setOpen(false)}></button>
            </div>
            <p className="flexium-marginspanel__help">{str('navbar_help')}</p>

            <p className="flexium-marginspanel__label mb-1">{str('navbar_background')}</p>
            <BackgroundPicker value={draft.background} onChange={value => change({background: value})} palette={palette}
                label={str('navbar_background')} strings={strings} colour upload={upload} onPaletteChange={setPalette}
                help={false} />
            <p className="flexium-feature__help">{str('navbar_picturesize')}</p>
            {draft.background !== '' && (
                <button type="button" className="btn btn-link btn-sm p-0 mb-2" onClick={() => change({background: ''})}>
                    <i className="fa fa-rotate-left me-1" aria-hidden="true"></i>{str('navbar_default')}
                </button>
            )}

            <label htmlFor={`${id}-text`} className="flexium-marginspanel__label d-block mt-2">{str('navbar_text')}</label>
            <ColourInput id={`${id}-text`} value={draft.text} onChange={value => change({text: value})} strings={strings} />
            {contrast !== null && contrast < 4.5 && (
                <div className="alert alert-warning py-2 px-3 mt-2 mb-0 small" role="alert">
                    {str('navbar_contrast', contrast.toFixed(1))}
                    <button type="button" className="btn btn-link btn-sm p-0 ms-1 align-baseline"
                        onClick={() => change({text: suggested})}>{str('navbar_suggest')}</button>
                </div>
            )}
            {picture && <p className="flexium-feature__help mt-2">{str('navbar_picturetext')}</p>}

            <fieldset className="mt-3">
                <legend className="flexium-marginspanel__label mb-1">{str('navbar_active')}</legend>
                <p className="flexium-feature__help">{str('navbar_activehelp')}</p>
                <label htmlFor={`${id}-activebg`} className="small d-block">{str('navbar_activebg')}</label>
                <ColourInput id={`${id}-activebg`} value={draft.activebg} onChange={value => change({activebg: value})}
                    strings={strings} />
                <label htmlFor={`${id}-activetext`} className="small d-block mt-2">{str('navbar_activetext')}</label>
                <ColourInput id={`${id}-activetext`} value={draft.activetext}
                    onChange={value => change({activetext: value})} strings={strings} />
            </fieldset>

            <div className={`flexium-marginspanel__actions${dirty ? ' is-dirty' : ''}`}>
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
                <button type="button" className={`btn btn-sm ${dirty ? 'btn-danger' : 'btn-primary'}`}
                    disabled={!dirty || status === 'saving'}
                    onClick={save}>{str('editor_save')}</button>
            </div>
        </section>
    );

    return (
        <>
            {slot && createPortal(
                <button type="button" className="btn btn-primary btn-sm rounded-pill flexium-navbarwand__btn"
                    aria-expanded={open} aria-controls={`${id}-panel`} title={str('navbar_title')}
                    onClick={() => setOpen(!open)}>
                    <i className="fa fa-wand-magic-sparkles me-1" aria-hidden="true"></i>{str('navbar_wand')}
                </button>,
                slot
            )}
            {panel}
        </>
    );
}
