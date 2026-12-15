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
 * Backgrounds of the coloured bands (hero, call to action, catalogue header, footer): the default headers, pictures
 * uploaded by site administrators, or a colour. See \theme_flexium\local\backgrounds.
 *
 * @module     theme_flexium/home/Background
 * @copyright  2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useId, useRef, useState} from 'react';
import type {CSSProperties} from 'react';
import {deleteBackground, uploadBackground} from '@moodle/lms/theme_flexium/catalog/repository';
import type {ImageUpload} from '@moodle/lms/theme_flexium/catalog/types';

/** Pictures that can be chosen: value => URL. */
export type Palette = Record<string, string>;

type Strings = Record<string, string>;

const str = (strings: Strings, key: string, a = ''): string => (strings[key] ?? key).replace('{$a}', a);

/** Event telling every picker of the page that a picture was uploaded or deleted: detail {key, url} or {key}. */
const PALETTE_EVENT = 'flexium:palette';

/**
 * The pictures to choose from, kept up to date with the uploads and deletions made in any picker of the page.
 *
 * @param initial
 */
export function usePalette(initial: Palette): [Palette, (palette: Palette | ((current: Palette) => Palette)) => void] {
    const [palette, setPalette] = useState<Palette>(initial);
    useEffect(() => {
        const listener = (event: Event) => {
            const {key, url} = (event as CustomEvent<{key: string; url?: string}>).detail;
            setPalette(current => {
                const next = {...current};
                if (url) {
                    next[key] = url;
                } else {
                    delete next[key];
                }
                return next;
            });
        };
        document.addEventListener(PALETTE_EVENT, listener);
        return () => document.removeEventListener(PALETTE_EVENT, listener);
    }, []);
    return [palette, setPalette];
}

/**
 * Show a live preview of a wand: its CSS, written in place of the part of the page head it edits (switched off
 * meanwhile, see \theme_flexium\local\appearance::runtime_css_parts()), so values set back to the theme's show it.
 *
 * @param id id of the preview style element
 * @param serverid id of the page head style element it replaces
 * @param css
 * @return what removes the preview
 */
export const showPreview = (id: string, serverid: string, css: string): (() => void) => {
    const server = document.getElementById(serverid) as HTMLStyleElement | null;
    if (server) {
        server.disabled = true;
    }
    const style = document.createElement('style');
    style.id = id;
    style.textContent = css;
    document.body.appendChild(style);
    return () => {
        style.remove();
        if (server) {
            server.disabled = false;
        }
    };
};

/** Colour offered by the colour swatch before one is chosen. */
const DEFAULT_COLOUR = '#0f6cbf';

/**
 * Whether a background value is a colour (#rrggbb).
 *
 * @param value
 */
export const isColour = (value: string): boolean => /^#[0-9a-f]{6}$/i.test(value);

/** A two-colour linear gradient. */
export interface Gradient {
    angle: number;
    from: string;
    to: string;
}

/**
 * The parts of a gradient value ("grad:<angle>:#rrggbb:#rrggbb"), null when it is not one.
 *
 * @param value
 */
