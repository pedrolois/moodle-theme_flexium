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
use core\context\user as context_user;
use core_external\external_api;
use core_external\external_function_parameters;
use core_external\external_single_structure;
use core_external\external_value;
use theme_flexium\local\backgrounds;

/**
 * Web service adding an uploaded picture to the backgrounds of the coloured bands (site administrators, edit mode).
 *
 * The picture is first uploaded to the user's draft area with Moodle's file picker upload (repository_ajax.php); this
 * moves it into the theme's library of backgrounds, offered next to the six default headers.
 *
 * @package   theme_flexium
 * @author    Pedro Luis Garcia Leiva
 * @copyright 2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class save_background extends external_api {
    /**
     * Webservice parameters.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'draftitemid' => new external_value(PARAM_INT, 'Draft area holding the uploaded picture'),
            'filename' => new external_value(PARAM_FILE, 'Name of the uploaded picture in the draft area'),
        ]);
    }

    /**
     * Store the picture.
     *
     * @param int $draftitemid
     * @param string $filename
     * @return array ['key' => background value, 'url' => URL of the stored picture]
     */
    public static function execute(int $draftitemid, string $filename): array {
        global $USER;

        $params = self::validate_parameters(self::execute_parameters(), compact('draftitemid', 'filename'));

        $context = context_system::instance();
        self::validate_context($context);
        require_capability('moodle/site:config', $context);

        $fs = get_file_storage();
        $usercontext = context_user::instance($USER->id);
        $draft = $fs->get_file($usercontext->id, 'user', 'draft', $params['draftitemid'], '/', $params['filename']);
        if (!$draft) {
            throw new \moodle_exception('filenotfound', 'error');
        }
        try {
            return backgrounds::add($draft);
        } finally {
            // Also when the picture is refused: the draft is not needed any more.
            $fs->delete_area_files($usercontext->id, 'user', 'draft', $params['draftitemid']);
        }
    }

    /**
     * Webservice returns.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'key' => new external_value(PARAM_ALPHANUM, 'Background value to save'),
            'url' => new external_value(PARAM_URL, 'URL of the stored picture'),
        ]);
    }
}
