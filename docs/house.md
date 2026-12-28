# How the house is built

⬅️ [Back to README](../README.md)

🌐 English | [Español](house.es.md)

How the code of `src/house/` is divided, so that a room can be changed without touching the others. What there is in each room is in [rooms.md](rooms.md); the achievements, in [achievements.md](achievements.md); the rest of the site, in [architecture.md](architecture.md).

## Three rules

1. **The plan is in charge.** `plan.ts` says which rooms there are, where they are, when they open and which doors join them. The doors and the map on screen come from it.
2. **A room is a folder.** Everything that belongs to it is inside. None imports code from another.
3. **The engine does not know the rooms.** It knows about physics, camera and figures, but not about fridges or bathtubs.

## Folders

| Path in `src/house/` | Contents |
|---|---|
| `plan.ts` and `planQueries.ts` | The plan, and the questions asked of it |
| `rooms/<room>/` | `index.ts` (sizes, camera and what goes where), `ambience.ts` and one file per object |
| `objects/` | Pieces used by several rooms: doors, lamps, windows, weather |
| `engine/` | Drawing, physics, camera, figures, sound and quality |
| `state/` | Where each figure lives, rooms visited, weather, achievements and discoveries |
| `achievements/` | Catalogue of achievements |
| `telescope/` and `notebook/` | The sky of the telescope and its notebook |
| `ui/` | React components over the scene |
| `dev/` | The "Pruebas" (tests) panel: shown in development and, anywhere, with Ctrl + Alt + P |

Dependencies go in a single direction, and the page joins everything together:

```mermaid
flowchart LR
    page[pages/House.tsx] --> ui & rooms
    ui --> state --> plan[plan.ts]
    rooms --> objects --> engine
```

## Objects

The `index.ts` of a room is a list of what there is and where: moving a piece of furniture means changing a line, and removing it, deleting the line. Each object is written with `defineObject` and only answers the events it needs, such as being tapped, being dragged or receiving a figure.

- What an object creates through `room` (timers, lights, sounds, physical bodies) is freed by itself on leaving the room.
- If it affects another room, it asks the house. It never touches it directly.
- When the mouse goes over it, what can be tapped or picked up gets an outline: **blue** if it works and **grey** if figures are still missing (`engine/Outline.ts`). It comes by itself from `touch`. An object that gets unlocked says so with `isLocked`, and if its touch area does not have the shape one sees, it gives another in `outline`.
- The engine joins in a single drawing the fixed pieces with the same finish, even if their colours differ. **It is best to repeat finishes** (`roughness: 0.55` for wood).

## Figures

Each figure is its photo inside an acrylic plate, on a round base. Everything is in `engine/figures/`. The photo is used whole, with its own stand, and is cut out in the background: the result is saved in the browser.

## Doors, minimap and drawer

**Doors**
- Tapping a side door takes you to the room on that side, and you come in from the opposite one. Up and down are solved with stairs or hatches.
- When changing rooms, the door of the room you are going to is shown (`ui/Doorway.tsx`). Its bulbs light up as it gets ready; once it is, it opens and the view goes through. Behind it is the real room. With reduced animations there is a fade to dark.
- A closed door has six bulbs that show the progress towards it. Only the **next** one to open has them: with 205 figures there would be no room for a bulb each.
- The darkroom does not show a door. It is found with the book in the library.
- Dragging a figure to an open door moves it there.

**Minimap**

![The map, with every room open and who lives in each one](images/en/map.webp)

- It is the whole house in section, full screen, with a photo of each open room and the figures that live in it. It unfolds with its button, with `M` or with `Alt`: held down, it shows while you press it; with a tap, it stays open.
- It marks where you are and where a new door is waiting. Tapping an open room takes you there.
- Of closed rooms only the name is shown. **Only the next one to open says how many figures it takes.**
- The photos are in `ui/rooms/<room>.webp`, 480 pixels wide and without figures. If one is missing, the room appears without a photo.
- Long names carry an optional hyphen (`\u00AD`) in their `short` text, to break well on phones.
- It is HTML with normal buttons, not part of the 3D, so it works with the keyboard and with screen readers.

**Drawer**

![The open drawer at the foot of the room](images/en/drawer.webp)

