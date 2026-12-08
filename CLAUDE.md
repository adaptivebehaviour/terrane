# Terrane

Scaffolded from manifesto's `electron` type. The collections are composed in `src/renderer/registry.ts`; the project's own
collection is `collection/` (`terrane-collection`).

The framework is vendored from manifesto release 2.11.0 in `vendor/`: **change manifesto and take a new release, never
edit `vendor/`**; upgrade with `update-project`.

The project's metadata (kind, version, lifecycle stage, cloud locations and the manifesto release) is in `project.json`,
and the files the scaffold wrote are listed in `.claude/scaffold-manifest.json`; how to read and update them is in AB's
`PROJECT.md`.
