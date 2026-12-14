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
use theme_flexium\external\save_help_button;
use theme_flexium\local\footer\footer;

/**
 * Tests for Moodle's "?" footer button style.
 *
 * @package   theme_flexium
 * @author    Pedro Luis Garcia Leiva
 * @copyright 2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(helpbutton::class)]
#[CoversClass(save_help_button::class)]
final class helpbutton_test extends \advanced_testcase {
    /**
     * Shown with the theme colours by default; saving changes the footer switch and the colours.
     */
    public function test_save(): void {
        $this->resetAfterTest();
        $this->setAdminUser();

        $this->assertSame(['show' => true, 'background' => '', 'colour' => ''], helpbutton::get());
        $this->assertSame('', helpbutton::page_css());

        $saved = save_help_button::execute(false, '#20C997', 'white');
        $this->assertSame(['show' => false, 'background' => '#20c997', 'colour' => ''], $saved);
        $this->assertFalse(footer::get_layout()['style']['moodlebutton']);
        $this->assertSame(
            "#page-footer .btn-footer-popover { background-color: #20c997 !important; }\n",
            helpbutton::page_css()
        );

        helpbutton::save(true, '', '#000000');
        $this->assertTrue(footer::get_layout()['style']['moodlebutton']);
        $this->assertSame("#page-footer .btn-footer-popover { color: #000000 !important; }\n", helpbutton::page_css());
    }

    /**
     * Only site administrators can save it.
     */
    public function test_requires_site_config(): void {
        $this->resetAfterTest();
        $this->setUser($this->getDataGenerator()->create_user());
        $this->expectException(\required_capability_exception::class);
        save_help_button::execute(false, '', '');
    }
}