- It takes figures from one room to another. **It has no limit**: it shows eight per page, in one row, or in two if the screen is narrow. The last one put away comes first.
- It opens by itself when a figure is lifted, and with its handle or `C`. It stays open when changing rooms.
- To put away: drag the figure to the drawer, tap it and press "Put away", or `G` with the keyboard. With **Quick put away**, a button of the drawer, tapping each figure is enough (`Enter` with the keyboard); it turns off when the drawer closes.
- To take out: tap it and it comes out here, drag it to its place, or "Take all out". A room holds 30 figures; those that do not fit stay in the drawer.
- With a figure in hand, stopping over the map button unfolds it, and the figure can be dropped in any open room. They cannot be left in the street.
- Figures fly in 3D to behind the front of the drawer and come out from there (`putAway` and `expectFrom` in `HouseEngine`). Their photos fall into the slot or rise from it, and the others make room (`ui/drawerMotion.ts`). With reduced animations none of this moves.
- **Keys:** each button shows its own in a `<kbd>`, `Esc` included, and the "Show the keys" setting in Options (`ui/useKeyHints.ts`) hides them all from `<html data-keys>`. It is on by default; without a mouse or a keyboard, as on phones, it does not appear. Keys work even when hidden. A new button registers its own with `ui/useShortcuts.ts`, the same in every language, draws it with `ui/LetterKey.tsx` and announces it with `useKeyName` (`ui/useSingleKeys.ts`). That way everything disappears when "One-key shortcuts" is turned off, which does not affect the arrows, `Enter`, `Esc`, `Alt` or the keys for figures.
- **Move by tapping** is an option, off by default, for those who cannot drag: one tap picks up and another puts down (`tapped` in `engine/input/PointerInput.ts`). Its buttons are in `ui/TapControls.tsx`, and the telescope adds its own. Everything done by dragging also needs a button or a tap.
- What can already be seen ("… is now on the roof") is only told to screen readers (`confirm`). In Options it can also be asked for in writing. What one needs to know, such as nobody else fitting, is always shown (`announce`).
- The buttons stick to the edges and do not move when the drawer opens: the strip on the right ends where the open drawer reaches (`--house-tray`). When going over it, a light slides from one button to another and changes colour (`ui/RoomTools.tsx`). The main action fades away while the map or the drawer are open.
- On opening a parcel, a button leads to the room of the new figure until one goes in (`newcomer` in `pages/House.tsx`). Achievements wait for the map and the drawer to close.
- Status messages appear under the name of the room (`ui/RoomStatus.tsx`). Only those that explain a button stay at the bottom.
- The engine knows nothing about the drawer: it tells what is carried and dropped (`onCarry`, `onDrop`), and the page decides. Whatever accepts figures has `data-drop` in the HTML.

## Deliveries

There is **a single way to receive figures**: a van leaves a parcel at the front door.

| When the wait ends | What is seen |
|---|---|
| With the page in front | The view goes out to the street, the van arrives, a leg kicks the parcel out, it bounces on the doormat and the van leaves |
| With the page closed or in the background | The parcel is already at the door |

![The van arrives, drops the parcel and the figure comes out of the box](images/en/delivery.webp)

- **Notice:** while the parcel waits, the minimap shows a red bubble with an exclamation mark over the outside. On phones it also appears on the map button. The main button becomes "Get the parcel", with the box hopping (`ui/ParcelButton.tsx`).
- **Opening it:** the tape is peeled off by dragging, or by holding down the button. The box squashes like a spring and throws the figure up, closes to catch it on top, and the figure goes into the house. It turns the corner before the door closes, so that it is not seen disappearing. It goes to the last room you were in or, if that is full, to another open one.
- **Skipping:** both scenes have a "Skip" button at the top right (`ui/SkipButton.tsx`), which also answers to `Esc`. While the tape is being peeled off, `Esc` leaves the parcel closed and the button opens it. Everything happens the same, but at once, in the dark and without sound (`skipScene` in the engine and `skip` in `tweens.ts`), so a new scene can be skipped if it moves with `tweens`.
- **The only way outside is the map** or the parcel button. The front door only leads in (`WAY_IN` in `plan.ts`).
- **The outside does not keep figures.** Its windows light up as rooms open.
- If you are holding a figure, the van waits for you to let go. With reduced animations there is no van: the parcel appears, and on opening it the figure is already on top of the box.

