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
 * Backgrounds of the coloured bands (home page hero and call to action, catalogue banner, footer): the six default
 * headers, pictures uploaded by the site administrators, or a colour.
 *
 * A background is saved as a short value: a default header ("1" to "6", "custom" for the default course image), an
 * uploaded picture ("img" followed by its file id), a colour ("#rrggbb") or a two-colour linear gradient
 * ("grad:<angle>:#rrggbb:#rrggbb", the angle in degrees, a multiple of 45).
 *
 * @package   theme_flexium
 * @author    Pedro Luis Garcia Leiva
 * @copyright 2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class backgrounds {
    /** File area of the uploaded pictures (system context, item 0). */
    public const FILEAREA = 'backgrounds';

    /** Most pictures kept: a library to choose from, not a file store. */
    public const MAX = 30;

    /** Value prefix of an uploaded picture. */
    private const PREFIX = 'img';

    /** Picture types accepted: no SVG, which may carry scripts. */
    private const MIMETYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

    /**
     * Whether a value is a colour (#rrggbb).
     *
     * @param string $value
     * @return bool
     */
    public static function is_colour(string $value): bool {
        return (bool) preg_match('/^#[0-9a-f]{6}$/i', $value);
    }

    /**
     * A colour (#rrggbb, or #rgb written in full) in lower case, or '' for anything that is not one.
     *
     * @param string $value
     * @return string
     */
    public static function clean_colour(string $value): string {
        // Short colours (#rgb), allowed by the theme settings, in full.
        if (preg_match('/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i', $value, $short)) {
            $value = "#{$short[1]}{$short[1]}{$short[2]}{$short[2]}{$short[3]}{$short[3]}";
        }
        return self::is_colour($value) ? strtolower($value) : '';
    }

    /**
     * The parts of a gradient value.
     *
     * @param string $value
     * @return array|null [angle, from colour, to colour], null when it is not a gradient
     */
    public static function parse_gradient(string $value): ?array {
        if (!preg_match('/^grad:(\d{1,3}):(#[0-9a-f]{6}):(#[0-9a-f]{6})$/i', $value, $matches)) {
            return null;
        }
        $angle = (int) $matches[1];
        if ($angle > 315 || $angle % 45 !== 0) {
            return null;
        }
        return [$angle, strtolower($matches[2]), strtolower($matches[3])];
    }

    /**
     * CSS background-image of a picture or gradient value.
     *
     * @param string $value
     * @return string|null url(...) or linear-gradient(...), null for colours, '' and deleted pictures
     */
    public static function css_image(string $value): ?string {
        if ($gradient = self::parse_gradient($value)) {
            [$angle, $from, $to] = $gradient;
            return "linear-gradient({$angle}deg, {$from}, {$to})";
        }
        if (preg_match('/^' . self::PREFIX . '(\d{1,12})$/', $value, $matches)) {
            // One uploaded picture: only its file is read, not the whole library (this runs on every page).
            $file = self::library_file((int) $matches[1]);
            $url = $file ? self::url($file) : null;
        } else {
            $url = catalog\features::default_images()[$value] ?? null;
        }
        if ($url === null) {
            return null;
        }
        return 'url("' . str_replace(['"', '\\'], ['%22', '%5C'], $url) . '")';
    }

    /**
     * A saved background value, or the default when it is not one.
     *
     * Uploaded pictures that were deleted stay valid values: the band then shows its plain colour.
     *
     * @param string $value
     * @param string $default
     * @param bool $colour whether a colour or gradient is accepted
     * @return string
     */
    public static function clean(string $value, string $default, bool $colour = true): string {
        if ($colour && self::is_colour($value)) {
            return strtolower($value);
        }
        if ($colour && ($gradient = self::parse_gradient($value))) {
            return 'grad:' . implode(':', $gradient);
        }
        if (preg_match('/^(?:[1-6]|custom|' . self::PREFIX . '\d{1,12})$/', $value)) {
            return $value;
        }
        return $default;
    }

    /**
     * The uploaded pictures, oldest first.
     *
     * @return array value ("img<id>") => URL
     */
    public static function get_all(): array {
        $context = \core\context\system::instance();
        $files = get_file_storage()->get_area_files($context->id, 'theme_flexium', self::FILEAREA, 0, 'id', false);
        $pictures = [];
        foreach ($files as $file) {
            $pictures[self::PREFIX . $file->get_id()] = self::url($file);
        }
        return $pictures;
    }

    /**
     * Add a picture from the user's draft area to the library.
     *
     * @param \stored_file $draft the uploaded file
     * @return array ['key' => value to save, 'url' => URL]
     */
    public static function add(\stored_file $draft): array {
        if (!in_array($draft->get_mimetype(), self::MIMETYPES, true)) {
            throw new \moodle_exception('invalidfiletype', 'error', '', $draft->get_filename());
        }
        if (count(self::get_all()) >= self::MAX) {
            throw new \moodle_exception('background_toomany', 'theme_flexium', '', self::MAX);
        }
        $fs = get_file_storage();
        $context = \core\context\system::instance();
        $file = $fs->create_file_from_storedfile([
            'contextid' => $context->id,
            'component' => 'theme_flexium',
            'filearea' => self::FILEAREA,
            'itemid' => 0,
            'filepath' => '/',
            'filename' => $fs->get_unused_filename(
                $context->id,
                'theme_flexium',
                self::FILEAREA,
                0,
                '/',
                $draft->get_filename()
            ),
            'timemodified' => time(),
        ], $draft);
        return ['key' => self::PREFIX . $file->get_id(), 'url' => self::url($file)];
    }

    /**
     * Delete an uploaded picture. Bands still using it show their plain colour.
     *
     * @param string $key value of the picture ("img<id>")
     * @return bool whether a picture was deleted
     */
    public static function delete(string $key): bool {
        if (!preg_match('/^' . self::PREFIX . '(\d{1,12})$/', $key, $matches)) {
            return false;
        }
        $file = self::library_file((int) $matches[1]);
        if (!$file) {
            return false;
        }
        $file->delete();
        return true;
    }

    /**
     * A picture of the library by its file id.
     *
     * @param int $id
     * @return \stored_file|null null when it is not one (another file, a directory, deleted)
     */
    private static function library_file(int $id): ?\stored_file {
        $file = get_file_storage()->get_file_by_id($id);
        $context = \core\context\system::instance();
        if (
            !$file || $file->get_component() !== 'theme_flexium' || $file->get_filearea() !== self::FILEAREA
                || (int) $file->get_contextid() !== (int) $context->id || $file->is_directory()
        ) {
            return null;
        }
        return $file;
    }

    /**
     * What the editors need to upload an image (backgrounds, default course image) to the user's draft area with
     * Moodle's file picker upload (repository_ajax.php), null when the "Upload a file" repository is disabled.
     *
     * Here and not in the course renderer: the wands use it on every page, where core_course_renderer is not loaded.
     *
     * @return array|null
     */
    public static function upload_props(): ?array {
        global $CFG;
        require_once($CFG->dirroot . '/repository/lib.php');

        $context = \core\context\system::instance();
        $instances = \repository::get_instances(['type' => 'upload', 'currentcontext' => $context, 'onlyvisible' => true]);
        $instance = reset($instances);
        if (!$instance) {
            return null;
        }
        return [
            'url' => (new \core\url('/repository/repository_ajax.php', ['action' => 'upload']))->out(false),
            'repoid' => (int) $instance->id,
            'contextid' => $context->id,
            'draftitemid' => file_get_unused_draft_itemid(),
            'maxbytes' => (int) get_max_upload_file_size($CFG->maxbytes),
        ];
    }

    /**
     * Public URL of a picture; its time in the path lets browsers and proxies cache it.
     *
     * @param \stored_file $file
     * @return string
     */
    private static function url(\stored_file $file): string {
        return \core\url::make_pluginfile_url(
            $file->get_contextid(),
            'theme_flexium',
            self::FILEAREA,
            $file->get_timemodified(),
            '/',
            $file->get_filename()
        )->out(false);
    }
}