export const parseGradient = (value: string): Gradient | null => {
    const match = /^grad:(\d{1,3}):(#[0-9a-f]{6}):(#[0-9a-f]{6})$/i.exec(value);
    if (!match || Number(match[1]) > 315 || Number(match[1]) % 45 !== 0) {
        return null;
    }
    return {angle: Number(match[1]), from: match[2].toLowerCase(), to: match[3].toLowerCase()};
};

/**
 * The value of a gradient.
 *
 * @param gradient
 */
export const gradientValue = ({angle, from, to}: Gradient): string => `grad:${angle}:${from}:${to}`;

/**
 * CSS of a gradient.
 *
 * @param gradient
 */
const gradientCss = ({angle, from, to}: Gradient): string => `linear-gradient(${angle}deg, ${from}, ${to})`;

/**
 * CSS background-image of a picture or gradient value, as \theme_flexium\local\backgrounds::css_image(); null for
 * colours, '' and deleted pictures.
 *
 * @param value
 * @param palette
 */
export const cssImage = (value: string, palette: Palette): string | null => {
    const gradient = parseGradient(value);
    if (gradient) {
        return gradientCss(gradient);
    }
    return palette[value] ? `url("${palette[value]}")` : null;
};

/** Suggested colours. */
const COLOURS = ['#0f6cbf', '#003865', '#5b92e5', '#0dcaf0', '#20c997', '#198754', '#ffc107', '#fd7e14',
    '#dc3545', '#d63384', '#6f42c1', '#1d2125', '#495057', '#adb5bd', '#f1f3f5', '#ffffff'];

/** Suggested gradients. */
const GRADIENTS = ['grad:135:#0f6cbf:#20c997', 'grad:135:#003865:#5b92e5', 'grad:135:#6f42c1:#d63384',
    'grad:90:#fd7e14:#dc3545', 'grad:45:#198754:#ffc107', 'grad:180:#0dcaf0:#0f6cbf', 'grad:135:#1d2125:#495057',
    'grad:180:#ffffff:#dee2e6'];

/** Gradient directions: angle => arrow. */
const DIRECTIONS: Record<number, string> = {
    '0': '↑', '45': '↗', '90': '→', '135': '↘', '180': '↓', '225': '↙', '270': '←', '315': '↖',
};

/**
 * Relative luminance of a colour (WCAG 2).
 *
 * @param hex #rrggbb
 */
const luminance = (hex: string): number => {
    const [r, g, b] = [1, 3, 5].map(start => {
        const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
        return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/**
 * Contrast ratio between two colours (WCAG 2), 1 to 21.
 *
 * @param a #rrggbb
 * @param b #rrggbb
 */
export const contrastRatio = (a: string, b: string): number => {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (light + 0.05) / (dark + 0.05);
};

/**
 * Whether dark text has more contrast than white text on a colour.
 *
 * @param hex #rrggbb
 */
export const isLightColour = (hex: string): boolean => {
    const light = luminance(hex);
    return (light + 0.05) / 0.05 > 1.05 / (light + 0.05);
};

/** Dark layer over uploaded pictures: the white text keeps a 4.5:1 contrast (WCAG 2 AA) even on a white picture. */
const PICTURE_SHADE = 'linear-gradient(rgba(0, 0, 0, .55), rgba(0, 0, 0, .55))';

export interface BandBackground {
    style: CSSProperties;
    /** Light colour: the band shows dark text. */
    light: boolean;
}

/**
 * Background of a band: a picture, a colour, or the theme colour (unknown values, such as deleted pictures).
 *
 * @param value saved background value
 * @param palette pictures that can be chosen
 */
export const bandBackground = (value: string, palette: Palette): BandBackground => {
    if (isColour(value)) {
        return {style: {backgroundColor: value}, light: isLightColour(value)};
    }
    const gradient = parseGradient(value);
    if (gradient) {
        // Light when dark text reads better on the average of both ends.
        const average = (luminance(gradient.from) + luminance(gradient.to)) / 2;
        return {style: {backgroundImage: gradientCss(gradient)}, light: (average + 0.05) / 0.05 > 1.05 / (average + 0.05)};
    }
    const image = palette[value];
    if (!image) {
        return {style: {}, light: false};
    }
    // The default headers (1 to 6) are drawn for white text; uploaded pictures can be anything.
    const shade = /^[1-6]$/.test(value) ? '' : `${PICTURE_SHADE}, `;
    return {style: {backgroundImage: `${shade}url("${image}")`}, light: false};
};

interface BackgroundPickerProps {
    value: string;
    onChange: (value: string) => void;
    palette: Palette;
    label: string;
    strings: Strings;
    /** Whether a colour can be chosen too. */
    colour?: boolean;
    /** Moodle's file picker upload; null or absent: pictures cannot be uploaded or deleted here. */
    upload?: ImageUpload | null;
    /** Called with the new palette after a picture is uploaded or deleted. */
    onPaletteChange?: (palette: Palette) => void;
    /** Show the general help under the picker (default: when a colour can be chosen). */
    help?: boolean;
}

type Status = {state: 'idle' | 'busy' | 'done' | 'error'; message?: string};

/**
 * Swatches of the pictures, the colour swatch and the upload button.
 */
export default function BackgroundPicker({value, onChange, palette, label, strings, colour = false, upload,
        onPaletteChange, help = colour}: BackgroundPickerProps) {
    const id = useId();
    const [status, setStatus] = useState<Status>({state: 'idle'});
    const manage = Boolean(upload && onPaletteChange);

    const add = (file: File | undefined) => {
        if (!file || !upload || !onPaletteChange) {
            return;
        }
        setStatus({state: 'busy'});
        uploadBackground(file, upload)
            .then(({key, url}) => {
                onPaletteChange({...palette, [key]: url});
                document.dispatchEvent(new CustomEvent(PALETTE_EVENT, {detail: {key, url}}));
                onChange(key);
                setStatus({state: 'done'});
                return key;
            })
            .catch((error: Error) => setStatus({state: 'error', message: error.message}));
    };

    const remove = (key: string) => {
        // eslint-disable-next-line no-alert
        if (!onPaletteChange || !window.confirm(str(strings, 'background_delete_confirm'))) {
            return;
        }
        deleteBackground(key)
            .then(() => {
                const next = {...palette};
                delete next[key];
                onPaletteChange(next);
                document.dispatchEvent(new CustomEvent(PALETTE_EVENT, {detail: {key}}));
                return key;
            })
            .catch((error: Error) => setStatus({state: 'error', message: error.message}));
    };

    return (
        <div className="flexium-background">
            <div className="flexium-feature__swatches" role="radiogroup" aria-label={label}>
                {Object.entries(palette).map(([key, url]) => (
                    <span key={key} className="flexium-background__item">
                        <button type="button" role="radio" aria-checked={value === key} aria-label={key}
                            className={`flexium-feature__swatch${value === key ? ' is-active' : ''}`}
                            style={{backgroundImage: `url("${url}")`}} onClick={() => onChange(key)}></button>
                        {manage && key.startsWith('img') && (
                            <button type="button" className="flexium-background__delete"
                                aria-label={str(strings, 'background_delete')} title={str(strings, 'background_delete')}
                                onClick={() => remove(key)}>
                                <i className="fa fa-xmark" aria-hidden="true"></i>
                            </button>
                        )}
                    </span>
                ))}
            </div>
            {colour && <ColourEditor id={`${id}-colour`} value={value} onChange={onChange} strings={strings} />}
            {manage && (
                <div className="flexium-feature__upload">
                    <label htmlFor={id} className={`btn btn-sm btn-outline-primary${status.state === 'busy' ? ' disabled' : ''}`}>
                        <i className="fa fa-upload me-1" aria-hidden="true"></i>
                        {str(strings, status.state === 'busy' ? 'background_uploading' : 'background_upload')}
                    </label>
                    <input id={id} type="file" className="visually-hidden" accept="image/jpeg,image/png,image/gif,image/webp"
                        disabled={status.state === 'busy'}
                        onChange={event => {
                            add(event.target.files?.[0]);
                            event.target.value = '';
                        }} />
                    <span role="status" className="flexium-feature__uploadstatus">
                        {status.state === 'done' && str(strings, 'background_uploaded')}
                        {status.state === 'error' && str(strings, 'background_uploaderror', status.message ?? '')}
                    </span>
                </div>
            )}
            {onPaletteChange && !upload && <p className="flexium-feature__help">{str(strings, 'image_noupload')}</p>}
            {help && <p className="flexium-feature__help">{str(strings, 'background_help')}</p>}
        </div>
    );
}

type Hsv = [number, number, number];

/** #rrggbb => hue (0-360), saturation and value (0-1). */
const hexToHsv = (hex: string): Hsv => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b);
    const delta = max - Math.min(r, g, b);
    let hue = 0;
    if (delta && max === r) {
        hue = ((g - b) / delta) % 6;
    } else if (delta && max === g) {
        hue = (b - r) / delta + 2;
    } else if (delta) {
        hue = (r - g) / delta + 4;
    }
    return [(hue * 60 + 360) % 360, max ? delta / max : 0, max];
};

/** Hue, saturation and value => #rrggbb. */
const hsvToHex = ([hue, saturation, value]: Hsv): string => {
    const channel = (n: number) => {
        const k = (n + hue / 60) % 6;
        const level = value - value * saturation * Math.max(0, Math.min(k, 4 - k, 1));
        return Math.round(level * 255).toString(16).padStart(2, '0');
    };
    return `#${channel(5)}${channel(3)}${channel(1)}`;
};

/** #rrggbb => the three channels (0-255), as text for the inputs. */
const hexToRgb = (hex: string): string[] => [1, 3, 5].map(i => String(parseInt(hex.slice(i, i + 2), 16)));

const clamp = (n: number): number => Math.min(1, Math.max(0, n));

interface EyeDropperResult {
    sRGBHex: string;
}

interface ColourPickerProps {
    value: string;
    onChange: (value: string) => void;
    label: string;
    strings: Strings;
}

/**
 * A colour picker shown in the panel itself, not in the browser's popup: saturation and brightness area, hue bar
 * and hexadecimal value (and the browser's eyedropper where there is one).
 */
export function ColourPicker({value, onChange, label, strings}: ColourPickerProps) {
    const colour = isColour(value) ? value.toLowerCase() : DEFAULT_COLOUR;
    const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(colour));
    const [text, setText] = useState(colour);
    const [format, setFormat] = useState<'hex' | 'rgb'>('hex');
    const [rgb, setRgb] = useState<string[]>(() => hexToRgb(colour));
    const area = useRef<HTMLDivElement>(null);

    // Follow changes from outside (a suggested colour chosen); keep the hue of greys and black.
    useEffect(() => {
        if (hsvToHex(hsv) !== colour) {
            const next = hexToHsv(colour);
            setHsv(next[1] && next[2] ? next : [hsv[0], next[1], next[2]]);
        }
        setText(colour);
        setRgb(hexToRgb(colour));
    }, [colour]);

    const update = (next: Hsv) => {
        setHsv(next);
        onChange(hsvToHex(next));
    };
    const pick = (event: React.PointerEvent<HTMLDivElement>) => {
        const box = area.current?.getBoundingClientRect();
        if (box) {
            const saturation = clamp((event.clientX - box.left) / box.width);
            update([hsv[0], saturation, 1 - clamp((event.clientY - box.top) / box.height)]);
        }
    };
    const keys: Record<string, [number, number]> = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]};
    const EyeDropper = (window as unknown as {EyeDropper?: new () => {open: () => Promise<EyeDropperResult>}}).EyeDropper;

    return (
        <div className="flexium-colourpicker">
            <div ref={area} className="flexium-colourpicker__area" role="slider" tabIndex={0}
                aria-label={label} aria-valuetext={colour}
                style={{backgroundColor: hsvToHex([hsv[0], 1, 1])}}
                onPointerDown={event => {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    pick(event);
                }}
                onPointerMove={event => event.buttons && pick(event)}
                onKeyDown={event => {
                    const step = keys[event.key];
                    if (step) {
                        event.preventDefault();
                        update([hsv[0], clamp(hsv[1] + step[0] * 0.05), clamp(hsv[2] + step[1] * 0.05)]);
                    }
                }}>
                <span className="flexium-colourpicker__handle"
                    style={{left: `${hsv[1] * 100}%`, top: `${(1 - hsv[2]) * 100}%`, backgroundColor: colour}}></span>
            </div>
            <div className="flexium-colourpicker__row">
                {EyeDropper && (
                    <button type="button" className="btn btn-sm btn-outline-secondary" title={str(strings, 'background_eyedropper')}
                        aria-label={str(strings, 'background_eyedropper')}
                        onClick={() => {
                            new EyeDropper().open().then(result => onChange(result.sRGBHex.toLowerCase())).catch(() => null);
                        }}>
                        <i className="fa fa-eye-dropper" aria-hidden="true"></i>
                    </button>
                )}
                <span className="flexium-colourpicker__preview" style={{backgroundColor: colour}}></span>
                <input type="range" className="flexium-colourpicker__hue" min={0} max={359} value={Math.round(hsv[0])}
                    aria-label={`${label}: ${str(strings, 'background_hue')}`}
                    onChange={event => update([Number(event.target.value), hsv[1], hsv[2]])} />
            </div>
            <div className="flexium-colourpicker__value">
                {format === 'hex' ? (
                    <input type="text" className="form-control form-control-sm flexium-colourpicker__hex" value={text}
                        maxLength={7} spellCheck={false} aria-label={`${label}: HEX`}
                        onChange={event => {
                            const typed = event.target.value.trim();
                            const hex = (typed.startsWith('#') ? typed : `#${typed}`).toLowerCase();
                            setText(typed);
                            if (isColour(hex)) {
                                onChange(hex);
                            }
                        }}
                        onBlur={() => setText(colour)} />
                ) : (
                    <div className="flexium-colourpicker__rgb">
                        {rgb.map((channel, index) => (
                            <input key={'RGB'[index]} type="number" min={0} max={255} inputMode="numeric"
                                className="form-control form-control-sm" value={channel}
                                aria-label={`${label}: ${'RGB'[index]}`}
                                onChange={event => {
                                    const next = [...rgb];
                                    next[index] = event.target.value;
                                    setRgb(next);
                                    const numbers = next.map(Number);
                                    if (next.every(item => item !== '')
                                            && numbers.every(item => Number.isInteger(item) && item >= 0 && item <= 255)) {
                                        onChange(`#${numbers.map(item => item.toString(16).padStart(2, '0')).join('')}`);
                                    }
                                }}
                                onBlur={() => setRgb(hexToRgb(colour))} />
                        ))}
                    </div>
                )}
                <button type="button" className="btn btn-sm btn-link flexium-colourpicker__format"
                    title={str(strings, 'background_format')} aria-label={str(strings, 'background_format')}
                    onClick={() => setFormat(format === 'hex' ? 'rgb' : 'hex')}>
                    <i className="fa fa-arrows-up-down" aria-hidden="true"></i>
                </button>
            </div>
            <div className="flexium-colourpicker__labels" aria-hidden="true">
                {format === 'hex' ? <span>HEX</span> : ['R', 'G', 'B'].map(letter => <span key={letter}>{letter}</span>)}
            </div>
        </div>
    );
}