```mermaid
sequenceDiagram
    participant G as useGift
    participant D as useDelivery
    participant S as Street
    participant P as Person
    G->>D: Two hours have passed
    D->>S: Send the van
    S->>P: Parcel at the door
    P->>S: Peels off the tape
    S->>G: Which figure is inside?
    G->>G: Chooses it and saves it
    S->>P: The figure comes out and goes in
    G->>G: Another wait starts
```

How the code is divided:

- `src/logic/useGift.ts`: the two-hour wait, the choice and the saving.
- `ui/useDelivery.ts`: decides whether the van comes or the parcel is already there.
- `rooms/outside/delivery.ts`: the arrival of the van and the order of the opening. It knows nothing about waits or saving.
- `rooms/outside/unboxing.ts`: how the figure comes out of the box and goes into the house.

The figure is chosen when the opening starts and is noted in `pendingGift`: leaving or reloading does not repeat the draw. It is saved as soon as the parcel opens, **before** the animation, so closing the tab halfway does not lose it.

### Lights that depend on the collection

A lamp with `litAt` does not work until you have that many figures. It is changed in the `index.ts` of each room.

| Light | Figures |
|---|---|
| Bedroom shelves | 1 |
| Gamepad neon sign | 3 |
| Small bedroom shelves | 5 |
| Left kitchen shelves | 8 |
| Right kitchen shelf | 11 |

## The telescope

| Sky | Notebook |
|---|---|
| ![Saturn in the middle of the lens](images/en/telescope.webp) | ![The page of a constellation in the notebook](images/en/notebook.webp) |

- It is in the bedroom, looking out of the window (`rooms/bedroom/telescope.ts`).
- When tapped, the camera goes to the eyepiece and a screen of the page opens over the room, which stops meanwhile (`openScreen` in `LiveRoom`). The sky is a 2D drawing: it is always a clear night.
- It is in `src/house/telescope/`. `Eyepiece` moves the view and notices what is in the middle, `SkyPainter` draws and `SkyInput` takes mouse, fingers and keyboard. The drawings of the planets (`globes`) and of the distant objects (`portraits`) are painted point by point, a bit at a time (`sprites`), so that the sky does not stop. The faint stars that show up when getting closer are worked out on the way by `deepField`. The buttons are `src/house/ui/Telescope.tsx`. `TelescopeLoader.tsx` downloads it the first time it is used: nothing else in the house should import it, or it would always be loaded again.
- The notebook is in `src/house/notebook/`. `Notebook` is what is written and the buttons, `PageTurner` turns the pages, `Leaf` is the page that bends in the air, and `sketch` and `Pencil` make the pencil drawings from the same data as the sky.
- **Names come in little by little** as the look gets closer to something and brings it towards the middle of the lens, and fade the same way. Only those of what has already been discovered (`nameShowing` in `Eyepiece`).
- **To add a constellation**, an entry in `constellations.ts` with its stars and lines. **For a planet or a moon**, one in `bodies.ts`. **For a distant object**, one in `wonders.ts`, its drawing in `portraits.ts` and its pencil sketch in `notebook/wonderSketches.ts`. In all three cases, its name, note and clue go in `src/i18n/locales/sights.es.ts` and `sights.en.ts`, and its handwritten notes in `notes.es.ts` and `notes.en.ts`; the printed part of the right page, its facts and a few lines, in `details.es.ts` and `details.en.ts`, and its links to Wikipedia and NASA in `notebook/links.ts`; if they are missing, it does not compile. The rest comes by itself: it can be discovered, is saved and goes into the notebook.
- Constellations and distant objects are roughly in their place. What moves (planets, the comet, the asteroid and the probe) is in fixed places, not in those of that night. The clues describe those places: if something is moved, its clue has to be checked.

## The bathroom mirror

![The misted mirror, with a word written on it](images/en/mirror.webp)

