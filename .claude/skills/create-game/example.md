# Example: Star Catcher

A complete small game built the `create-game` way, in a Vite project called `stars` (its collection id is `stars`). manifesto's tests render the records below, so they work with the `game` release this file came with. Copy the shapes, not the content.

The developer asked for: "A title screen with the game's logo, a one-line introduction and a Play button. Play opens the game screen: a score meter and a time meter, the night sky where stars fall, and Left, Right and End round buttons. End round shows a 'Well caught!' message. On wide screens, put the controls beside the sky."

How the description was read:

| Component | Role | Why |
|---|---|---|
| Play, Left, Right, End round | `action` | The user touches them. `EmitButton` is registered as `action`. |
| Round-over message | `revealed` | It appears when the round ends (`revealedBy`). |
| Score and time meters | `status` | They show the state of the game. |
| The sky, the logo | `main` | The game itself. |
| The introduction | `supporting` | Text the user reads. |
| The title screen's background | `decoration` | It can be left off screen. |

"On wide screens, put the controls beside the sky" became one threshold rule (`side-by-side`), kept on a record in `records.json` so other screens can share it. Nothing was added for phones or portrait: each scene, the layout container of its screen, already scales its children down to their minimums and follows its space's orientation.

The two screens replace one another, so both are in the group `pages`, which the scene provider lists in `exclusiveGroups`: showing one hides the other. The game has no sequence of steps to follow, so it has no `director`.

