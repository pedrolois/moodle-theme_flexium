<?php
// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

namespace theme_flexium\local;

use theme_flexium\local\footer\footer;

/**
 * Moodle's "?" footer button (bottom right of every page, Boost's footer popover): shown or hidden, and its colours.
 *
 * Shown or hidden is the "Moodle's footer button" switch of the footer layout (style.moodlebutton), so the footer
 * editor and the help button wand change the same thing. The colours are theme_flexium/helpbuttonbg and
 * theme_flexium/helpbuttoncolour, applied at runtime by appearance (no SCSS recompilation).
 *
 * @package   theme_flexium
 * @author    Pedro Luis Garcia Leiva
 * @copyright 2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class helpbutton {
    /**
     * Saved style.
     *
     * @return array ['show' => bool, 'background' => colour or '', 'colour' => colour or '']
     */
    public static function get(): array {
        $layout = footer::get_layout();
        return [
            'show' => ($layout['style']['moodlebutton'] ?? true) !== false,
            'background' => backgrounds::clean_colour((string) \theme_flexium\local\config::get('helpbuttonbg')),
            'colour' => backgrounds::clean_colour((string) \theme_flexium\local\config::get('helpbuttoncolour')),
        ];
    }

    /**
     * Save the style, logging the changes like the admin settings do.
     *
     * @param bool $show
     * @param string $background colour or '' for the theme's
     * @param string $colour icon colour or '' for the theme's
     * @return array the saved style, see get()
     */
    public static function save(bool $show, string $background, string $colour): array {
        $layout = footer::get_layout();
        if (($layout['style']['moodlebutton'] ?? true) !== $show) {
            $layout['style']['moodlebutton'] = $show;
            footer::save($layout);
        }
        $values = [
            'helpbuttonbg' => backgrounds::clean_colour($background),
            'helpbuttoncolour' => backgrounds::clean_colour($colour),
        ];
        foreach ($values as $name => $value) {
            $old = \theme_flexium\local\config::get($name);
            if ((string) $old !== $value) {
                \theme_flexium\local\config::set($name, $value);
                add_to_config_log($name, $old === false ? null : $old, $value, 'theme_flexium');
            }
        }
        return self::get();
    }

    /**
     * CSS of the colours. Mirrored by buttonCss() in js/esm/src/margins/HelpButtonWand.tsx (live preview).
     *
     * @param string $background
     * @param string $colour
     * @return string
     */
    public static function css(string $background, string $colour): string {
        $rules = (backgrounds::is_colour($background) ? "background-color: {$background} !important; " : '')
            . (backgrounds::is_colour($colour) ? "color: {$colour} !important; " : '');
        return $rules === '' ? '' : "#page-footer .btn-footer-popover { {$rules}}\n";
    }

    /**
     * CSS of the saved colours, for the page head.
     *
     * @return string
     */
    public static function page_css(): string {
        return self::css(
            (string) \theme_flexium\local\config::get('helpbuttonbg'),
            (string) \theme_flexium\local\config::get('helpbuttoncolour')
        );
    }
}
