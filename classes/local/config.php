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

use theme_flexium\hook\before_config_save;
use theme_flexium\hook\design_config;

/**
 * The Flexium settings the pages use: the saved ones, with the values of the design that applies to the current user
 * on top when an add-on provides designs (hook theme_flexium\hook\design_config).
 *
 * Without such an add-on this is get_config('theme_flexium') and set_config(…, 'theme_flexium').
 *
 * @package   theme_flexium
 * @author    Pedro Luis Garcia Leiva
 * @copyright 2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class config {
    /** @var array|null The values of the current design (from the add-ons), once per request. */
    private static ?array $overrides = null;

    /**
     * Every setting, with the values of the current design on top.
     *
     * @return \stdClass
     */
    public static function all(): \stdClass {
        // The saved settings each time (Moodle caches them), the design only once per request.
        $config = get_config('theme_flexium');
        if (self::$overrides === null) {
            if (during_initial_install()) {
                return $config;
            }
            $hook = new design_config(clone $config);
            \core\di::get(\core\hook\manager::class)->dispatch($hook);
            self::$overrides = $hook->get_overrides();
        }
        foreach (self::$overrides as $name => $value) {
            $config->{$name} = $value;
        }
        return $config;
    }

    /**
     * One setting.
     *
     * @param string $name
     * @return mixed false when unset, like get_config()
     */
    public static function get(string $name) {
        return self::all()->{$name} ?? false;
    }

    /**
     * Save one setting: into the site settings, or where an add-on takes it (for example the design being edited).
     *
     * @param string $name
     * @param string|int|bool|null $value null removes the setting
     */
    public static function set(string $name, $value): void {
        $value = $value === null ? null : (string) $value;
        $hook = new before_config_save($name, $value);
        \core\di::get(\core\hook\manager::class)->dispatch($hook);
        if (!$hook->is_taken()) {
            if ($value === null) {
                unset_config($name, 'theme_flexium');
            } else {
                set_config($name, $value, 'theme_flexium');
            }
        }
        self::reset();
    }

    /**
     * Ask the add-ons for the design again on the next call (after it changes, and between tests).
     */
    public static function reset(): void {
        self::$overrides = null;
    }
}
