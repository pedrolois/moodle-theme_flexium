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
use theme_flexium\hook\before_config_save;
use theme_flexium\hook\design_config;

/**
 * Tests for the settings with a design on top, and for themes based on Flexium.
 *
 * @package   theme_flexium
 * @author    Pedro Luis Garcia Leiva
 * @copyright 2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(config::class)]
#[CoversClass(design_config::class)]
#[CoversClass(before_config_save::class)]
final class config_test extends \advanced_testcase {
    #[\Override]
    protected function tearDown(): void {
        config::reset();
        parent::tearDown();
    }

    /**
     * Without add-ons, the saved settings.
     */
    public function test_saved_settings(): void {
        $this->resetAfterTest();
        $this->redirectHook(design_config::class, fn() => null);
        config::reset();
        set_config('navbarbg', '#0b2545', 'theme_flexium');
        $this->assertSame('#0b2545', config::get('navbarbg'));
        $this->assertFalse(config::get('nosuchsetting'));
        config::set('navbarbg', '#13505b');
        $this->assertSame('#13505b', get_config('theme_flexium', 'navbarbg'));
        config::set('navbarbg', null);
        $this->assertFalse(get_config('theme_flexium', 'navbarbg'));
    }

    /**
     * An add-on puts a design on top, and can take the saved values.
     */
    public function test_design_on_top(): void {
        $this->resetAfterTest();
        set_config('navbarbg', '#0b2545', 'theme_flexium');
        set_config('navbartext', '#ffffff', 'theme_flexium');
        $this->redirectHook(design_config::class, function (design_config $hook): void {
            $hook->override(['navbarbg' => '#4a1528']);
        });
        config::reset();
        $this->assertSame('#4a1528', config::get('navbarbg'));
        $this->assertSame('#ffffff', config::all()->navbartext);

        $saved = [];
        $this->redirectHook(before_config_save::class, function (before_config_save $hook) use (&$saved): void {
            $saved[$hook->name] = $hook->value;
            $hook->take();
        });
        config::set('navbartext', '#f3f5f8');
        $this->assertSame(['navbartext' => '#f3f5f8'], $saved);
        $this->assertSame('#ffffff', get_config('theme_flexium', 'navbartext'));
    }

    /**
     * Child themes of Flexium get the Flexium settings for Boost's SCSS callbacks.
     */
    public function test_child_theme_settings(): void {
        $this->resetAfterTest();
        set_config('brandcolor', '#0b2545', 'theme_flexium');
        $flexium = \theme_config::load('flexium');
        $this->assertTrue(appearance::is_flexium_theme($flexium));
        $this->assertSame($flexium, appearance::with_flexium_settings($flexium));
        $this->assertFalse(appearance::is_flexium_theme(\theme_config::load('boost')));

        $child = clone $flexium;
        $child->name = 'flexiumchild';
        $child->parents = ['flexium', 'boost'];
        $child->settings = (object) ['brandcolor' => '', 'scss' => '.x{}'];
        $this->assertTrue(appearance::is_flexium_theme($child));
        $settings = appearance::with_flexium_settings($child)->settings;
        $this->assertSame('#0b2545', $settings->brandcolor);
        $this->assertSame('.x{}', $settings->scss);
    }
}
