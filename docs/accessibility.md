# Accessibility

⬅️ [Back to the README](../README.md)

🌐 English | [Español](accessibility.es.md)

Amiibo Room is a personal project. It aims to meet WCAG 2.2, level AA. Today it meets it **in part**: what is missing is listed below.

## What you can do

- Play everything with the keyboard, or without dragging with the **Move by tapping** option.
- Turn off one-key shortcuts, reduce animations, mute the sound and read what happens when figures move. All of it is remembered.
- Use things and doors as normal buttons, with changes announced to screen readers.
- Zoom the page up to 400%.

![The accessibility section in Options](images/en/options.webp)

The options are explained in the [user guide](user-guide.md#accessibility).

## Known limits

- The room is a 3D scene. A screen reader gets the name of each figure and thing, but not a description of how they look or where everything is.
- The arcade minigame depends on sight and speed. It is not needed to get figures, but some achievements need it.
- The contrast of figures and things changes with the light of the room and cannot be guaranteed.
- At high zoom, the help of the room scrolls, and some browsers cannot reach it with the keyboard.
- In Achievements, the name shown over a stamp cannot be closed without closing the window.
- On very small phones, the notice of an achievement covers part of the Options button for a few seconds. It can be closed.

## How it was checked

Self-assessment on 24 and 25 December 2026: axe-core, a keyboard walk, contrast, zoom and phone widths, in a Chromium-based browser. **It has not been tested with NVDA, VoiceOver or on a real phone.**

## Report a problem

Open an [issue on GitHub](https://github.com/DavidForero22/Amiibo-Room/issues). It helps to say what you were trying to do, your browser and, if you use one, your assistive technology.
