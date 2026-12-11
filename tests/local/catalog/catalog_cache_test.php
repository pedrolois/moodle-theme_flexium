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

namespace theme_flexium\local\catalog;

use core_external\external_api;
use PHPUnit\Framework\Attributes\CoversClass;
use theme_flexium\external\get_catalog;

/**
 * Tests for the catalogue cache key: changing the filter settings shows in the next request, without purging caches.
 *
 * @package   theme_flexium
 * @author    Pedro Luis Garcia Leiva
 * @copyright 2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(catalog::class)]
final class catalog_cache_test extends \advanced_testcase {
    /**
     * Start a new request: Moodle keeps the formatted strings of a request, and the filter states, in memory.
     */
    private function new_request(): void {
        \cache::make_from_params(\cache_store::MODE_REQUEST, 'core_filter', 'global_filters')->purge();
        \filter_manager::reset_caches();
        \core\di::set(\core\formatting::class, new \core\formatting());
    }

    /**
     * What the catalogue shows of a course.
     *
     * @param int $courseid
     * @return array fullname and categoryname of its card
     */
    private function card(int $courseid): array {
        $result = external_api::clean_returnvalue(get_catalog::execute_returns(), get_catalog::execute());
        foreach ($result['courses'] as $course) {
            if ((int) $course['id'] === $courseid) {
                return [$course['fullname'], $course['categoryname']];
            }
        }
        $this->fail('Course not in the catalogue');
    }

    /**
     * Turning on the Multi-Language Content filter for course names after the catalogue was cached translates them.
     */
    public function test_filter_settings_change_key(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $multilang = fn(string $name) => '<span lang="de" class="multilang">' . $name . ' DE</span>'
            . '<span lang="en" class="multilang">' . $name . ' EN</span>';
        $category = $this->getDataGenerator()->create_category(['name' => $multilang('Category')]);
        $course = $this->getDataGenerator()->create_course(['category' => $category->id,
            'fullname' => $multilang('Course')]);

        // Filter off: names shown as saved (tags stripped), and cached.
        $this->assertSame(['Course DECourse EN', 'Category DECategory EN'], $this->card($course->id));
        $before = catalog::cache_key();
        $this->assertNotFalse(\cache::make('theme_flexium', 'catalogdata')->get($before));

        // The admin turns the filter on, for content and headings, and "Filter all strings": no event, no purge.
        filter_set_global_state('multilang', TEXTFILTER_ON);
        filter_set_applies_to_strings('multilang', true);
        set_config('filterall', 1);
        $this->new_request();

        $this->assertNotSame($before, catalog::cache_key());
        $this->assertSame(['Course EN', 'Category EN'], $this->card($course->id));
        $this->assertSame(current_language(), explode('_', catalog::cache_key())[0]);
    }
}
