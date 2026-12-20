# User guide

⬅️ [Back to README](../README.md)

🌐 English | [Español](user-guide.es.md)

Amiibo Room runs in the browser at <https://amiiboroom.vercel.app>. There is no account to create.

## Pages

| Page | Address | What you do there |
|---|---|---|
| Collection | `/` | See your room and every figure you own |
| Unlock | `/unlock` | Open the gift and get a new figure |

## Unlocking figures

1. Go to **Unlock** and open the box.
2. A figure you do not own yet is revealed. Press the heart to mark it as a favorite.
3. Press **Accept** to go to your collection. Closing the dialog keeps you on the Unlock page; the figure is yours either way.

![Opening the gift and revealing a figure](../src/assets/docs/unlock-showcase.gif)

Each gift starts a two-hour wait, shown on the Unlock page and on the wall clock in the room. You can leave the site; the time keeps counting. If the figure catalog cannot be reached, you see an error with a retry button and the wait does not start.

Once you own every figure, there are no more gifts to open.

## Your collection

![Browsing the collection](../src/assets/docs/collection-showcase.gif)

### The room

The shelves display your favorites, in the order you unlocked them. They hold 15 figures. Your first figure is marked as a favorite automatically.

### The list

- **Search** by name. It matches the beginning of the name: "Mar" finds "Mario".
- **Filters** narrow the list to a game series or to favorites only.
- **Sort** by newest, oldest, name (A to Z or Z to A), game series or favorites first.
- **Details:** select a figure to turn its card over and see the unlock date, Amiibo series and release dates by region.
- **Favorites:** press the heart on any card.

## Settings

| Setting | Where | Notes |
|---|---|---|
| Gift notifications | Header | Your browser asks for permission. Notices arrive while the site is open. To turn them off, reset the site permissions in your browser. |
| Light or dark mode | Header | Remembered between visits |
| Language | Header | English or Spanish. The first visit follows your browser language. |
| Reduce animations | More options menu | Starts from your operating system setting |

## Your data

Your collection is saved only in your browser. Clearing the site data, or using another browser or device, starts an empty collection.

The **More options** menu lets you:

- **Export collection:** downloads a `.json` file. Use it as a backup or to move to another browser.
- **Import collection:** loads an exported file. If you already have figures, you are asked before they are replaced.
- **Delete collection:** removes your figures after a confirmation. It cannot be undone, and it does not reset the current wait.

## Accessibility

The site can be used with the keyboard, including the gift and the dialogs. It provides a skip link, announces status changes to screen readers, and lets you reduce animations.