- It is in `rooms/bathroom/mirror.ts` and its pieces in `rooms/bathroom/glass/`: `mistedGlass` paints the glass and the mist, `reflection` what is reflected, `handwriting` compares what is written and `apparition` keeps the timing of the scene.
- **Mist:** it depends on how many taps are running among bathtub, basin and shower. With one it mists up a little; with two one can already write.
- When tapped, the camera moves closer and the page only follows the finger (`ui/MirrorScreen.tsx`): the drawing is made on the glass of the room itself, which stays alive. With the keyboard, a button writes "BOO".
- **Sound:** touching the glass makes a tap, and dragging, a rub that follows the speed of the finger (`glassTap` and `glassRub` in `engine/sound.ts`). The rub only sounds if there is mist to write on.
- **The word** is not read: the shape of the strokes is compared, so any language or scribble is valid. A gap has to be left between one and the next.
- **The scene** only happens at night, with the sun down in the sky of the house. The shadow is seen for three seconds.
- **Flashes:** never more than three per second, for safety with epilepsy. With reduced animations the light goes down and up without flickering.
- `room.power` is the current that reaches all the lamps of the room, from 0 to 1.

## The sky

![The street by day, at dusk, with snow and in a storm](images/en/sky.webp)

- The street follows the time: night, dawn, day and dusk. By day, the street lamp and the windows turn off.
- **Indoors**, what is seen through the windows and the light that comes in follow the same sky: bedroom, kitchen, garage, greenhouse and attic. The lamps do not change, and thunder is quieter.
- **What is thrown off the roof** falls to the street and comes back a few seconds later. It is turned on by `drop` in the limits of the room (`RoomBounds`): the metres down to the bottom. Without it, what goes out comes back at once.
- **On the roof** the sky is the same, with sun, rain and snow. The string lights turn on at nightfall. By day the fireworks have less bright colours.
- **Without permission:** the time is that of the device and the weather, that of the game: clear by day and rain at night.
- **With permission:** the sun and the weather are those of where the person is. Weathers: clear, cloudy, fog, rain, snow and storm, each with its strength.
- **The location is never asked for on arrival.** The button is in Options (`ui/WeatherOptions.tsx`); when pressed, it explains what is sent, to whom and what is saved, and the browser only asks after accepting. The same button removes it. On another visit it is used again only if the browser is not going to ask again.
- The location is rounded to one decimal (about 10 km), sent to Open-Meteo and forgotten when the page closes.
- **Open-Meteo** needs no key. It is free only for non-commercial use (no ads or subscriptions) and requires its link: it is in Options, next to the button.
- Lightning is slow and dim, and with reduced animations it does not appear: only the thunder is heard.
- Only one light casts shadows at a time: the sun or the street lamp (`castShadowsFrom`). The street takes 50 draw calls, and 59 with snow.
- **The sign** (`rooms/outside/sign.ts`) keeps the "About". When tapped, the camera moves closer and the page shows it with the same look (`ui/AboutSign.tsx`). Unlike with the telescope, the street stays alive behind.
- To try any sky, the "Pruebas" panel has sun, weather and strength.

## Festivities

The house dresses up by itself for Chinese New Year, Carnival, St Patrick's Day, Easter, Halloween and Christmas. It can be turned off in Options.

![The front of the house in each festivity](images/en/festivities.webp)

- **The dates** are in `state/festivities.ts`, by the clock of the device. Easter and Carnival are worked out. Chinese New Year is a table written by hand up to 2040: after that it has to be extended.
- **If two meet,** the nearest one wins. If they fall on the same day, one dresses the front and the other, the rooms.
- **A room only knows which festivity it is** (`room.festivity`), not when. If it changes with the house open, the room is set up again with everything in its place (`redress`).
- **Indoors, only walls and furniture.** The floor belongs to the figures. Each room gives its free spots to `decorations`, and one of its doors has `isFestive`.
- **The pieces** are in `objects/festive/`. `Trimmings` joins them with the finish of wood, so they are drawn with the furniture: a room takes four more draw calls at most. The bulbs shine, but do not cast light.
- The "Pruebas" panel has a button for each festivity.

## Saved data

Besides the collection, the house saves these keys of `src/storageKeys.ts`:

| Key | Contents |
|---|---|
| `housePlacements` | Room (or `drawer`), position and rotation of each figure, by `amiiboId` |
| `houseVisited` | Doors you have already opened, so as not to repeat the animation |
| `houseWeather` | That the person accepted, and the last weather received. Never the location |
| `houseQuality` | The graphics quality chosen |
| `houseFestivities` | Whether the house dresses up for festivities |
| `houseWrittenMoves` | Whether moving figures is told in writing |
| `houseSingleKeys` | Whether one-key shortcuts work |
| `houseTapMoves` | Whether figures are moved by tapping |
| `houseMuted` | Whether the sound is off |
| `houseDiscoveries` | What has been discovered with the telescope |
| `pendingGift` | The figure inside the parcel that is still closed |
| `houseAchievements` | Achievements won and progress |
| `houseRecord` | Your three best scores in the minigame |

