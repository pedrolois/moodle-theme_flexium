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
use core_external\external_multiple_structure;
use core_external\external_single_structure;
use core_external\external_value;
use theme_flexium\local\pagebackgrounds;

/**
 * Web service saving the page backgrounds of the background styles wand (site administrators, edit mode).
 *
 * @package   theme_flexium
 * @author    Pedro Luis Garcia Leiva
 * @copyright 2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class save_page_backgrounds extends external_api {
    /**
     * Webservice parameters.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'backgrounds' => new external_multiple_structure(self::item_structure(), 'Background of each scope'),
        ]);
    }

    /**
     * Save the backgrounds.
     *
     * @param array $backgrounds list of ['scope', 'value']
     * @return array the saved backgrounds, as a list
     */
    public static function execute(array $backgrounds): array {
        $params = self::validate_parameters(self::execute_parameters(), ['backgrounds' => $backgrounds]);

        $context = context_system::instance();
        self::validate_context($context);
        require_capability('moodle/site:config', $context);

        $byscope = array_column($params['backgrounds'], 'value', 'scope');
        $saved = pagebackgrounds::save($byscope);
        return array_map(fn($scope, $value) => ['scope' => $scope, 'value' => $value], array_keys($saved), $saved);
    }

    /**
     * The background of one scope.
     *
     * @return external_single_structure
     */
    private static function item_structure(): external_single_structure {
        return new external_single_structure([
            'scope' => new external_value(PARAM_ALPHA, 'site, home or catalog'),
            'value' => new external_value(PARAM_RAW_TRIMMED, 'Colour (#rrggbb), picture value or empty for the theme default'),
        ]);
    }

    /**
     * Webservice returns.
     *
     * @return external_multiple_structure
     */
    public static function execute_returns(): external_multiple_structure {
        return new external_multiple_structure(self::item_structure());
    }
}
