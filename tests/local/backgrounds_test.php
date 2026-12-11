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
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * Tests for the backgrounds of the coloured bands.
 *
 * @package   theme_flexium
 * @author    Pedro Luis Garcia Leiva
 * @copyright 2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(backgrounds::class)]
final class backgrounds_test extends \advanced_testcase {
    /**
     * Put a picture in a new draft area of the current user.
     *
     * @param string $filename
     * @param string $pathname source file
     * @return \stored_file
     */
    private function create_draft(string $filename, string $pathname): \stored_file {
        global $USER;
        return get_file_storage()->create_file_from_pathname([
            'contextid' => \core\context\user::instance($USER->id)->id,
            'component' => 'user',
            'filearea' => 'draft',
            'itemid' => file_get_unused_draft_itemid(),
            'filepath' => '/',
            'filename' => $filename,
        ], $pathname);
    }

    /**
     * Raw values and what clean() makes of them.
     *
     * @return array
     */
    public static function clean_provider(): array {
        return [
            'default header' => ['3', true, '3'],
            'no such default header' => ['7', true, 'x'],
            'course image' => ['custom', true, 'custom'],
            'uploaded picture' => ['img123', true, 'img123'],
            'colour, lower case' => ['#A1B2C3', true, '#a1b2c3'],
            'colour refused' => ['#a1b2c3', false, 'x'],
            'short colour' => ['#abc', true, 'x'],
            'gradient' => ['grad:315:#FFFFFF:#000000', true, 'grad:315:#ffffff:#000000'],
            'gradient refused' => ['grad:0:#ffffff:#000000', false, 'x'],
            'gradient angle not a multiple of 45' => ['grad:30:#ffffff:#000000', true, 'x'],
            'gradient angle too big' => ['grad:360:#ffffff:#000000', true, 'x'],
            'css injection' => ['#fff;}body{', true, 'x'],
            'url' => ['url(evil)', true, 'x'],
            'empty' => ['', true, 'x'],
        ];
    }

    /**
     * clean() keeps valid values and falls back to the default.
     *
     * @param string $value
     * @param bool $colour
     * @param string $expected
     */
    #[DataProvider('clean_provider')]
    public function test_clean(string $value, bool $colour, string $expected): void {
        $this->assertSame($expected, backgrounds::clean($value, 'x', $colour));
    }

    /**
     * Colours and gradients parsed.
     */
    public function test_colours_and_gradients(): void {
        $this->assertSame('#aabbcc', backgrounds::clean_colour('#AABBCC'));
        $this->assertSame('', backgrounds::clean_colour('red'));
        $this->assertSame('#aabbcc', backgrounds::clean_colour('#ABC'));
        $this->assertSame('', backgrounds::clean_colour('#aabbccdd'));
        $this->assertSame([90, '#aabbcc', '#000000'], backgrounds::parse_gradient('grad:90:#AABBCC:#000000'));
        $this->assertNull(backgrounds::parse_gradient('#aabbcc'));
    }

    /**
     * CSS images: gradients, default headers and pictures; nothing for colours and unknown values.
     */
    public function test_css_image(): void {
        $this->resetAfterTest();
        $this->assertSame('linear-gradient(45deg, #ffffff, #000000)', backgrounds::css_image('grad:45:#ffffff:#000000'));
        $this->assertMatchesRegularExpression('/^url\(".+"\)$/', backgrounds::css_image('2'));
        $this->assertNull(backgrounds::css_image('#ffffff'));
        $this->assertNull(backgrounds::css_image(''));
        $this->assertNull(backgrounds::css_image('img999999'));
    }

    /**
     * Pictures are added to the library, listed, used as CSS images and deleted.
     */
    public function test_add_and_delete(): void {
        global $CFG;
        $this->resetAfterTest();
        $this->setAdminUser();

        $saved = backgrounds::add($this->create_draft('sky.png', $CFG->dirroot . '/lib/tests/fixtures/gd-logo.png'));
        $again = backgrounds::add($this->create_draft('sky.png', $CFG->dirroot . '/pix/moodlelogo.png'));

        $this->assertMatchesRegularExpression('/^img\d+$/', $saved['key']);
        $this->assertStringEndsWith('/sky.png', $saved['url']);
        // Same name: the second one is renamed, not replaced.
        $this->assertNotSame($saved['url'], $again['url']);
        $this->assertSame([$saved['key'] => $saved['url'], $again['key'] => $again['url']], backgrounds::get_all());
        $this->assertSame('url("' . $saved['url'] . '")', backgrounds::css_image($saved['key']));

        $this->assertTrue(backgrounds::delete($saved['key']));
        $this->assertFalse(backgrounds::delete($saved['key']));
        $this->assertSame([$again['key']], array_keys(backgrounds::get_all()));
        $this->assertNull(backgrounds::css_image($saved['key']));
    }

    /**
     * Only web pictures are accepted, at most MAX, and only library pictures can be deleted.
     */
    public function test_limits(): void {
        global $CFG;
        $this->resetAfterTest();
        $this->setAdminUser();

        $text = $this->create_draft('notes.svg', $CFG->dirroot . '/theme/flexium/version.php');
        try {
            backgrounds::add($text);
            $this->fail('A file that is not a picture was accepted');
        } catch (\moodle_exception $exception) {
            $this->assertSame('invalidfiletype', $exception->errorcode);
        }
        // Another file (the draft) cannot be deleted through its id.
        $this->assertFalse(backgrounds::delete('img' . $text->get_id()));
        $this->assertFalse(backgrounds::delete('../' . $text->get_id()));

        $picture = $this->create_draft('p.png', $CFG->dirroot . '/lib/tests/fixtures/gd-logo.png');
        for ($i = 0; $i < backgrounds::MAX; $i++) {
            backgrounds::add($picture);
        }
        $this->expectExceptionMessage(get_string('background_toomany', 'theme_flexium', backgrounds::MAX));
        backgrounds::add($picture);
    }

    /**
     * The upload settings of the editors, on any page.
     */
    public function test_upload_props(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $props = backgrounds::upload_props();
        $this->assertNotNull($props);
        $this->assertSame(['url', 'repoid', 'contextid', 'draftitemid', 'maxbytes'], array_keys($props));
        $this->assertStringContainsString('/repository/repository_ajax.php?action=upload', $props['url']);
    }
}
