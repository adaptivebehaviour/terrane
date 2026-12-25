# Terrane

Scaffolded from manifesto's `electron` type. The collections are listed in `src/renderer/registry.ts`; the
project's own collection is `collection/` (`terrane-collection`).

The framework is vendored from manifesto release 4.0.1 in `vendor/`: **change manifesto and take a new release, never
edit `vendor/`**; upgrade with `update-project`.

**Manifesto's resources by default.** The project is built with manifesto's resources: every element is built from what
the collections listed in `src/renderer/registry.ts` provide (their components and records, including the `ui` collection's where
it is listed) and styled with their classes, both when a component is created and when an existing one is changed. When
nothing in those collections fits an element, ask the user before building it another way.

**Component definitions.** A component definition is the arguments given in a record or in plain TSX, e.g.
`'Select', { items: ['Laptop', 'Monitor'] }`. It is complex when it has custom `props` (props that make the component
differ from what its own props give it because of what the user asked for, not props that only follow from its `items`) or
a complex definition in its `items`, and simple otherwise. Write a definition in plain TSX unless the same definition is
used in more than one place or it is complex: then make it a record in the project collection's `records.json`, with an id
named after what it is for in lower case with hyphens (e.g. `device-select`), created by that id (with `await createAsync`
when its `items` name other records), and give each complex
definition in its `items` a record of its own. A simple definition built from boundary data stays plain TSX; data that
arrives at run time from a CMS or a database is outside this rule. Follow it without asking, and keep the code in line
with it whenever it changes (e.g. a second use of a definition written in plain TSX makes it a record). Create a new
component file (`create-component`) only when no combination of existing components can express what is asked.

**Component ids.** A record id names what the record is (`play-button`); the id given where a component is used names its
role there, without the factory's name (`title-play`). A component made from a record never has the record's own id, so a
component that other code refers to is given its id where it is used (`{ "extends": "play-button", "id": "title-play" }`),
and every component written in plain TSX is given an id. A child in a record's `items` with no id gets one from the
framework: `<named parent id>-<record id or factory>`, after the nearest parent with an id of its own or a record id, with
`-2`, `-3` for repeats. A component created while the application runs takes its id from a key in its data, or else from
`createIdCounter()` (`star-1`, `star-2`), never from a timestamp; content from a CMS or a database takes the source's key
with a prefix (`question-<id>`). Number components of the same kind from 1 in display order (`answer-1`). Ids are unique
across the application, in lower case with hyphens, with no colons. When an id changes, find and change every reference to
it (code, records, tests, event payloads) in the same change. A generated id (`<factory>-<uuid>`) is acceptable only for a
component nothing refers to, no test looks for and no data event records; never write code that depends on one.

The project's metadata (kind, version, lifecycle stage, cloud locations and the manifesto release) is in `project.json`,
and the files the scaffold wrote are listed in `.claude/scaffold-manifest.json`; how to read and update them is in AB's
`PROJECT.md`.
