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

namespace theme_flexium\hook;

/**
 * Before a wand saves a Flexium setting: an add-on can take the value instead (for example into the design being
 * edited), and then the site setting stays as it is.
 *
 * @package   theme_flexium
 * @author    Pedro Luis Garcia Leiva
 * @copyright 2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[\core\attribute\label('Before a Flexium setting is saved: an add-on can save it elsewhere instead.')]
#[\core\attribute\tags('theme')]
final class before_config_save {
    /** @var bool Whether an add-on saved the value. */
    private bool $taken = false;

    /**
     * Constructor.
     *
     * @param string $name setting name
     * @param string|null $value new value, null to remove it
     */
    public function __construct(
        /** @var string setting name */
        public readonly string $name,
        /** @var string|null new value, null to remove it */
        public readonly ?string $value,
    ) {
    }

    /**
     * Tell Flexium the value was saved elsewhere.
     */
    public function take(): void {
        $this->taken = true;
    }

    /**
     * Whether an add-on saved the value.
     *
     * @return bool
     */
    public function is_taken(): bool {
        return $this->taken;
    }
}
