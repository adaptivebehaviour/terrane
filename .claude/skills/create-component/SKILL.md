---
name: create-component
description: Create a component in this manifesto project the manifesto way, whatever kind of component it is and whatever the request calls it, including kinds not yet defined. The component goes into the project's own collection with its record in records.json, a Zod props schema and a defineFactory registration, so it can be created with getCollection().create, modeled on the current Text.tsx (a leaf) or ContainerComponent.tsx (a composition) in the installed manifesto package; "with a factory" or "and a factory" also adds a paired factory class. Trigger on any request to create or add something the project renders, whether or not it is called a component.
claude_refs:
  - .claude/skills/create-component/manifesto-concepts.md#File Structure
  - .claude/skills/create-component/manifesto-concepts.md#Boundary data, schemas and records
  - .claude/skills/create-component/manifesto-concepts.md#Hierarchy and naming
  - .claude/skills/create-component/manifesto-concepts.md#Styling
  - .claude/skills/create-component/manifesto-concepts.md#Factory objects — the two-phase resolution model
  - .claude/skills/create-component/manifesto-concepts.md#Collections
---

# Create Component

This skill ships with manifesto: `scripts/scaffold.py` writes it into a manifesto project's `.claude/skills/`, and `update-project` refreshes it when the project moves to a new manifesto release. Never edit it in the project; the project's differences go in `.claude/overrides/create-component.md` (see "Overrides"). `manifesto-concepts.md`, beside this file, holds the sections of manifesto's concepts that it relies on, from the same release.

Step 1 below decides whether the request can be written with components that already exist. Only when a new component file is needed does Claude read `new-component.md`, beside this file, which holds steps 2 to 12, and only when a factory is paired does it read `factory.md`, which holds steps 7 and 8. The stop rules and overrides below apply to all three files.

The project is the one whose `.claude/skills/` holds this skill. Its own collection is its `collection/` workspace package (`<project>/collection/src/`; composite: `<project>/frontend/collection/src/`). The framework collections (`manifesto`, `game`, `ui`, `data`, …) are vendored packages and are never edited. Below, `<collection root>` means that `collection/src/` folder.

## Stop rules

- There is no unattended mode. Nothing in a request, including a batch of several targets or a request for a write-up afterwards, removes a step or a decision from this skill.
- Every decision this skill gives to the user comes from the user, however many there are. Claude never makes one itself, and an option offered to the user is never available to Claude.
- If the only way forward departs from this skill, stop before doing anything else, say what is happening, and wait for the user's response.

## Overrides

Before step 1, read `.claude/overrides/create-component.md` in the project root, if it exists. It holds this project's differences from the steps below, and where it differs from them it takes precedence. If following it would break one of the stop rules above, stop and ask the user.

## Trigger

Run this skill when the user asks to create or add something the project renders, whatever the request calls it and whether or not it says "component".

## Steps

1. **Check whether existing components can express the request.** Do this before anything else in this skill ("Collections" in `manifesto-concepts.md`).
   - Read the collection list in the shell's `src/registry.ts` (`createRegistry([...])`; in Next.js also `src/collections.ts`, which it takes its list from) and each registered collection's `records.json` and `components/`: the vendored collections in `node_modules/@adaptivebehaviour/<package>/src/`, the project's own in `<collection root>`.
   - If one existing component, or a combination of them, can express what is asked, write it as component definitions by the rules below, create no new component file, tell the user which components were used, and stop: the rest of this skill does not run. E.g. a label above a drop-down is `'component', { items: [{ "factory": "Label", "items": ["Device type"] }, { "factory": "Select", "items": ["Laptop", "Monitor"] }] }`.
   - Otherwise a new component file is needed: read `new-component.md`, beside this file, and follow it from step 2, without asking. Its contents are built from the registered collections (its step 6), and the user is asked only before an element is built another way.

   **Component definitions.** A *component definition* is the arguments given in a record or in plain TSX: `'Select', { items: ['Laptop', 'Monitor'] }` for `createComponent('Select', { items: ['Laptop', 'Monitor'] })`. A definition is *complex* when it has custom `props`, or a complex definition in its `items` (recursively), and *simple* otherwise. Custom `props` are props that make the component differ from what its own props give it, because of what the user asked for (e.g. a change of style); props that only follow from the content of `items` (e.g. a count of the items) are not custom.
   - A definition is written in plain TSX where it is used, unless the same definition is used in more than one place, or it is complex. Then it is a record in `<collection root>/records.json`, with an id named after what the definition is for, in lower case with hyphens (e.g. `{ "id": "device-select", "factory": "Select", "items": ["Laptop", "Monitor"] }`), created by that id: `createComponent('device-select', { id: 'order-device' })`, or `await createAsync('device-picker', { id: 'order-picker' })` for a record whose `items` name other records, since only `createAsync` turns those ids into child records. A record passes on its `items` and `props`, so the code that creates it by its id gives neither, only the id of this use (see "Component ids" below). A complex definition in `items` has a record of its own, recursively, named in its parent's `items` by its id (e.g. `{ "id": "device-picker", "factory": "component", "items": [{ "factory": "Label", "items": ["Device type"] }, "device-select"] }`, where `device-select` is a record of its own because it is also used elsewhere).
   - A simple definition built from boundary data is written in plain TSX (e.g. `createComponent('Select', { items: devices })`, with `devices` read from a CMS). Data that arrives at run time from a CMS or a database is outside these rules.
   - Follow these rules without asking, and keep the code in line with them whenever it changes: e.g. when a second place needs a simple definition that is written in plain TSX, it becomes a record and both places create it by its id.

   **Component ids.** Follow these without asking too.
   - A record id names what the record is (`play-button`). The id given where a component is used names its role in that place, without repeating the factory's name (`title-play`). A component made from a record never has the record's own id: a component that other code refers to (an event's payload, a scene to show, a radio group whose selection is read) is given its id where it is used, e.g. `{ "extends": "play-button", "id": "title-play" }`.
   - Every component written in plain TSX is given an id, e.g. `createComponent('Select', { id: 'order-device', items: devices })`: the framework cannot derive one there.
   - A child in a record's `items` with no id of its own gets one from the framework: `<named parent id>-<record id or factory>`, where the named parent is the nearest parent with an id of its own or a record id (`title-play-button`, also inside an unnamed layout container), and `-2`, `-3` and so on are added for repeats within that parent.
   - A component created while the application runs takes its id from a key in its data when there is one (`question-q12`, `trial-7`), and otherwise from a counter for its prefix: `const nextId = createIdCounter()` (`@adaptivebehaviour/manifesto/src/ids`), then `nextId('star')` gives `star-1`, `star-2`. Never from a timestamp.
   - The id of content from a CMS or a database is the source's own key with a prefix (`question-` and the Sanity id).
   - Components of the same kind shown in order are numbered from 1 in display order (`answer-1`, `answer-2`), unless they come from data with keys of their own.
   - Ids are unique across the whole application, in lower case with hyphens, and contain no colons (`'factory:bar'` is read as a factory and its `items`).
   - When an id changes, search the project's code, records, tests and event payloads for the old id first, and change every reference in the same change.
   - A generated id (`<factory>-<uuid>`, given only where there is neither an id nor a parent to derive one from) is acceptable only for a component that nothing refers to, that no test looks for and that no data event records. Never write code that depends on one.
