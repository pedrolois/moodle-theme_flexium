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

use PHPUnit\Framework\Attributes\CoversClass;

/**
 * Tests for the page backgrounds.
 *
 * @package   theme_flexium
 * @author    Pedro Luis Garcia Leiva
 * @copyright 2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(pagebackgrounds::class)]
final class pagebackgrounds_test extends \advanced_testcase {
    /**
     * Every scope, valid values only.
     */
    public function test_clean(): void {
        $this->assertSame(
            ['site' => '#aabbcc', 'home' => '', 'catalog' => ''],
            pagebackgrounds::clean(['site' => '#AABBCC', 'home' => 'url(evil)', 'catalog' => ['x'], 'other' => '#000000'])
        );
    }

    /**
     * save() stores and logs changes once; get() returns them.
     */
    public function test_save(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();

        $this->assertSame(['site' => '', 'home' => '', 'catalog' => ''], pagebackgrounds::get());
        $this->assertSame('', pagebackgrounds::page_css());

        $values = ['site' => '', 'home' => 'grad:180:#000000:#ffffff', 'catalog' => '#112233'];
        $this->assertSame($values, pagebackgrounds::save($values));
        pagebackgrounds::save($values);
        $this->assertSame($values, pagebackgrounds::get());
        $this->assertSame(1, $DB->count_records('config_log', ['plugin' => 'theme_flexium', 'name' => 'pagebackgrounds']));
    }

    /**
     * Colours replace the picture; pictures and gradients cover the window.
     */
    public function test_css(): void {
        $css = pagebackgrounds::css(['site' => '#112233', 'home' => 'grad:0:#000000:#ffffff', 'catalog' => '']);
        $this->assertStringContainsString('html body { background-color: #112233; background-image: none; }', $css);
        $this->assertStringContainsString(margins::SCOPES['home']
            . ' { background-image: linear-gradient(0deg, #000000, #ffffff); background-size: cover;', $css);
        $this->assertStringNotContainsString(margins::SCOPES['catalog'] . ' {', $css);
    }
}