- Which rooms are open **is not saved**: it is worked out from the number of figures.
- Figures that lived in a room that is now closed lose their place, so that they do not stay where nobody can reach.
- Figures with no saved place appear in the bedroom and, if it is full, in the next room visited. If there is no space left in any, they are not seen until another opens.
- On importing or deleting the collection, the page reloads: the room one was in may no longer be open. If the browser does not allow saving, importing does not reload, or what was imported would be lost.

## Adding a room

1. Create `rooms/<room>/` with `index.ts`, `ambience.ts` and one file per object.
2. Reuse what is in `objects/`. If an object is useful in two rooms, move it to that folder.
3. Add the room to `plan.ts` and to `rooms/index.ts`, and its doors on both sides.
4. Write the texts in `es.ts` and `en.ts`.
5. Add its photo for the map in `ui/rooms/<room>.webp`.
6. Light its window at the front of the house, if it faces the street.
7. Note the change in `versions.json`, in one line.

Doors go on the back wall and need a free gap of 2.1. The one to the laundry is a hatch (`rooms/garage/trapdoor.ts`).

It is finished when:

- It has a star object and at least three more that react when tapped, also with the keyboard.
- 24 figures fit and can be placed, thrown and swapped.
- It does not go over 120 draw calls, 80,000 triangles, 9 lights (one with shadow) and 40 objects with physics. The "Pruebas" panel warns.
- Figures are seen in their own colours: no light burns them out.
- It has been seen on a computer, on a phone upright and sideways, and with reduced animations.

## Performance

- Only one room is active, and each one is downloaded when getting near it.
- The shadow is worked out again only if something moves, so every loose object must end up stopping.
- `engine/quality.ts` chooses between high, medium and low quality. Rooms do not know which one they are in. One can be fixed in Options (`ui/useQuality.ts`): then it no longer goes down by itself, unless the browser loses the 3D.
- `engine/graphics.ts` notices if the browser draws without the graphics card. Then the house starts in low quality and a notice (`ui/GraphicsHelp.tsx`) explains how to turn it on, once per visit. It is also in "Options".
- The kitchen, the garage and the living room are at the limit of draw calls: whatever is added must be made up for.
- **It still has to be tried on a real phone.**

On small screens, each room declares stops for the sliding, and everything that is dragged, turned or shaken also has a button.

## What to touch for each change

| I want to… | I edit |
|---|---|
| Change when a room opens | `plan.ts` |
| Move or remove a piece of furniture | `rooms/<room>/index.ts` |
| Change how an object reacts | `rooms/<room>/<object>.ts` |
| Change all the windows | `objects/window.ts` |
| Change the colours of each time or weather | `objects/weather/mood.ts` |
| Open a room to the air | `weather` and `openAir` first in `objects`, and then `skyline`, `rain` and `snow` |
| Put a window in a room | `weather` first in `objects`, `skyGlass` behind the gap and `followDaylight` in its lights |
| Change the weather without permission, or the service | `state/weather.ts` |
| Change the dates of a festivity | `state/festivities.ts` |
| Change the decorations of a room, or of the front | `decorations` in its `index.ts`, or `rooms/outside/festiveFront.ts` |
| Change the map or the drawer | `ui/Minimap.tsx`, `ui/Drawer.tsx`, `ui/drawerMotion.ts` and `styles/house.css` |
| Change what happens when a figure moves or is put away | `ui/useMoving.ts` |
| Change how figures are thrown | `engine/figures/` |
| Tune performance on phones | `engine/quality.ts` |
| Change the options or the credits | `ui/Options.tsx` and `styles/house-options.css` |
| Change the van, the parcel or the animation | `rooms/outside/` |
| Add a room | A line in `plan.ts`, its door, its folder, a line in `rooms/index.ts` and its texts in Spanish and English |

TypeScript warns if a room of the plan has no folder or texts.
