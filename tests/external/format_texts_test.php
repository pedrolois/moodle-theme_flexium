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

use core_external\external_api;
use PHPUnit\Framework\Attributes\CoversClass;
use theme_flexium\local\home\home;

/**
 * Tests for the web service formatting the texts of the edit mode preview.
 *
 * @package   theme_flexium
 * @author    Pedro Luis Garcia Leiva
 * @copyright 2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(format_texts::class)]
#[CoversClass(home::class)]
final class format_texts_test extends \advanced_testcase {
    /**
     * Turn the Multi-Language Content filter on, for content and strings.
     */
    private function enable_multilang(): void {
        filter_set_global_state('multilang', TEXTFILTER_ON);
        filter_set_applies_to_strings('multilang', true);
        set_config('filterall', 1);
        \filter_manager::reset_caches();
    }

    /**
     * Multi-language content (Multi-Language Content filter), English and Spanish.
     *
     * @param string $en
     * @param string $es
     * @return string
     */
    private function ml(string $en, string $es): string {
        return '<span lang="en" class="multilang">' . $en . '</span><span lang="es" class="multilang">' . $es . '</span>';
    }

    /**
     * Call the service as the web service layer does.
     *
     * @param array $texts list of [key, text]
     * @return string[]
     */
    private function call(array $texts): array {
        $result = format_texts::execute($texts);
        return external_api::clean_returnvalue(format_texts::execute_returns(), $result);
    }

    /**
     * Only site administrators can use the service.
     */
    public function test_require_site_config(): void {
        $this->resetAfterTest();
        $this->setUser($this->getDataGenerator()->create_user());
        $this->expectException(\required_capability_exception::class);
        format_texts::execute([['key' => 'title', 'text' => 'Hello']]);
    }

    /**
     * The texts come back as visitors see them, in the same order.
     */
    public function test_formats_like_the_page(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->enable_multilang();
        $texts = [
            ['key' => 'title', 'text' => $this->ml('Learn', 'Aprende')],
            ['key' => 'text', 'text' => 'Fish & chips'],
            ['key' => 'html', 'text' => '<p>' . $this->ml('Welcome', 'Bienvenida') . '</p>'],
            ['key' => 'title', 'text' => ''],
        ];

        $result = $this->call($texts);
        $this->assertSame('Learn', $result[0]);
        // Shown by React, which escapes it: not escaped twice.
        $this->assertSame('Fish & chips', $result[1]);
        $this->assertStringContainsString('Welcome', $result[2]);
        $this->assertStringNotContainsString('Bienvenida', $result[2]);
        $this->assertSame('', $result[3]);

        // Each text exactly as the page shows it.
        foreach ($texts as $index => $item) {
            if ($item['text'] !== '') {
                $this->assertSame(home::format_value($item['key'], $item['text']), $result[$index]);
            }
        }
    }

    /**
     * A call is limited to MAX_TEXTS texts.
     */
    public function test_too_many_texts(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $texts = array_fill(0, format_texts::MAX_TEXTS + 1, ['key' => 'title', 'text' => 'a']);
        $this->expectException(\invalid_parameter_exception::class);
        format_texts::execute($texts);
    }
}
