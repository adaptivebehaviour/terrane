# game layout reference

The `game` collection's layout system, as `create-game` uses it. Import anything named here from `@adaptivebehaviour/game/src/index`. The tables are checked against the `game` package in manifesto's own tests, so they match the release this file came with.

## Components

| Factory | Collection | What it is |
|---|---|---|
| `scene-provider` | game | The scope that scene events and scene state live in. The root of the screen tree. Props: `exclusiveGroups`, the groups of scenes that show one scene at a time. |
| `director` | game | Shows and hides scenes step by step ("Directing scenes" below). It displays nothing: put it directly in the `scene-provider`, never in a scene or a `layout`, where it would take up space. |
| `stage` | game | The application's root: the whole viewport, offered to its children. It never scrolls and never scales its content as one picture. |
| `scene` | game | One screen, and its layout container: fills the stage and sizes and arranges its children. Shown by `scene:activate` and hidden by `scene:hide`; a hidden scene keeps its state. Props: the container props below, `initiallyVisible`, `group` (a group's name or a list of names), `fadeInMs`, `backgroundImage` (`{ url }`), `styling`, and `layout` (default `true`; `false` for a screen that lays itself out, whose children are then outside the layout system). |
| `layout` | game | A layout container nested in a scene, for a group of components that belong together: sizes and arranges its children. |
| `proportional-text` | game | A block of text, one line per item, `charsPerLine` characters wide (default 40), scaled as a whole. |
| `proportional-image` | game | An image (`url`, `alt`) at its own or design size, scaled as a whole. |
| `proportional-radio-group` | game | A set of options, one per item, each at least 48 px; its selection is the scene state slot named by its id (`{ selectedIndex }`). |
| `game-toast` | game | A message (items: title, then body) with a 48 px close button. Props: `tone` (`neutral`, `accent`, `success`, `warning`, `danger`). |
| `Button` | ui | A button; its label is its first item. |
| `IconButton` | ui | A button showing an icon (`src`). |
| `Progress` | ui | A meter (`value`, `max`). |
| `text` | manifesto | A line of text. |
| `image` | manifesto | An image (`url`, `alt`, `width`, `height`). |

## Layout props

Every child of a layout container can carry these in its `props`.

| Prop | Values | Default | Meaning |
|---|---|---|---|
| `priority` | `action`, `revealed`, `status`, `main`, `supporting`, `decoration` | from its type, or `revealed` with `revealedBy` | What gives way first when space is short ("Priorities"). |
| `sizing` | `proportional`, `fluid` | from its type, else `proportional` | Proportional scales itself and its content with its space; fluid fills its space and its content reflows. |
| `share` | a positive number | 1 | Its share of the container's main axis, relative to its siblings. |
| `ratio` | `fixed`, `free` | `fixed` | Proportional only. Fixed keeps one aspect ratio; free turns between portrait and landscape with its space. |
| `designWidth` | CSS px | its natural size, at most 30em wide | Proportional only. The size its content is laid out at before scaling; for `free`, the landscape size. |
| `designHeight` | CSS px | its natural size | As `designWidth`. |
| `maxScale` | a positive number | none | Proportional only. The largest scale. |
| `minWidth` | CSS px | its type's minimum | Fluid: its smallest size. Proportional: replaces its type's minimum. |
| `minHeight` | CSS px | its type's minimum | As `minWidth`. |
| `maxWidth` | CSS px | none | Fluid only. Its largest size. |
| `maxHeight` | CSS px | none | Fluid only. |
| `rules` | threshold rules | none | Rules that change these props ("Threshold rules"). |
| `revealedBy` | an event name | none | It is not on screen until the event is emitted in its scene provider. |

## Container props

The own props of a `scene` and a `layout`, besides the layout props a `layout` carries as a child.

| Prop | Values | Default | Meaning |
|---|---|---|---|
| `direction` | `row`, `column`, `auto` | `auto` | The main axis. `auto` follows the orientation of the container's own space. |
| `gap` | CSS px | 8 | The space between children. |
| `priority` | as above | its highest child's | Its priority as a child of another container. |

## Defaults by type

| Type | Priority | Sizing | Minimum size |
|---|---|---|---|
| `Button` | `action` | `proportional` | its text at 12 px and 48 × 48 px |
| `IconButton` | `action` | `proportional` | 48 × 48 px |
| `proportional-radio-group` | `action` | `proportional` | its text at 12 px and 48 px options |
| `Toast` | `revealed` | `proportional` | from its content |
| `game-toast` | `revealed` | `proportional` | its text at 12 px and a 48 × 48 px close button |
| `Progress` | `status` | `fluid` | 48 × 8 px |
| `image` | `main` | `proportional` | 12 × 12 px |
| `proportional-image` | `main` | `proportional` | 12 × 12 px |
| `animation` | `main` | `proportional` | from its content |
| `text` | `supporting` | `proportional` | its text at 12 px |
| `proportional-text` | `supporting` | `proportional` | its text at 12 px |

Any other type is `main` and `proportional`. A minimum "from its content" means the smallest scale that keeps its text at 12 px or more and its touch targets at 48 × 48 px or more. Register the project's own types in `register()`: `typePriorities.set(type, priority)`, `typeSizings.set(type, sizing)`, `typeMinimums.set(type, { width, height })`.

## Priorities

Highest first:

1. `action`
2. `revealed`
3. `status`
4. `main`
5. `supporting`
6. `decoration`

When the children of a container do not fit, they give way in this order:

1. **Scale.** Children shrink towards their minimums, lowest priority first. A child shrinks only once every child of lower priority is at its minimum.
2. **Leave off decoration**, the last one first.
3. **Rearrange.** Children wrap onto more lines, then the container switches direction.
4. **Overload.** If nothing fits even then, the lowest-priority content that is not decoration scrolls inside its own slot, and `game` warns: a design error to fix.

A child keeps its own priority inside a container of lower priority: the container gives way around it first.

## Threshold rules

A rule changes a component's props when a measure crosses a threshold:

```json
{ "id": "stack", "when": { "measure": "offered.aspect", "below": 1.2 }, "set": { "direction": "column" } }
```

- `when` has a `measure` and `below` (the measure is less than the value) or `atLeast` (the measure is the value or more).
- `set` holds the props that replace the component's own while the condition holds. Rules apply in order, so a later rule's `set` wins.
- A record that `extends` another inherits its rules. A rule with the same `id` as an inherited one replaces it; a rule with a new `id` is added.

### Measures

- `viewport.width`: the viewport's width, in CSS px.
- `viewport.height`: the viewport's height, in CSS px.
- `viewport.aspect`: the viewport's width divided by its height (below 1 is portrait).
- `offered.width`: the width of the space the component's container offers.
- `offered.height`: the height of that space.
- `offered.aspect`: that space's width divided by its height.

Prefer `offered.*`: a nested container then responds to the space it actually has. A new measure is added with `registerMeasure(name, ({ viewport, offered }) => value)`. In Next.js a measure cannot be passed from the server to the browser, so a screen whose rules use one of the project's own is built in the browser, not in a server page.

## Events and state

All of these work only inside the `scene-provider`.

- `useEmit()` returns `emit(event, payload?)`.
- `useSceneEvent(event, handler)` runs `handler(payload)` whenever `event` is emitted.
- `scene:activate` (`SCENE_ACTIVATE_EVENT`), with a scene's id or a list of ids as its payload, shows those scenes. It hides other scenes only when they share an exclusive group with one it shows.
- `scene:hide` (`SCENE_HIDE_EVENT`) hides scenes. Its payload is a scene's id, `{ "group": "<name>", "except": ["<id>"] }` (`except` is optional), or a list of these.
- **Exclusive groups:** screens that replace one another share a `group` that the scene provider lists in its `exclusiveGroups`. A scene in no group never hides another.
- A component with `revealedBy: "<event>"` comes on screen the first time `<event>` is emitted, and stays.
- `useScene(name, initialState)` creates a named state slot and returns `[state, setState]`; `useSceneState(name)` reads one from anywhere in the provider. Each `scene` publishes `{ isActive }` in the slot named by its id. `useSetSceneState()` returns a function, `(name, patch)`, that changes any slot.

## Directing scenes

A `director` follows the steps in its `steps` prop. Use one when scenes follow a sequence, branch or loop (a tutorial, a story, the rounds of a game). Use `scene:activate` alone when a button simply opens another screen. Scenes still activate and update each other while a director runs.

```json
{
  "id": "guide",
  "factory": "director",
  "props": {
    "steps": [
      { "id": "welcome", "activate": ["welcome-card"], "until": { "event": "guide:next" } },
      {
        "id": "find",
        "hide": [{ "group": "overlay", "except": ["score-panel"] }, "welcome-card"],
        "activate": ["find-card"],
        "onStart": [{ "state": "board", "set": { "locked": false } }],
        "onEnd": [{ "emit": "sound:play", "payload": "chime" }],
        "branches": [
          { "until": { "event": "card:flipped", "where": { "match": true } }, "goto": "well-done" },
          { "until": { "after": 10000 }, "goto": "hint" }
        ]
      },
      { "id": "hint", "activate": ["hint-card"], "until": { "event": "guide:next" }, "goto": "find" },
      { "id": "well-done", "hide": ["find-card", "hint-card"], "until": { "state": "result-panel", "where": { "isActive": true } } }
    ]
  }
}
```

| Step field | What it does |
|---|---|
| `id` | The step's name, unique in the director. |
| `hide` | Scenes to hide: ids, or groups with an optional `except`. A step never hides a scene it activates. |
| `activate` | The ids of the scenes to show. |
| `onStart`, `onEnd` | Updates made when the step starts and ends: `{ "emit", "payload" }` emits an event, `{ "state", "set" }` sets fields in a state slot. |
| `until` | The condition that ends the step. With none, the step waits until the game moves the director on. |
| `goto` | The step that follows. With none, the next in the list. |
| `branches` | Several ways out, each with its own `until` and `goto`, in place of the step's own. The first condition met wins. |

- **Conditions:** `{ "event", "where" }` waits for an event, `{ "state", "where" }` for a state slot, and `{ "after" }` for a time in milliseconds. `where` is optional and names fields of the payload or slot and their values. A slot that already matches when the step starts ends it at once. Without `where`, a slot has to change.
- **Starting visibility:** a scene that a step activates starts hidden. Every other scene follows its own `initiallyVisible`. Once active, a scene stays until a step, another scene or an exclusive group hides it.
- **From the game:** `director:continue` with `{ "director": "<id>" }` ends the current step. `director:goto` with `{ "director": "<id>", "step": "<step>" }` goes to a named step.
- **Loops must wait:** steps that loop with all their conditions already met stop the director, with a warning that names them. Give one of them a condition that is not met yet when it starts.
- **Its state:** the slot named by its id holds `{ running, step, activated }`.
- **A scene on top of another** (a tutorial card over the game screen) sits beside it in the `stage`, after it, with `"styling": { "position": "absolute", "inset": 0 }`. It covers the screen below, so use a smaller box when the player must still reach that screen.

## Record details

- **The screen tree is records.** Each record names its children in `items` by their ids, and passes on its `items`, `props`, `refs` and `factory`. The app creates the root record by its id with `createAsync()`, which turns those ids into child records, also for a use written `{ "extends": "<record id>", "id": "<id>" }`. Which definitions are records follows `create-component`'s component definitions rule.
- **Ids** follow `create-component`'s "Component ids". A scene, and anything else that other code names, is given its id where it is used (`{ "extends": "title-screen", "id": "title" }`); `scene:activate`, `scene:hide` and director steps use those ids. Every other component's id is derived from its nearest named parent (`title-play-button`). `revealedBy` names an event, not an id.
- **`proportional-text` items are create-args:** write each line as `"text:<the line>"`.
- **`image` records** default to 1rem × 1rem. Give `"width": "auto", "height": "auto"` in their props so they show at their natural size and the container scales them; or use `proportional-image`.
- **`Progress`** with `"size": "lg"` is 8 px high, its minimum height.
- **The project collection's `register(target)`** must put its records into `target.recordRegistry`; the scaffolded `register()` only validates them.

## TSX equivalents

Only when the developer asks for TSX: `<SceneProvider>` around `<Stage {...stageRecord}>`, `<Scene {...sceneRecord}>` for each screen, `<Layout id="…" direction="column">` for a layout container, and each child wrapped in `<LayoutItem id="…" type="Button" priority="action">…</LayoutItem>`, which carries its type and layout props (in a Next.js server page a child without one loses them). The props, defaults, rules and priorities above are the same in both forms.
