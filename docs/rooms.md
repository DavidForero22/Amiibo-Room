# Rooms of the house

⬅️ [Back to README](../README.md)

🌐 English | [Español](rooms.es.md)

What there is in each room, when it opens and what each object does when tapped. For how the house is built inside, the requirements of each room and performance, see [house.md](house.md).

## Plan

```
                 ┌─────────────────────────────────────────┐
                 │                ROOF (all)               │
                 └──────────┬───────────────────┬──────────┘
                            │    ATTIC (205)    │
      ┌─────────────┬───────┴─────┬─────────────┼─────────────┐
      │  DARKROOM   │   LIBRARY   │   BEDROOM   │  BATHROOM   │
      │   (165)     │   (130)     │ (from start)│    (14)     │
      ├─────────────┼─────────────┼─────────────┼─────────────┼──────────────┐
      │ GREENHOUSE  │ LIVING ROOM │   KITCHEN   │   GARAGE    │   OUTSIDE    │
      │   (100)     │    (38)     │    (6)      │    (24)     │ (from start) │
      ├─────────────┴─────────────┼─────────────┴─────────────┴──────────────┘
      │        ARCADE (75)        │       LAUNDRY (55)        │
      └───────────────────────────┴───────────────────────────┘
```

This is how the doors join the rooms:

```mermaid
flowchart LR
    street[Outside] -->|way in only| bedroom[Bedroom]
    bedroom --- kitchen[Kitchen] & bathroom[Bathroom] & library[Library]
    kitchen --- living[Living room] & garage[Garage]
    garage ---|hatch| laundry[Laundry] --- arcade[Arcade]
    living --- greenhouse[Greenhouse]
    library -.-|red book| darkroom[Darkroom]
    library --- attic[Attic] --- roof[Roof]
```

## Unlocking

A room opens on reaching a certain number of figures in the whole collection, whichever room they are in.

