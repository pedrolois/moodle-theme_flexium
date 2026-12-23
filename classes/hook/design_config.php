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
 * Lets an add-on put the settings of a design on top of the Flexium settings for the current user (for example a
 * design chosen by role or cohort). Dispatched once per request.
 *
 * @package   theme_flexium
 * @author    Pedro Luis Garcia Leiva
 * @copyright 2026 Pedro Lois {@link https://github.com/pedrolois}
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[\core\attribute\label('Put the settings of a design on top of the Flexium settings for the current user.')]
#[\core\attribute\tags('theme')]
final class design_config {
    /** @var array Values on top of the saved settings: name => value. */
    private array $overrides = [];

    /**
     * Constructor.
     *
     * @param \stdClass $config the saved settings
     */
    public function __construct(
        /** @var \stdClass the saved settings, to read */
        public readonly \stdClass $config,
    ) {
    }

    /**
     * Put values on top of the saved settings (later calls win).
     *
     * @param array $values setting name => value (string)
     */
    public function override(array $values): void {
        foreach ($values as $name => $value) {
            $this->overrides[$name] = (string) $value;
        }
    }

    /**
     * The values on top of the saved settings.
     *
     * @return array name => value
     */
    public function get_overrides(): array {
        return $this->overrides;
    }
}