Every component definition here is complex, by the component definitions rule in `create-component`: each has custom props (an image's address, a text's line length, a button's event), or holds such a definition in its `items`. So each is a record in `records.json`, named in its parent's `items` by its id, and `App.tsx` creates the root record, `star-game`, by its id.

Scenes are what `scene:activate`, `scene:hide` and director steps name (here, Play's `payload` names the play scene), so the stage gives each scene its id where it uses it, `title` and `play`, named after its role in the game. Every other component's id is derived from its nearest named parent: the Play button is `title-play-button`, the `controls` layout in the play scene is `play-controls`, and the End round button in it is `play-controls-end-round-button`. `App.tsx` gives the root its id, `game`, because the framework derives no id for a component written in TSX.

## `collection/src/schemas.ts`

```ts
import { z } from 'zod';
import { cssProperties } from '@adaptivebehaviour/manifesto/src/manifesto/schemas';

export const emitButtonProps = z.looseObject({
  emits: z.string(),
  payload: z.unknown().optional(),
  styling: cssProperties.optional(),
}).meta({ id: 'EmitButtonProps' });
```

## `collection/src/components/EmitButton.tsx`

Made with `create-component`: a leaf that emits the event named in its props when it is touched. It uses `ui`'s button classes, so it looks like `ui`'s `Button`.

```tsx
'use client';

import type { RecordComponent } from '@adaptivebehaviour/manifesto/src/create';
import { propsOf } from '@adaptivebehaviour/manifesto/src/schema';
import { toCss } from '@adaptivebehaviour/manifesto/src/manifesto/schemas';
import { useEmit } from '@adaptivebehaviour/game/src/index';
import { emitButtonProps } from '../schemas';

/** A button that emits `props.emits` (with `props.payload`) in its scene provider when it is touched. */
export const EmitButton: RecordComponent = ({ record }) => {
  const emit = useEmit();
  const { emits, payload, styling } = propsOf(emitButtonProps, record);
  return (
    <button
      type="button"
      data-id={record.id}
      className="button button-primary button-md"
      style={toCss(styling)}
      onClick={() => emit(emits, payload)}
    >
      {record.items[0] as string}
    </button>
  );
};
```

## `collection/src/records.json`

```json
[
  {
    "id": "EmitButton",
    "kind": "root",
    "factory": "EmitButton",
    "props": { "emits": "" },
    "items": ["Button"]
  },
  {
    "id": "star-game",
    "factory": "scene-provider",
    "props": { "exclusiveGroups": ["pages"] },
    "items": ["star-stage"]
  },
  {
    "id": "star-stage",
    "factory": "stage",
    "items": [
      { "extends": "title-screen", "id": "title" },
      { "extends": "play-screen", "id": "play" }
    ]
  },
  {
    "id": "title-screen",
    "factory": "scene",
    "props": { "group": "pages", "direction": "column" },
    "items": ["logo", "introduction", "play-button", "sky-background"]
  },
  { "id": "logo", "factory": "proportional-image", "props": { "url": "/images/logo.png", "alt": "Star Catcher" } },
  {
    "id": "introduction",
    "factory": "proportional-text",
    "props": { "charsPerLine": 28 },
    "items": ["text:Catch the falling stars before they reach the ground."]
  },
  { "id": "play-button", "factory": "EmitButton", "props": { "emits": "scene:activate", "payload": "play" }, "items": ["Play"] },
  {
    "id": "sky-background",
    "factory": "image",
    "props": { "url": "/images/sky.png", "alt": "", "width": "auto", "height": "auto", "priority": "decoration" }
  },
  {
    "id": "board-and-controls",
    "kind": "root",
    "factory": "scene",
    "props": {
      "direction": "column",
      "rules": [
        { "id": "side-by-side", "when": { "measure": "offered.aspect", "atLeast": 1.6 }, "set": { "direction": "row" } }
      ]
    }
  },
  {
    "id": "play-screen",
    "factory": "scene",
    "extends": "board-and-controls",
    "props": { "group": "pages", "initiallyVisible": false },
    "items": ["meters", "night-sky", "controls", "round-over-message"]
  },
  { "id": "meters", "factory": "layout", "props": { "direction": "row" }, "items": ["score-meter", "time-meter"] },
  { "id": "score-meter", "factory": "Progress", "props": { "value": 0, "max": 20, "size": "lg", "valueLabel": "Score" } },
  { "id": "time-meter", "factory": "Progress", "props": { "value": 60, "max": 60, "size": "lg", "valueLabel": "Time" } },
  {
    "id": "night-sky",
    "factory": "proportional-image",
    "props": { "url": "/images/board.png", "alt": "The night sky, with falling stars", "share": 4 }
  },
  {
    "id": "controls",
    "factory": "layout",
    "props": { "direction": "row" },
    "items": ["left-button", "right-button", "end-round-button"]
  },
  { "id": "left-button", "factory": "EmitButton", "props": { "emits": "move", "payload": "left" }, "items": ["Left"] },
  { "id": "right-button", "factory": "EmitButton", "props": { "emits": "move", "payload": "right" }, "items": ["Right"] },
  { "id": "end-round-button", "factory": "EmitButton", "props": { "emits": "round-over" }, "items": ["End round"] },
  {
    "id": "round-over-message",
    "factory": "game-toast",
    "props": { "tone": "success", "revealedBy": "round-over" },
    "items": ["Well caught!", "The round is over."]
  }
]
```

The meters show fixed values here. A meter that follows the game is a project component that reads a scene state slot with `useSceneState`, registered with the `status` priority. The `move` events are handled by whatever component holds the game's state, with `useSceneEvent('move', …)`.

## `collection/src/index.ts`

```ts
import { defineCollection } from '@adaptivebehaviour/manifesto/src/registry';
import { defineFactory, validateRecordsJson } from '@adaptivebehaviour/manifesto/src/schema';
import type { RegistryTarget } from '@adaptivebehaviour/manifesto/src/create';
import { typePriorities } from '@adaptivebehaviour/game/src/index';
import { EmitButton } from './components/EmitButton';
import { emitButtonProps } from './schemas';
import records from './records.json';

function register(target: RegistryTarget): void {
  defineFactory({ type: 'EmitButton', props: emitButtonProps, component: EmitButton }).register(target);
  // Something the user touches starts an action, so it is never scaled away before the game's content.
  typePriorities.set('EmitButton', 'action');
  for (const record of validateRecordsJson('stars/records.json', records)) {
    target.recordRegistry.set(record.id as string, record);
  }
}

export const stars = defineCollection({ id: 'stars', dependsOn: ['manifesto', 'game', 'ui'], register });
```

## `src/App.tsx`

```tsx
import { useEffect, useState, type ReactNode } from 'react';
import { getCollection } from './registry';

/** Renders the screen tree, the record `star-game`, once, and nothing until it has been built. */
export function App() {
  const [screen, setScreen] = useState<ReactNode>(null);
  useEffect(() => {
    let live = true;
    void getCollection().createAsync('star-game', { id: 'game' }).then((element) => {
      if (live) setScreen(element as ReactNode);
    });
    return () => { live = false; };
  }, []);
  return screen;
}
```

In Electron the same component is `src/renderer/App.tsx`, once the developer has agreed that the game replaces the starter screen.

## Next.js

`src/registry.ts` is the server's registry in Next.js, so the component that renders the tree is a Client Component that uses the browser's, `src/registry.client.ts`. Both are composed from the list in `src/collections.ts`, which holds the project's collection already.

```tsx
// src/app/Game.tsx
'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { getCollection } from '@/registry.client';

/** Renders the screen tree, the record `star-game`, once, and nothing until it has been built. */
export function Game() {
  const [screen, setScreen] = useState<ReactNode>(null);
  useEffect(() => {
    let live = true;
    void getCollection().createAsync('star-game', { id: 'game' }).then((element) => {
      if (live) setScreen(element as ReactNode);
    });
    return () => { live = false; };
  }, []);
  return screen;
}
```

```tsx
// src/app/page.tsx
import { Game } from './Game';

export default function Home() {
  return <Game />;
}
```

A page can also build the tree on the server, with no Client Component and no registry in the browser. Its first screen is then in the page's HTML. Use it only when no threshold rule uses a measure of the project's own (`layout-reference.md`, "Threshold rules"):

```tsx
// src/app/page.tsx
import type { ReactNode } from 'react';
import { getCollection } from '@/registry';

export default async function Home() {
  return (await getCollection().createAsync('star-game', { id: 'game' })) as ReactNode;
}
```
