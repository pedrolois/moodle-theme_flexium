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

namespace theme_flexium\external;

use core\context\system as context_system;
use core_external\external_api;
use core_external\external_function_parameters;
use core_external\external_single_structure;
use core_external\external_value;
use theme_flexium\local\helpbutton;

/**
 * Web service saving the style of Moodle's "?" footer button from the help button wand (site administrators, edit
 * mode): shown or hidden, background and icon colours.
 *
 * @package   theme_flexium
 * @author    Pedro Luis Garcia Leiva
 * @copyright 2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class save_help_button extends external_api {
    /**
     * Webservice parameters.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'show' => new external_value(PARAM_BOOL, 'Whether the button is shown'),
            'background' => new external_value(PARAM_RAW_TRIMMED, 'Background colour (#rrggbb) or empty for the theme default'),
            'colour' => new external_value(PARAM_RAW_TRIMMED, 'Icon colour (#rrggbb) or empty for the theme default'),
        ]);
    }

    /**
     * Save the style.
     *
     * @param bool $show
     * @param string $background
     * @param string $colour
     * @return array the saved style
     */
    public static function execute(bool $show, string $background, string $colour): array {
        $params = self::validate_parameters(self::execute_parameters(), compact('show', 'background', 'colour'));

        $context = context_system::instance();
        self::validate_context($context);
        require_capability('moodle/site:config', $context);

        return helpbutton::save($params['show'], $params['background'], $params['colour']);
    }

    /**
     * Webservice returns.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'show' => new external_value(PARAM_BOOL, 'Whether the button is shown'),
            'background' => new external_value(PARAM_RAW, 'Saved background colour'),
            'colour' => new external_value(PARAM_RAW, 'Saved icon colour'),
        ]);
    }
}
