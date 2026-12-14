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
use theme_flexium\local\backgrounds;
use theme_flexium\local\pagebackgrounds;

/**
 * Tests for the web services of the background pictures, the page backgrounds and the top bar style.
 *
 * @package   theme_flexium
 * @author    Pedro Luis Garcia Leiva
 * @copyright 2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(save_background::class)]
#[CoversClass(delete_background::class)]
#[CoversClass(save_page_backgrounds::class)]
#[CoversClass(save_navbar_style::class)]
final class background_services_test extends \advanced_testcase {
    /**
     * Put a picture in a new draft area of the current user.
     *
     * @param string $filename
     * @return int draft item id
     */
    private function create_draft(string $filename): int {
        global $CFG, $USER;
        $draftitemid = file_get_unused_draft_itemid();
        get_file_storage()->create_file_from_pathname([
            'contextid' => \core\context\user::instance($USER->id)->id,
            'component' => 'user',
            'filearea' => 'draft',
            'itemid' => $draftitemid,
            'filepath' => '/',
            'filename' => $filename,
        ], $CFG->dirroot . '/lib/tests/fixtures/gd-logo.png');
        return $draftitemid;
    }

    /**
     * Only site administrators can use the services.
     */
    public function test_require_site_config(): void {
        $this->resetAfterTest();
        $this->setUser($this->getDataGenerator()->create_user());
        $calls = [
            fn() => save_background::execute($this->create_draft('a.png'), 'a.png'),
            fn() => delete_background::execute('img1'),
            fn() => save_page_backgrounds::execute([['scope' => 'site', 'value' => '#000000']]),
            fn() => save_navbar_style::execute('#000000', '#ffffff'),
        ];
        foreach ($calls as $call) {
            try {
                $call();
                $this->fail('A user without moodle/site:config used the service');
            } catch (\required_capability_exception $exception) {
                $this->assertSame('nopermissions', $exception->errorcode);
            }
        }
        $this->assertSame([], backgrounds::get_all());
        $this->assertFalse(get_config('theme_flexium', 'pagebackgrounds'));
    }

    /**
     * A picture is uploaded to the library, the draft area emptied, and deleted again.
     */
    public function test_save_and_delete_background(): void {
        global $USER;
        $this->resetAfterTest();
        $this->setAdminUser();

        $draftitemid = $this->create_draft('wave.png');
        $saved = external_api::clean_returnvalue(
            save_background::execute_returns(),
            save_background::execute($draftitemid, 'wave.png')
        );
        $this->assertSame([$saved['key'] => $saved['url']], backgrounds::get_all());
        $usercontext = \core\context\user::instance($USER->id);
        $this->assertTrue(get_file_storage()->is_area_empty($usercontext->id, 'user', 'draft', $draftitemid));

        $deleted = external_api::clean_returnvalue(
            delete_background::execute_returns(),
            delete_background::execute($saved['key'])
        );
        $this->assertTrue($deleted['deleted']);
        $this->assertSame([], backgrounds::get_all());

        // A refused picture: the draft area is emptied too.
        $draftitemid = $this->create_draft('notes.svg');
        try {
            save_background::execute($draftitemid, 'notes.svg');
            $this->fail('An SVG file was accepted');
        } catch (\moodle_exception $exception) {
            $this->assertSame('invalidfiletype', $exception->errorcode);
        }
        $this->assertTrue(get_file_storage()->is_area_empty($usercontext->id, 'user', 'draft', $draftitemid));

        $this->expectExceptionMessage(get_string('filenotfound', 'error'));
        save_background::execute($draftitemid, 'missing.png');
    }

    /**
     * Page backgrounds are cleaned and saved per scope.
     */
    public function test_save_page_backgrounds(): void {
        $this->resetAfterTest();
        $this->setAdminUser();

        $result = external_api::clean_returnvalue(
            save_page_backgrounds::execute_returns(),
            save_page_backgrounds::execute([
                ['scope' => 'site', 'value' => '#ABCDEF'],
                ['scope' => 'home', 'value' => 'url(evil)'],
                ['scope' => 'catalog', 'value' => 'grad:45:#000000:#ffffff'],
            ])
        );
        $expected = ['site' => '#abcdef', 'home' => '', 'catalog' => 'grad:45:#000000:#ffffff'];
        $this->assertSame($expected, array_column($result, 'value', 'scope'));
        $this->assertSame($expected, pagebackgrounds::get());
    }

    /**
     * A colour goes to navbarbg, a gradient or picture to navbarbackground; invalid values are dropped.
     */
    public function test_save_navbar_style(): void {
        $this->resetAfterTest();
        $this->setAdminUser();

        $result = save_navbar_style::execute('#112233', '#FFFFFF', '#AABBCC', 'black');
        $this->assertSame(
            ['background' => '#112233', 'text' => '#ffffff', 'activebg' => '#aabbcc', 'activetext' => ''],
            $result
        );
        $this->assertSame('#aabbcc', get_config('theme_flexium', 'navbaractivebg'));
        $this->assertSame('#112233', get_config('theme_flexium', 'navbarbg'));
        $this->assertSame('', (string) get_config('theme_flexium', 'navbarbackground'));
        $this->assertSame('#ffffff', get_config('theme_flexium', 'navbartext'));

        save_navbar_style::execute('grad:90:#000000:#ffffff', 'white');
        $this->assertSame('', (string) get_config('theme_flexium', 'navbarbg'));
        $this->assertSame('grad:90:#000000:#ffffff', get_config('theme_flexium', 'navbarbackground'));
        $this->assertSame('', (string) get_config('theme_flexium', 'navbartext'));

        // Colours of the settings page the wand cannot show are kept when sent back unchanged.
        set_config('navbarbg', '#003865cc', 'theme_flexium');
        set_config('navbartext', '#fff', 'theme_flexium');
        save_navbar_style::execute('#003865cc', '#fff', '#000000', '');
        $this->assertSame('#003865cc', get_config('theme_flexium', 'navbarbg'));
        $this->assertSame('#fff', get_config('theme_flexium', 'navbartext'));
        save_navbar_style::execute('#abc', '#123', '', '');
        $this->assertSame('#aabbcc', get_config('theme_flexium', 'navbarbg'));
        $this->assertSame('#112233', get_config('theme_flexium', 'navbartext'));

        save_navbar_style::execute('url(evil)', '');
        $this->assertSame('', (string) get_config('theme_flexium', 'navbarbackground'));
    }
}
