# Changelog

All notable changes to terrane are recorded here, following [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [0.0.2] - 2026-12-25

### Changed

- Updated to manifesto 4.0.1 (from 2.11.0): the vendored framework packages in `vendor/`, the lockfile, the `create-component` skill and `CLAUDE.md`. The `game` collection takes the place of `scenes-records`.
- The toolbar, dialogs, search box, node list, right-click menu, splitters and error message have the look of manifesto's `ui` collection. Labels, layout and behaviour are the same, and the nodes and links on the canvas look as they did.

### Fixed

- In the node list, the splitter between the unlinked and linked nodes no longer jumps back when it is dragged up over the unlinked nodes.
- `install.cmd` is replaced with manifesto's own: it now also runs its second command, which downloads Electron when `npm install` leaves it out, and it shows an error when a step fails.

### Added

- The `create-game` skill that ships with manifesto, in `.claude/skills/create-game/`.

## [0.0.1] - 2026-12-08

### Changed

- Updated to manifesto 2.11.0 (from 2.7.0): the vendored framework packages in `vendor/`, the lockfile and `CLAUDE.md`.

### Added

- The `create-component` skill that ships with manifesto, in `.claude/skills/create-component/`.
