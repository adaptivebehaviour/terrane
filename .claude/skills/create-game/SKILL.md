---
name: create-game
description: Build or change a game or game-like application in this manifesto project with the game collection's layout system (Stage, Scene, layout containers, priorities and threshold rules), so it works on every viewport without breakpoints. Trigger on "create a game…", "make a game where…", "add a screen/scene/level…", or any description of a game-like UI and its behaviour ("when the user taps X, Y happens", "show a score meter", "stack these on phones in portrait"), whether or not it names game components.
claude_refs:
  - .claude/skills/create-game/layout-reference.md
  - .claude/skills/create-game/example.md
  - .claude/skills/create-component/SKILL.md
  - .claude/skills/create-game/manifesto-concepts.md#Hierarchy and naming
  - .claude/skills/create-game/manifesto-concepts.md#Collections
---

# Create Game

This skill ships with manifesto: `scripts/scaffold.py` writes it into a manifesto project's `.claude/skills/`, and `update-project` refreshes it when the project moves to a new manifesto release. Never edit it in the project; the project's differences go in `.claude/overrides/create-game.md`, which is read before step 1 and takes precedence where it differs. `manifesto-concepts.md`, beside this file, holds the sections of manifesto's concepts it relies on, from the same release.

The developer describes what the application does. This skill turns that description into the `game` collection's concepts. The developer does not need to name components, props or rules, and when they do, their words are mapped onto the same concepts ("Translating the developer's words" below).

The files beside this one are read only when a step names them:

- `layout-reference.md`: the components, layout props, defaults, measures, rules, priorities, scene events, directors and the record details that trip builds up.
- `example.md`: a complete small game, as records, with every file it touches.
- `check-layout.mjs`: the layout check (step 9).

## Stop rules

- Ask the developer when the description leaves open something that changes what is built (which screens exist, what a control does, what ends a round). Never invent game rules, text or assets to fill a gap. Placeholder assets are allowed only when the developer agrees.
- In an Electron project, the game replaces the starter screen (the workspace toolbar) only when the developer says so.
- If the only way forward departs from this skill, stop, say why, and wait for the developer.

## What goes where

The project's own collection is `collection/src/` (`frontend/collection/src/` in a composite project). Below, paths are relative to the JS half's root.

| What | Where |
|---|---|
| The screen tree: the scene provider, the `Stage`, its `Scene`s and everything in them, as records | `collection/src/records.json` |
| The component that creates the screen tree's root record by its id and renders it | `src/App.tsx` (Vite), `src/app/Game.tsx` rendered by `src/app/page.tsx` (Next.js), `src/renderer/App.tsx` (Electron) |
| Shared defaults that records `extends` (shared rules, styled variants) | `collection/src/records.json` |
| Components with behaviour (buttons that emit events, meters that read game state) | `collection/src/components/`, made with `create-component` |
| Default priority, sizing and minimum size of the project's own component types | `register()` in `collection/src/index.ts` |

The screen tree is written by the component definitions rule and the id rules in `create-component` (step 1, "Component definitions" and "Component ids"), which take precedence over anything in this skill or the files beside it. A definition with custom props, or with such a definition in its `items`, is complex, so nearly everything in a game is a record in `records.json`, naming its children in `items` by their ids, and the app component creates the root record by its id with `createAsync`. Records pass on their `items`, so creating the root record builds the whole tree. A scene, or anything else that other code names (an event's `payload`, a director step, a state slot named by a component's id), is given its id where it is used: `{ "extends": "title-screen", "id": "title" }`. Every other component gets an id derived from its nearest named parent (`title-play-button`).

## Steps

1. **Read the description and list the screens.** Each screen the user sees at a different time (title, play, results) is a `Scene`. There is one `Stage` (the root, the whole viewport) and one `scene-provider` around it. Every scene but the first has `initiallyVisible: false`. Screens that replace one another share a `group`, which the `scene-provider` lists in `exclusiveGroups`; without it, showing one screen leaves the others showing. When the screens, or scenes within them, follow a sequence, branch or loop (a tutorial, a story), add a `director` to the `scene-provider` (`layout-reference.md`, "Directing scenes").

2. **List each screen's components and give each a role.** The role sets its priority (`layout-reference.md`, "Priorities"):
   - `action`: something the user touches to start an action. It is always visible.
   - `revealed`: something the application brings on screen in response to an event (a toast, a round-over panel). It has `revealedBy`.
   - `status`: meters and feedback showing the state of the game.
   - `main`: the game itself (the board, sprites, animations).
   - `supporting`: instructions and other text.
   - `decoration`: backgrounds and ornaments; the only thing ever left off screen.
   Only set `priority` when the component's type does not already give the right one (`layout-reference.md`, "Defaults by type").

3. **Group the components into layout containers.** Each scene is its screen's layout container: the screen's components are the scene's own items, and it sizes and arranges them. Nest `layout` containers in a scene for groups that belong together (a toolbar of actions, a row of meters, a sprite and its caption). Give a scene or a container a `direction` only when the arrangement must not follow its space's orientation; with no `direction`, it lays its children out in a row when its space is landscape and in a column when portrait. Set `layout: false` on a scene only for a screen that lays itself out (e.g. one full-screen canvas): its children are then outside the layout system, with none of its minimums or priorities.

