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
use theme_flexium\local\home\home;

/**
 * Web service running the filters on texts typed in the builders, for the live preview of edit mode (site
 * administrators).
 *
 * The editors keep the texts as typed (language tags included); the preview shows them as visitors will see them,
 * formatted exactly as when the page is shown (\theme_flexium\local\home\home::format_value()).
 *
 * @package   theme_flexium
 * @author    Pedro Luis Garcia Leiva
 * @copyright 2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class format_texts extends external_api {
    /** Most texts in one call: the preview asks for the texts changed since its last call. */
    public const MAX_TEXTS = 200;

    /**
     * Webservice parameters.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'texts' => new external_multiple_structure(new external_single_structure([
                'key' => new external_value(PARAM_ALPHANUMEXT, 'The setting the text belongs to (html: content)'),
                'text' => new external_value(PARAM_RAW, 'The text as typed'),
            ])),
        ]);
    }

    /**
     * Format the texts.
     *
     * @param array $texts list of [key, text]
     * @return string[] the formatted texts, in the same order
     */
    public static function execute(array $texts): array {
        $params = self::validate_parameters(self::execute_parameters(), ['texts' => $texts]);

        $context = context_system::instance();
        self::validate_context($context);
        require_capability('moodle/site:config', $context);

        if (count($params['texts']) > self::MAX_TEXTS) {
            throw new \invalid_parameter_exception('Too many texts');
        }
        return array_map(
            fn(array $item): string => $item['text'] === '' ? '' : home::format_value($item['key'], $item['text']),
            $params['texts']
        );
    }

    /**
     * Webservice returns.
     *
     * @return external_multiple_structure
     */
    public static function execute_returns(): external_multiple_structure {
        return new external_multiple_structure(new external_value(PARAM_RAW, 'The formatted text'));
    }
}
