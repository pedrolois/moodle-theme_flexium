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

import {useEffect, useId, useState} from 'react';
import {fetchOne} from '@moodle/lms/core/ajax';
import {ColourInput, contrastRatio, showPreview} from '@moodle/lms/theme_flexium/home/Background';

interface Style {
    show: boolean;
    /** Background colour or '' (theme default). */
    background: string;
    /** Icon colour or '' (theme default). */
    colour: string;
}

interface HelpButtonWandProps extends Style {
    strings: Record<string, string>;
}

/** Colours of Boost's button (text-bg-secondary) when none are set, for the contrast check. */
const DEFAULT_BACKGROUND = '#ced4da';
const DEFAULT_COLOUR = '#1d2125';

/**
 * CSS of the colours, as \theme_flexium\local\helpbutton::css() (written after it, so the preview wins).
 *
 * @param style
 */
const buttonCss = ({background, colour}: Style): string => {
    const rules = (background ? `background-color: ${background} !important; ` : '')
        + (colour ? `color: ${colour} !important; ` : '');
    return rules ? `#page-footer .btn-footer-popover { ${rules}}` : '';
};

/**
 * Show or hide the button on the page: the footer's body class.
 *
 * @param show
 */
const showButton = (show: boolean) => document.body.classList.toggle('flexium-nomoodlefooter', !show);

export default function HelpButtonWand({show, background, colour, strings}: HelpButtonWandProps) {
    const id = useId();
    const str = (key: string, a = '') => (strings[key] ?? key).replace('{$a}', a);
    const initial: Style = {show, background, colour};
    const [saved, setSaved] = useState<Style>(initial);
    const [draft, setDraft] = useState<Style>(initial);
    const [open, setOpen] = useState(false);
    const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

    const dirty = JSON.stringify(saved) !== JSON.stringify(draft);
    const css = buttonCss(draft);

    // Live preview. It stays after saving: the CSS the page was loaded with is the old one.
    useEffect(() => {
        if (css === buttonCss(initial)) {
            return undefined;
        }
        return showPreview('flexium-helpbutton-preview', 'theme-flexium-helpbutton', css);
    }, [css]);

    useEffect(() => {
        showButton(draft.show);
    }, [draft.show]);

    // The footer editor (or this wand) saved "Moodle's footer button": take the new value, so saving here keeps it.
    useEffect(() => {
        const listener = (event: Event) => {
            const {show: saved} = (event as CustomEvent<{show: boolean}>).detail;
            setSaved(current => ({...current, show: saved}));
            setDraft(current => ({...current, show: saved}));
        };
        document.addEventListener('flexium:moodlebutton', listener);
        return () => document.removeEventListener('flexium:moodlebutton', listener);
    }, []);

    const change = (next: Partial<Style>) => {
        setDraft({...draft, ...next});
        setStatus('idle');
    };

    const save = () => {
        setStatus('saving');
        fetchOne<Style>({methodname: 'theme_flexium_save_help_button', args: draft})
            .then(result => {
                setSaved(result);
                setDraft(result);
                setStatus('saved');
                document.dispatchEvent(new CustomEvent('flexium:moodlebutton', {detail: {show: result.show}}));
                return result;
            })
            .catch(() => setStatus('error'));
    };

    const contrast = contrastRatio(draft.colour || DEFAULT_COLOUR, draft.background || DEFAULT_BACKGROUND);

    const panel = open && (
        <section id={`${id}-panel`} className="flexium-marginspanel flexium-marginspanel--helpbutton"
            aria-labelledby={`${id}-title`}>
            <div className="flexium-marginspanel__header">
                <h2 id={`${id}-title`} className="h6 m-0">
                    <i className="fa fa-circle-question me-2" aria-hidden="true"></i>{str('helpbutton_title')}
                </h2>
                <button type="button" className="btn-close" aria-label={str('editor_closepanel')}
                    onClick={() => setOpen(false)}></button>
            </div>
            <p className="flexium-marginspanel__help">{str('helpbutton_help')}</p>

            <div className="form-check form-switch mb-2">
                <input id={`${id}-show`} type="checkbox" role="switch" className="form-check-input" checked={draft.show}
                    onChange={event => change({show: event.target.checked})} />
                <label htmlFor={`${id}-show`} className="form-check-label">{str('helpbutton_show')}</label>
            </div>

            <label htmlFor={`${id}-background`} className="flexium-marginspanel__label d-block">
                {str('helpbutton_background')}
            </label>
            <ColourInput id={`${id}-background`} value={draft.background} onChange={value => change({background: value})}
                strings={strings} />
            <label htmlFor={`${id}-colour`} className="flexium-marginspanel__label d-block mt-2">
                {str('helpbutton_colour')}
            </label>
            <ColourInput id={`${id}-colour`} value={draft.colour} onChange={value => change({colour: value})}
                strings={strings} />
            {contrast < 3 && (
                <div className="alert alert-warning py-2 px-3 mt-2 mb-0 small" role="alert">
                    {str('helpbutton_contrast', contrast.toFixed(1))}
                </div>
            )}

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
            <button type="button" className="btn btn-primary btn-sm flexium-marginswand flexium-marginswand--helpbutton"
                aria-expanded={open} aria-controls={`${id}-panel`} title={str('helpbutton_title')}
                aria-label={str('helpbutton_title')} onClick={() => setOpen(!open)}>
                <i className="fa fa-wand-magic-sparkles" aria-hidden="true"></i>
            </button>
            {panel}
        </>
    );
}