interface ColourEditorProps {
    id: string;
    value: string;
    onChange: (value: string) => void;
    strings: Strings;
}

/**
 * A solid colour or a gradient: suggested ones, or your own (colour inputs, gradient direction).
 */
function ColourEditor({id, value, onChange, strings}: ColourEditorProps) {
    const gradient = parseGradient(value);
    const [mode, setMode] = useState<'solid' | 'gradient'>(gradient ? 'gradient' : 'solid');
    const [stop, setStop] = useState<'from' | 'to'>('from');
    const solid = isColour(value) ? value : (gradient?.from ?? DEFAULT_COLOUR);
    const current: Gradient = gradient ?? {angle: 135, from: solid, to: COLOURS[4]};
    const setGradient = (change: Partial<Gradient>) => onChange(gradientValue({...current, ...change}));

    // Follow the value when it changes from outside (reset, another choice).
    useEffect(() => {
        if (parseGradient(value)) {
            setMode('gradient');
        } else if (isColour(value)) {
            setMode('solid');
        }
    }, [value]);

    return (
        <div id={id} className="flexium-colouredit">
            <div className="flexium-colouredit__header">
                <span className="flexium-colouredit__title">
                    <i className="fa fa-palette me-1" aria-hidden="true"></i>{str(strings, 'background_colour')}
                </span>
                <div className="btn-group btn-group-sm" role="group">
                    {(['solid', 'gradient'] as const).map(key => (
                        <button key={key} type="button" aria-pressed={mode === key}
                            className={`btn ${mode === key ? 'btn-primary' : 'btn-outline-primary'}`}
                            onClick={() => {
                                setMode(key);
                                onChange(key === 'solid' ? solid : gradientValue(current));
                            }}>
                            <span className="flexium-colourpicker__dot" aria-hidden="true" style={key === 'solid'
                                ? {backgroundColor: solid}
                                : {backgroundImage: cssImage(gradientValue(current), {}) ?? undefined}}></span>
                            {str(strings, `background_${key}`)}
                        </button>
                    ))}
                </div>
            </div>
            {mode === 'solid' ? (
                <>
                    <div className="flexium-colouredit__grid" role="radiogroup" aria-label={str(strings, 'background_solid')}>
                        {COLOURS.map(colour => (
                            <button key={colour} type="button" role="radio" aria-checked={value === colour}
                                aria-label={colour} title={colour} style={{backgroundColor: colour}}
                                className={`flexium-colouredit__chip${value === colour ? ' is-active' : ''}`}
                                onClick={() => onChange(colour)}></button>
                        ))}
                    </div>
                    <ColourPicker value={solid} onChange={onChange} label={str(strings, 'background_own')} strings={strings} />
                </>
            ) : (
                <>
                    <div className="flexium-colouredit__grid" role="radiogroup"
                        aria-label={str(strings, 'background_gradient')}>
                        {GRADIENTS.map(item => (
                            <button key={item} type="button" role="radio" aria-checked={value === item}
                                aria-label={item} style={{backgroundImage: cssImage(item, {}) ?? undefined}}
                                className={`flexium-colouredit__chip${value === item ? ' is-active' : ''}`}
                                onClick={() => onChange(item)}></button>
                        ))}
                    </div>
                    <div className="flexium-colouredit__gradient">
                        <div className="btn-group btn-group-sm" role="group">
                            {(['from', 'to'] as const).map(key => (
                                <button key={key} type="button" aria-pressed={stop === key}
                                    className={`btn ${stop === key ? 'btn-secondary' : 'btn-outline-secondary'}`}
                                    onClick={() => setStop(key)}>
                                    <span className="flexium-colourpicker__dot" style={{backgroundColor: current[key]}}></span>
                                    {str(strings, `background_${key}`)}
                                </button>
                            ))}
                        </div>
                        <select className="form-select form-select-sm w-auto" value={current.angle}
                            aria-label={str(strings, 'background_direction')} title={str(strings, 'background_direction')}
                            onChange={event => setGradient({angle: Number(event.target.value)})}>
                            {Object.entries(DIRECTIONS).map(([angle, arrow]) => (
                                // U+FE0E: the arrow as text, not as an emoji.
                                <option key={angle} value={angle}>{`${arrow}\uFE0E ${angle}°`}</option>
                            ))}
                        </select>
                    </div>
                    <ColourPicker value={current[stop]} onChange={hex => setGradient({[stop]: hex})}
                        label={str(strings, `background_${stop}`)} strings={strings} />
                </>
            )}
        </div>
    );
}