4. **Set each component's layout props** (`layout-reference.md`, "Layout props"):
   - `sizing`: `proportional` (the default: scales with its space, text included) or `fluid` (fills its space between `minWidth`/`maxWidth` and `minHeight`/`maxHeight`; its content reflows). Use `fluid` for long text the user reads, meters, and anything that should stretch rather than scale.
   - `ratio`: `fixed` (the default: keeps one aspect ratio) or `free` (turns between portrait and landscape with its space).
   - `share`: how much of the container's main axis it asks for, relative to its siblings (default 1). Give the game board the largest share.
   - `designWidth`/`designHeight` when a proportional component's natural size is not the size it is designed at; `charsPerLine` for `proportional-text`.

5. **Wire the behaviour with scene events and scene state** (`layout-reference.md`, "Events and state"):
   - Showing another screen: emit `scene:activate` with the id the scene is given where the stage uses it. Its exclusive group hides the screen it replaces.
   - Hiding a scene without showing another: emit `scene:hide`.
   - Moving through a sequence of steps: a `director`, whose steps wait for the events and state the components already publish. Never write a component that controls the order of the scenes.
   - Revealing a component: emit the event named in its `revealedBy`.
   - Game state (score, time, selections) lives in named scene state slots (`useScene`, `useSceneState`).
   - A component that emits an event or shows changing state is a project component made with `create-component` (e.g. `EmitButton` in `example.md`). Register its default priority (an `action` for anything the user touches, `status` for a meter) and, where it needs one, its sizing and minimum size, in `register()`.

6. **Add threshold rules only where the defaults do not already behave as asked.** Translate device and orientation wording into rules on measures ("Translating the developer's words" below). Put a rule on the component whose props change. Rules shared by several components go on a record in `records.json` that they `extends`.

7. **Write the files.** Follow `example.md` for each file's shape: the project collection's `register(target)` registers the records, components and type defaults; `dependsOn` lists `manifesto`, `game` and `ui`; the screen tree is records in `records.json`; the app component renders `createAsync('<root record id>', { id: '<its id>' })` once and shows nothing until it resolves. In Next.js, `Game.tsx` is a Client Component that uses the browser's registry, `src/registry.client.ts`, and never composes one of its own (`example.md`, "Next.js"). Use only the components the registered collections provide (read `src/registry.ts`, or `src/collections.ts` in Next.js) and the project's own.

8. **Style within the rules** ("Styling" below).

9. **Check the layout.**
   - Run `node .claude/skills/create-game/check-layout.mjs` from the project root. Fix each finding, or, where it does not size or arrange a component inside the `Stage`, keep it and say why in the report.
   - When a browser is available, run the dev server and open the application at a portrait size (e.g. 390 × 844) and a landscape size (e.g. 1280 × 800). On every screen, check each component's `data-priority` and `data-scale` (written in development builds), that every `action` component is visible, that no text is below 12 px, and the console for `game` warnings (an overload warning is a design error to fix, not to report). Show each screen with the events that reveal it.
   - Run the project's typecheck.

10. **Report** the screens, their components and roles, the rules added and why, the project components made, the check results, and anything the developer still has to decide or supply (assets, rules of play).

## Translating the developer's words

| The developer says | Do this |
|---|---|
| "on mobiles", "on phones", "on small screens" | A rule on `viewport.width` or `offered.width` (`below`), or nothing: components already scale down to their minimums before anything is rearranged. |
| "in portrait" / "in landscape" | Usually nothing: a container with no `direction` follows its space's orientation, and a `free`-ratio component turns with it. Otherwise a rule on `offered.aspect` (`below: 1` is portrait). |
| "stack these vertically when…" | `direction: "column"` set by a rule on the container. |
| "put X beside Y on wide screens" | A rule on `offered.aspect` with `atLeast` (e.g. 1.6) setting `direction: "row"`. |
| "make X bigger" | A larger `share`, or a higher priority if it must keep its size when space is short. |
| "always show X" | Priority `action` or `status`; never `decoration`. |
| "show X when Y happens" | `revealedBy` on X, and the component that handles Y emits that event. |
| "a scene", "a screen", "a level" | A `Scene`. |
| "a tutorial", "first X, then Y", "if they get it wrong, show Z", "repeat until…" | A `director` with a step for each stage. |
| "a panel", "a toolbar", "a group" | A `layout` nested in the scene. |
| "proportional", "fluid", "fixed ratio", "free ratio", "priority" | The layout prop of that name. |

## Styling

- Never use Tailwind responsive prefixes (`sm:`, `md:`, `lg:`, `portrait:` and the like), `@media` queries, `matchMedia`, `window.innerWidth` or `useIsPortrait` to size or arrange components inside the `Stage`. The layout containers and threshold rules decide size and arrangement.
- Never set sizes, positions, `flex` or margins on a layout container's children through `styling` or classes: the container sets them. Use `share`, `sizing`, the min and max props and rules instead. A size of `100%` (to fill the slot the container gives) and `auto` are allowed.
- Everything else is styled freely with Tailwind and CSS: colour, borders, fonts, shadows and spacing inside a component.
- The page never scrolls. A scrolling area is a design error the layout system warns about; fix it by giving lower-priority content less room, moving it to another screen or revealing it on demand.
