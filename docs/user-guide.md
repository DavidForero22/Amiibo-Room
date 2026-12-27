# User guide

⬅️ [Back to README](../README.md)

🌐 English | [Español](user-guide.es.md)

Amiibo Room runs in the browser at <https://amiiboroom.vercel.app>. There is no account to create.

![The bedroom of the house, with figures on its shelves](images/en/home.webp)

## Getting figures

![The van arrives, drops the parcel at the door and the new figure comes out of the box](images/en/delivery.webp)

1. Every two hours a van leaves a parcel at the front door. Press **Get the parcel**, or go outside from the map.
2. Open it: drag the tape, or hold down the button. **Skip** goes past the van or the opening.
3. The new figure moves into the house. It is always one you do not own yet.

You can leave the site; the time keeps counting. If the figure catalog cannot be reached, you see an error with a retry button and the wait does not start. Once you own every figure, there are no more parcels.

## The house

There are thirteen places. They open as your collection grows, and a closed door tells you how many figures are missing.

![The map at the start: closed rooms have a padlock and the next one says how many figures open it](images/en/map-start.webp)

- **Figures:** drag one to place it, let go while moving to throw it, or drop it on another to swap them. Tap it to see its name.
- **Things in the room:** almost everything reacts when tapped.
- **Map:** its button, `M` or `Alt` shows the whole house, to move around it.
- **Drawer:** its handle or `C` opens it. It takes figures from one room to another and has no limit. With "Quick put away", every figure you tap goes in.
- **Achievements:** a hundred stamps on a sheet, which can be sorted and filtered. Press one to see it up close. Of the locked ones you only see their difficulty and their place.

| Drawer | Achievements |
|---|---|
| ![The open drawer, with eight figures inside](images/en/drawer.webp) | ![The sheet of achievements, with those won and those missing](images/en/achievements.webp) |

## Buttons

| Button | Key | What it does |
|---|---|---|
| Tidy up | `O` | Places the figures by game series |
| Shake | `S` | Shakes the room |
| Sound | `N` | Turns it on or off, and it is remembered next time |
| Achievements | `L` | Opens the sheet of stamps |
| Options | `P` | Language, accessibility, graphics quality, your local weather, the festive decorations and your data |

**Notify me**, next to the countdown, turns on parcel notifications. They arrive while the site is open. They are not available on Android. To turn them off, reset the site permissions in your browser.

In **Options** you can choose to use the real weather of your area. The site explains what is sent before your browser asks for the location.

![The street by day, at dusk, with snow and in a storm](images/en/sky.webp)

The house dresses up for Chinese New Year, Carnival, St Patrick's Day, Easter, Halloween and Christmas. If you prefer it as always, turn it off in **Options**.

![The front of the house dressed up for each festivity](images/en/festivities.webp)

The lit sign out in the street says who made the site, where the data comes from and under which licences.

## On a phone

It plays the same, with a finger. Slide the background to look around the room.

![On a phone: a room, the map, the drawer and the achievements](images/en/mobile.webp)

## If it runs slowly

The house needs hardware acceleration, which some people have turned off in their browser. When that happens, a notice explains how to turn it on. You can open it again from **Options**, where you can also choose a lower graphics quality.

## Your data

Your collection is saved only in your browser. Clearing the site data, or using another browser or device, starts an empty collection. In **Options** you can:

- **Export:** downloads a `.json` file with your figures and where they are, your achievements, what you discovered with the telescope, the rooms visited and the records. Use it as a backup or to move to another browser. It does not include the wait or your preferences.
- **Import:** loads an exported file. If you already have figures or achievements, you are asked before they are replaced. Older files, with figures only, work too.
- **Delete:** removes your figures after a confirmation. It cannot be undone, and it does not reset the current wait or the achievements.
- **Erase everything:** removes all that the site has saved in this browser, including achievements, the wait and your preferences, and starts over.

When importing, the site only loads images from the AmiiboAPI project. If your browser does not allow saving, you can still play, but a notice reminds you that closing the page will lose it all.

The [privacy](https://amiiboroom.vercel.app/#privacy) notice says what is saved and which services the site connects to. It is also in **Options** and on the sign out in the street.

## Accessibility

The house can be used with the keyboard:

| Key | What it does |
|---|---|
| Arrows | Choose a figure, or move the one you hold |
| `Enter` | Picks it up or lets it go |
| `Page Up` and `Page Down` | Change shelf, or take it to a door |
| `T` | Throws it |
| `G` | Puts it in the drawer |
| `Esc` | Cancels, or closes the window you are in |
| `M` or `Alt` | Opens and closes the map |
| `C` | Opens and closes the drawer |

Each button shows its key, inside **Options** too. They can be hidden with **Show the keys**, under Accessibility, and they still work. They are not shown on phones or tablets.

That section has more options:

- **One-key shortcuts:** when off, the letters of the buttons do nothing. The arrows, `Enter`, `Esc`, `Alt` and the keys for figures still work.
- **Move by tapping:** tap a figure to pick it up and then the spot where it goes, without dragging. Buttons appear to look around the room, move closer, store the figure, throw it or put it back.
- **Reduce animations:** it also keeps rain and snow still.

Things and doors are also buttons, and changes are announced to screen readers. Known limits are in the [accessibility statement](accessibility.md).