interface ColourInputProps {
    id: string;
    value: string;
    onChange: (value: string) => void;
    strings: Strings;
}

/**
 * A colour, or none (the theme's colour).
 */
export function ColourInput({id, value, onChange, strings}: ColourInputProps) {
    const chosen = isColour(value) ? value : '';
    return (
        <div className="flexium-colourinput">
            <div className="flexium-colouredit__grid w-100" role="radiogroup" aria-label={str(strings, 'background_solid')}>
                {COLOURS.map(colour => (
                    <button key={colour} type="button" role="radio" aria-checked={chosen === colour} aria-label={colour}
                        title={colour} style={{backgroundColor: colour}}
                        className={`flexium-colouredit__chip${chosen === colour ? ' is-active' : ''}`}
                        onClick={() => onChange(colour)}></button>
                ))}
            </div>
            <div id={id} className="w-100">
                <ColourPicker value={chosen || DEFAULT_COLOUR} onChange={onChange}
                    label={str(strings, 'background_own')} strings={strings} />
            </div>
            {chosen
                ? (
                    <button type="button" className="btn btn-sm btn-link" onClick={() => onChange('')}>
                        {str(strings, 'background_themecolour')}
                    </button>
                )
                : <span className="flexium-colourinput__none">{str(strings, 'background_themecolour')}</span>}
        </div>
    );
}