| Figures | Room | Floor | Entered from |
|---|---|---|---|
| 0 | [Bedroom](#bedroom) | First | It is the starting room |
| 0 | [Outside](#outside) | Ground | Only from the map |
| 6 | [Kitchen](#kitchen) | Ground | Bedroom |
| 14 | [Bathroom](#bathroom) | First | Bedroom |
| 24 | [Garage](#garage) | Ground | Kitchen |
| 38 | [Living room](#living-room) | Ground | Kitchen |
| 55 | [Laundry](#laundry) | Basement | Garage, through a hatch in the floor |
| 75 | [Arcade](#arcade) | Basement | Laundry |
| 100 | [Greenhouse](#greenhouse) | Ground | Living room |
| 130 | [Library](#library) | First | Bedroom |
| 165 | [Darkroom](#darkroom) (secret) | First | Library, through the red book |
| 205 | [Attic](#attic) | Second | Library |
| All | [Roof](#roof) | Roof | Attic |

- **Closed door:** when tapped, it says how many figures are missing. The next one to open has bulbs that light up as you get closer.
- **Darkroom:** it is not on the map or announced until you go in for the first time.
- **Roof:** it asks for the whole catalogue, which today is 260 figures. If you have already been in and new figures come out, it stays open.
- **Lights:** some start off and work once you have a few more figures. In the tables they appear as "from N figures".

## What can be done in all of them

- **Figures:** drag them to place them, let go while moving to throw them, and drop them on another to swap places. If held for more than a second over another, the circle turns green and they stay standing on its head. On a cushion they lie down. When tapped, a figure hops and shows its name.
- **Moving house:** dropping a figure on an open door sends it to live in the other room. 30 fit in each room, and none lives outside.
- **Loose objects:** they are picked up and thrown just like figures. When tapped, they hop.
- **Keyboard:** objects and doors are also buttons, and figures move with the arrows.
- **Festivities:** on six dates of the year, the walls and the furniture are decorated. The floor stays free.
- **Buttons:** "Tidy up" places the figures by series, "Shake" shakes the room, "Sound" turns it on or off, "Achievements" opens the [sheet of achievements](achievements.md) and "Options", the language, animations, graphics quality, your local weather, the festive decorations and the data.

## Bedroom

"Midnight bedroom" · from the start

![The bedroom, with the gamepad neon sign and the telescope](images/en/room-bedroom.webp)

| Object | What it does |
|---|---|
| Telescope | You look through it and roam the sky freely, also by day or with clouds. There are 18 constellations, seven planets, the moon and 14 distant objects (galaxies, nebulae, a black hole, a quasar, a pulsar, a comet, Voyager 1…) to discover: keep them in the middle of the lens for a moment, and for anything that is not a constellation you have to zoom in, a lot for the smallest ones. When you discover something some bells ring and a quill notes it down in a corner. What you find stays in a ring notebook, with the handwritten notes of each finding and its date, and next to them its facts, a few lines and links to read more (on two pages on narrow screens); the index counts how many there are, and what is missing is a page with a question mark and a clue about where to look. Pages are turned by pulling them, with the buttons or with the arrows |
| Gamepad neon sign | Turns on and off (from 3 figures) |
| Light of the big shelves | Turns on and off (from 1 figure) |
| Light of the small shelves | Turns on and off (from 5 figures) |
| Floor lamp | Turns on and off |

**Loose:** three cushions and a can.
**Ways through:** doors to the kitchen, the bathroom and the library.

## Outside

"In front of the house" · from the start

![The front of the house, with the mailbox and the sign](images/en/room-outside.webp)

| Object | What it does |
|---|---|
| Parcel | It is opened to get a figure. The van leaves one every two hours |
| Mailbox | Raises or lowers the flag, which goes up by itself when there is a parcel |
| Street lamp | Turns on and off |
| Sign | The camera moves closer and the "About" can be read, with the credits and licences |

**Sky:** it follows the time of day. With permission, also the real weather of the area. By day the street lamp and the windows turn off.
**Loose:** a ball.
**Ways through:** you go out with the map, and come back also through the front door, to the bedroom.
**Windows:** they light up when the bedroom, the kitchen, the bathroom, the living room and the library open.

## Kitchen

"Late-night kitchen" · 6 figures

![The kitchen, with the fridge and the worktop](images/en/room-kitchen.webp)

| Object | What it does |
|---|---|
| Fridge | Opens and closes. Figures fit inside |
| Toaster | Launches a slice of toast. **With a figure on top**, it launches the figure |
| Microwave | Runs and rings when done. **With a figure**, it spins it in miniature on its plate |
| Kettle | Boils, whistles and its steam pushes what is in front |
| Tap | Lets the water run |
| Table lamp | Turns on and off |
| Left shelf light | Turns on and off (from 8 figures) |
| Right shelf light | Turns on and off (from 11 figures) |

**Loose:** two oranges, an apple, a mug and whatever toast comes out.
**Ways through:** doors to the bedroom, the living room and the garage.
**Decoration:** the wall clock shows the real time, with a second hand.

## Bathroom

"Steamy bathroom" · 14 figures

![The bathroom, with the bathtub and the mirror](images/en/room-bathroom.webp)

| Object | What it does |
|---|---|
| Bathtub | Fills with water and foam, or empties. Whatever is inside floats |
| Shower | Pours water over the bathtub |
| Mirror | Mists up more with each tap running (bathtub, basin and shower). Tapping it brings you closer, and with two taps you can already write on the mist. At night, writing the same word three times has consequences |
| Toilet flush | Flushes and makes the lid shake. A figure fits on top |
| Basin tap | Lets the water run |
| Ceiling lamp | Turns on and off |
| Bath shelves light | Turns on and off (from 17 figures) |
| Small shelves light | Turns on and off (from 20 figures) |

**Loose:** a rubber duck and two rolls of paper.
**Ways through:** door to the bedroom.

## Garage

"Garage at night" · 24 figures

![The garage, with the car and the hatch to the laundry](images/en/room-garage.webp)

| Object | What it does |
|---|---|
| Car horn | Honks, flashes the headlights and makes whoever is on top jump |
| Hood | Springs open, launches the figures on it and shows the engine coughing |
| Headlights | Turn on and off |
| Shutter | Goes up or down. Open, it lets the moonlight in |
| Tools | They ring one after another, like a musical scale |
| Radio | Finds a station or turns off. It has three |
| Tyres | The loose one rolls away |
| Light bulb | Turns on or off and swings, with its shadows |
| Light over the tools | Turns on and off (from 27 figures) |
| Light of the shelves | Turns on and off (from 31 figures) |

**Loose:** a tyre.
**Ways through:** door to the kitchen and hatch to the laundry.

## Living room

"Living room by the fire" · 38 figures

![The living room, with the fireplace and the television](images/en/room-living-room.webp)

| Object | What it does |
|---|---|
| Record player | Plays or stops the music, and the figures hop to its rhythm. **With a figure on top**, it gives it a spin |
| Records | Three to choose from: the red one is bossa nova; the blue one, a waltz; and the yellow one, boogie |
| Fireplace | Stirs the fire and sparks fly. Three figures fit on the mantelpiece |
| Sofa | Throws whoever is sitting on it into the air |
| Pendulum clock | Strikes the hour. It shows the real time |
| Picture | Swings on its nail |
| Ceiling lamp | Turns on and off |
| Television | Turns on and off. It shows the time. **With a tape**, it swallows it, turns on by itself and plays its film on a loop. At 3:33 in the morning, for one minute, something else comes on; then the tape goes on |
| Red button of the television | Shoots the tape out |
| Light over the records | Turns on and off (from 41 figures) |
| Light of the shelf over the television | Turns on and off (from 45 figures) |

**Loose:** two cushions and four tapes.

![The television playing one of the films](images/en/television.webp)

| Tape | What is seen |
|---|---|
| The Duck from the Bathtub | A giant rubber duck against the army |
| The Duel | Two gunslingers at five o'clock sharp. A different one falls each time, at random |
| Home Workout | Four exercises, and a student who cannot do any of them |
| The Cricket Bridge | Two swordfighters and a single cut |

The films are in `rooms/livingRoom/films/`: they are drawn on the spot and their sound is composed when the tape goes in, with no videos or audio to download. To add one, another file like `duel.ts` and a line in `films/index.ts` are enough: its tape comes by itself.

**Ways through:** doors to the kitchen and the greenhouse.

## Laundry

"Basement laundry" · 55 figures

![The laundry, with the machines and the hanging clothes](images/en/room-laundry.webp)

| Object | What it does |
|---|---|
| Washing machine | Washes and, when spinning, shakes what is near. **With a figure**, it gives it a turn in the drum |
| Dryer | Spins and lets out steam. **With a figure**, it gives it a turn too |
| Hanging clothes | Move with a gust of air |
| Iron | Lets out a puff of steam |
| Laundry basket | The socks jump out. If they are all out already, they come back |
| Water heater | The pipes bang and the needle shoots up |
| Fluorescent tube | Turns on and off |
| Light over the machines | Turns on and off (from 58 figures) |
| Light of the shelves | Turns on and off (from 62 figures) |

**Loose:** three pairs of socks.
**Ways through:** doors to the garage and the arcade.

## Arcade

"Basement arcade" · 75 figures

![The arcade, with the machines, the jukebox and the table football](images/en/room-arcade.webp)

| Object | What it does |
|---|---|
| Arcade machine | Opens "Rooftops", a minigame about jumping over chimneys and ducking under the washing, with music and, on the screen of the machine itself, a table of records where yours appear |
| Broken machine | The picture jumps and crackles, but it cannot be played |
| Jukebox | Plays a song or stops it. Each time the next of three plays |
| Table football | The rods spin and hit the ball. A goal rings the bell |
| Neon sign | Turns on and off |
| Lamp over the table football | Turns on and off |
| Light over the bench | Turns on and off (from 78 figures) |
| Light of the shelves | Turns on and off (from 82 figures) |

![“Rooftops”, the minigame of the arcade machine](images/en/minigame.webp)

**Loose:** the ball of the table football.
**Ways through:** door to the laundry.

## Greenhouse

"Greenhouse in the rain" · 100 figures

![The greenhouse, with the fireflies out](images/en/room-greenhouse.webp)

| Object | What it does |
|---|---|
| Watering can | Waters the plants on the table one by one. On the third watering they bloom and on the fourth they start again |
| Jar of fireflies | Lets them out into the room or gathers them |
| Ceiling fan | Spins and moves the leaves |
| Hanging plants | They all swing |
| Light over the pots | Turns on and off (from 104 figures) |

**Loose:** two pots with cacti.
**Ways through:** door to the living room.

## Library

"Library by lamplight" · 130 figures

![The library, with its ladder and the globe](images/en/room-library.webp)

| Object | What it does |
|---|---|
| Small bookcase | Shakes a little |
| Red book | One more among those of the small bookcase, on the top row. With 165 figures it opens the way to the darkroom. Before that it sounds hollow and says how many are missing. Nothing tells you that it can be opened |
| Book ladder | Rolls to the other end of the bookcase |
| Globe | Spins until it gets tired |
| Desk lamp | Turns on and off |
| Ceiling lamp | Turns on and off |
| Light of the shelves | Turns on and off (from 134 figures) |

**Ways through:** doors to the bedroom and the attic, and passage to the darkroom.

## Darkroom

"Darkroom" · 165 figures · secret

![The darkroom, with the red light and the photos on the line](images/en/room-darkroom.webp)

| Object | What it does |
|---|---|
| Developing trays | They develop a photo of one of the figures in the room and hang it on the line. The white light turns off first |
| Photos on the line | The photos swing. There is room for four: the new one replaces the oldest |
| Enlarger | The head comes down, counts three seconds and goes up again |
| White light | Turns on and off. The red one is always on |
| Light over the trays | Turns on and off |
| Light of the shelves | Turns on and off |

**Ways through:** door to the library.

## Attic

"Attic of forgotten things" · 205 figures

![The attic, with the trunk and the train](images/en/room-attic.webp)

| Object | What it does |
|---|---|
| Trunk | Two things from other rooms jump out each time. There are six out at most; the oldest go back in |
| Music box | Opens and the ballerina spins, or closes |
| Toy train | Goes round the track twice and runs over whatever it finds on it |
| Cobweb | The spider comes down to look and goes up again |
| Ceiling lamp | Turns on and off |
| Light of the shelves | Turns on and off (from 209 figures) |
| Light over the boxes | Turns on and off (from 213 figures) |

**Loose:** whatever comes out of the trunk (ducks, cartridges, a cushion and a can).
**Ways through:** doors to the library and the roof.

## Roof

"Roof over the city" · all the figures

![The roof at night, with fireworks](images/en/room-roof.webp)

| Object | What it does |
|---|---|
| Fireworks | Launches rockets. They also go off by themselves when you come up with the whole collection |
| Aerial | Trembles and picks up a distant station |
| Chimney | Coughs smoke |
| Weathervane | Spins round |
| String lights | Turn on and off. At nightfall they turn on by themselves |

**Sky:** it follows the time and the weather, like the street.

**Ways through:** door to the attic.

## Where to change it

- **Figures, floors and doors:** `src/house/plan.ts`.
- **Objects of each room and when their lights start to work (`litAt`):** `src/house/rooms/<room>/index.ts`.
- **Names:** `house` in `src/i18n/locales/es.ts` and `en.ts`.
