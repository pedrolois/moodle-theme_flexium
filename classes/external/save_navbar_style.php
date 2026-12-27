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
use theme_flexium\local\backgrounds;

/**
 * Web service saving the style of the top navigation bar from the navbar wand (site administrators, edit mode).
 *
 * A colour goes to the "Navigation bar colour" setting (navbarbg); a gradient or picture to navbarbackground. The
 * text colour is the "Navigation bar text colour" setting (navbartext); the selected and hovered items have their own
 * colours (navbaractivebg, navbaractivetext).
 *
 * @package   theme_flexium
 * @author    Pedro Luis Garcia Leiva
 * @copyright 2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class save_navbar_style extends external_api {
    /**
     * Webservice parameters.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'background' => new external_value(PARAM_RAW_TRIMMED, 'Colour, gradient, picture value or empty for the theme default'),
            'text' => new external_value(PARAM_RAW_TRIMMED, 'Text colour (#rrggbb) or empty for the theme default'),
            'activebg' => new external_value(
                PARAM_RAW_TRIMMED,
                'Background of the selected and hovered items (#rrggbb), empty to follow the text colour',
                VALUE_DEFAULT,
                ''
            ),
            'activetext' => new external_value(
                PARAM_RAW_TRIMMED,
                'Text colour of the selected and hovered items (#rrggbb), empty to follow the text colour',
                VALUE_DEFAULT,
                ''
            ),
        ]);
    }

    /**
     * Save the style.
     *
     * @param string $background
     * @param string $text
     * @param string $activebg
     * @param string $activetext
     * @return array the saved style
     */
    public static function execute(string $background, string $text, string $activebg = '', string $activetext = ''): array {
        $params = self::validate_parameters(
            self::execute_parameters(),
            compact('background', 'text', 'activebg', 'activetext')
        );

        $context = context_system::instance();
        self::validate_context($context);
        require_capability('moodle/site:config', $context);

        // Colours from the settings page the wand cannot edit (e.g. with transparency) stay as they are when unchanged.
        $oldbg = (string) \theme_flexium\local\config::get('navbarbg');
        $oldtext = (string) \theme_flexium\local\config::get('navbartext');
        $keepbg = $params['background'] !== '' && $params['background'] === $oldbg;
        $background = $keepbg ? $oldbg : backgrounds::clean(backgrounds::clean_colour($params['background'])
            ?: $params['background'], '');
        $colour = $keepbg || backgrounds::is_colour($background);
        $values = [
            'navbarbg' => $colour ? $background : '',
            'navbarbackground' => $colour ? '' : $background,
            'navbartext' => $params['text'] !== '' && $params['text'] === $oldtext ? $oldtext
                : backgrounds::clean_colour($params['text']),
            'navbaractivebg' => backgrounds::clean_colour($params['activebg']),
            'navbaractivetext' => backgrounds::clean_colour($params['activetext']),
        ];
        foreach ($values as $name => $value) {
            $old = \theme_flexium\local\config::get($name);
            if ((string) $old !== $value) {
                \theme_flexium\local\config::set($name, $value);
                add_to_config_log($name, $old === false ? null : $old, $value, 'theme_flexium');
            }
        }
        return [
            'background' => $background,
            'text' => $values['navbartext'],
            'activebg' => $values['navbaractivebg'],
            'activetext' => $values['navbaractivetext'],
        ];
    }

    /**
     * Webservice returns.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'background' => new external_value(PARAM_RAW, 'Saved background'),
            'text' => new external_value(PARAM_RAW, 'Saved text colour'),
            'activebg' => new external_value(PARAM_RAW, 'Saved background of the selected and hovered items'),
            'activetext' => new external_value(PARAM_RAW, 'Saved text colour of the selected and hovered items'),
        ]);
    }
}
