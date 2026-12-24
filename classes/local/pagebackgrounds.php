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

/**
 * Page background (behind the page content box), per scope: the whole site, the home page or the course catalogue.
 * Home and catalogue values, when set, override the whole site one.
 *
 * A background is a colour (#rrggbb) or a picture: a default header or an uploaded one (see backgrounds). Stored as
 * JSON in theme_flexium/pagebackgrounds, edited with the page background wand (edit mode, site administrators) and
 * applied at runtime by appearance (no SCSS recompilation). It is drawn over the "Page background colour" and
 * "Page background image" theme settings.
 *
 * @package   theme_flexium
 * @author    Pedro Luis Garcia Leiva
 * @copyright 2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class pagebackgrounds {
    /**
     * Saved backgrounds.
     *
     * @return array scope (margins::SCOPES) => background value, '' for the theme's
     */
    public static function get(): array {
        $raw = json_decode((string) \theme_flexium\local\config::get('pagebackgrounds'), true);
        return self::clean(is_array($raw) ? $raw : []);
    }

    /**
     * Normalise backgrounds: every scope, a colour, a picture value or ''.
     *
     * @param array $values scope => mixed
     * @return array
     */
    public static function clean(array $values): array {
        $clean = [];
        foreach (array_keys(margins::SCOPES) as $scope) {
            $value = $values[$scope] ?? '';
            $clean[$scope] = is_string($value) ? backgrounds::clean($value, '') : '';
        }
        return $clean;
    }

    /**
     * Save backgrounds, logging the change like the admin settings do.
     *
     * @param array $values scope => background value
     * @return array the saved backgrounds, see get()
     */
    public static function save(array $values): array {
        $clean = self::clean($values);
        $old = \theme_flexium\local\config::get('pagebackgrounds');
        $new = json_encode($clean);
        if ($old !== $new) {
            \theme_flexium\local\config::set('pagebackgrounds', $new);
            add_to_config_log('pagebackgrounds', $old === false ? null : $old, $new, 'theme_flexium');
        }
        return $clean;
    }

    /**
     * CSS applying the backgrounds. Pictures cover the window and stay still while the page scrolls.
     *
     * Mirrored by backgroundCss() in js/esm/src/margins/BackgroundWand.tsx (live preview).
     *
     * @param array $values see get()
     * @return string
     */
    public static function css(array $values): string {
        $css = '';
        foreach (margins::SCOPES as $scope => $body) {
            $value = $values[$scope] ?? '';
            if (backgrounds::is_colour($value)) {
                $css .= "html body{$body} { background-color: {$value}; background-image: none; }\n";
            } else if ($image = backgrounds::css_image($value)) {
                $css .= "html body{$body} { background-image: {$image}; background-size: cover;"
                    . " background-position: center; background-attachment: fixed; }\n";
            }
        }
        return $css;
    }

    /**
     * CSS of the saved backgrounds, for the page head.
     *
     * @return string
     */
    public static function page_css(): string {
        $values = self::get();
        if (!array_filter($values)) {
            return '';
        }
        return self::css($values);
    }
}
