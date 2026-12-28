# Achievements of the house

⬅️ [Back to README](../README.md)

🌐 English | [Español](achievements.es.md)

Secret achievements of the rooms: until they are won, the player only sees their difficulty and the place where they are unlocked. What each object does is in [rooms.md](rooms.md).

**100 achievements** already in the game and 12 ideas for the future with specific figures, not programmed. Each one is a collectable stamp, and the menu is the sheet that gathers them. When one is won, it comes out on a strip of stamps in the bottom right corner.

**First idea for the icons:** [matchbox](mockups/matchbox-achievements.es.html) labels (in Spanish). In the end they were made as stamps.

## How it works

![The sheet of achievements, with those won printed and the rest blank](images/en/achievements.webp)

- **Menu:** the "Achievements" button opens a sheet with 100 stamps. Pointing at one shows its name and how it is won; pressing it tears it off the sheet to see it up close. Of the locked ones only the difficulty and the place are told.
- **Order:** by name, date, difficulty or place, both ways. By name and by date, the locked ones go at the end. The most recent come first to begin with.
- **Filters:** by difficulty and by place. Platinum has no filter, because there is only one.
- **Saving:** in the browser, with the date and the progress of those that count times. They are in the copy that is exported. Deleting the collection does not delete them; "Erase everything" does.
- **Testing:** the "Pruebas" panel (Ctrl + Alt + P) can win one, win them all or remove them all. After using it, also with its figures, achievements are seen but not saved: on reloading, yours are back.

### Where everything is

| What | File |
|---|---|
| List, rarity and how many times it takes | `src/house/achievements/catalogue.ts` |
| Names and descriptions | `src/i18n/locales/achievements.es.ts` and `achievements.en.ts` |
| Those that can be won in any room | `src/house/achievements/everywhere.ts` |
| Those of a room | The object itself or `achievements.ts` in the folder of the room |
| Those of the house (days, moves, doors) | `src/house/ui/useHouseAchievements.ts` |
| Stamps | The drawings, by rooms, in `src/house/achievements/stamps/`; the stamp, in `stamp.ts` and the shared pieces in `ink.ts` |
| Menu | `src/house/ui/Achievements.tsx` and its pieces in `src/house/ui/stampSheet/`, with `src/styles/house-stamp-sheet.css` |
| Notice | `src/house/ui/AchievementNotice.tsx` and its pieces in `src/house/ui/achievementStrip/`, with `src/styles/house-achievements.css` |

To add one: put it in the catalogue, write its texts in both languages, draw its stamp, call `room.achieve("id")` where it happens and run `npm run stamps`.

### The stamps

![A stamp up close, with its difficulty, its place and its date](images/en/stamp.webp)

- **Won:** the stamp shows its drawing. The colour of the frame and the stars tell the rarity: one star for bronze, two for silver, three for gold and four for platinum.
- **Locked:** the stamp is not printed. Only its number and its stars are seen.
- **Drawings:** flat shapes on a paper of 100 × 112, with only four inks per room (dark, paper and two of its own), defined in `stamps/index.ts`. The figures that appear are no specific character.
- **Finish:** they look printed on an old press. Each ink goes separately and a little out of place, and on top go the specks (`specks.webp`) and the worn paper (`age.webp`), turned from one stamp to the next so that they do not repeat. `stamp.ts` puts it on, so a new drawing already comes out worn.
- **Number:** it comes from the order of the catalogue, so a new one in the middle changes those that follow. "Toy platinum" is always number 100. There are no free numbers left: to add another achievement, raise `TOTAL` in the catalogue or remove one.
- **Already printed:** the menu does not draw the stamps on the spot, because with many it gets stuck: it uses the images in `stamps/printed/`, one per achievement, and so only those won are downloaded. **They have to be made again with `npm run stamps` when achievements are added, changed or reordered;** it uses Edge or Chrome. The notice uses the same ones; the stamp up close is drawn on the spot.

### The notice

![The strip that comes out when an achievement is won](images/en/notice.webp)

- **Strip:** it comes in from the right and stays still for a few seconds, longer the harder the achievement is. With the cursor over it, it does not leave. When pressed, it leaves sooner: its stamps fly all the same.
- **Several at once:** they come in together, up to three.
- **Little by little:** if another arrives with the strip on screen, it goes back and comes out again with the new one attached. With the fourth, the oldest makes room.
- **On leaving:** each stamp is torn off and flies to the "Achievements" button, which bounces. If the button is not in sight (with the map open or at the telescope), the strip leaves with its stamps.
- **Without losing any:** if something removes it before there is time to read it, such as a game, that achievement comes out again later.
- **Sound:** like a cartoon, along with each movement. On coming out, a cork and a xylophone with one more note per star; on flying, a whistle; and on arriving, a spring with two bounces. If they come one after another, each one sounds a tone higher than the last, up to the fifth; the streak ends after 10 seconds without any. They are in `engine/sound.ts` (`achievement`, `stampFlight` and `stampLanding`) and are turned off with the "Sound" button.
- **With reduced animations:** it appears and disappears without flights, and only a soft touch sounds on leaving.

### How they have been interpreted

- **Discarded** for being almost impossible: "Efecto dominó" (Domino effect), "Terremoto" (Earthquake) and "Centrifugado sísmico" (Seismic spin), because the base of the figures is so heavy that several hardly ever fall at once, and "Encestada" (Slam dunk), because the can never stays upright when thrown. "Aterrizaje perfecto" (Perfect landing) and "Castillo de naipes" (House of cards), for the opposite reason: they were won almost by themselves.
- **No accidents:** "Tidy up" and the figures that arrive take the free places by themselves, such as the cistern, the sofa or the hood. The achievements about placing figures only count those that someone has left there by hand (`placedByHand`); after tidying up or coming back into the room they have to be placed again.
- **Unknown signal** asks for ten seconds of the broadcast, which lasts the minute of 3:33 by the clock of the computer, every night. It is a nod to the television in Animal Crossing.
- **Two hours later…** only counts with the tab in sight. A pause of up to five minutes or a reload do not break the count; with a longer one, or on closing the tab, it starts from zero (`state/sitting.ts`).
- **Goliath** asks for more than 2000 points, which is about three minutes without a mistake. The figure is in `rooms/arcade/rooftopScores.ts`.
- **Rooftop party** does not count with the rockets that welcome you up there: you have to launch them.
- **Steam hurricane** counts if the figure falls over or if it goes off the worktop.
- **Let there be light** is won room by room: you have to have seen all the lamps of each one on, not all at once.
- **You are growing up** counts the rooms indoors, so it comes with the living room.
- **Nomad** also counts the room the figure leaves the first time.
- **Movie night** counts each film once it has been seen whole with the television on, even if in several stretches of the same visit to the living room. Those already seen are saved.
- **Moving day** counts through a door, with the map or with the drawer.

## The whole house

| Achievement | How to win it | Rarity |
|---|---|---|
| First contact | Tap a figure and find out its name. | Bronze |
| Pyramid | Stack four figures, one on top of the other. | Gold |
| Nothing to see here | Shake the room and tidy it up within three seconds. | Bronze |
| Moving day | Send a figure to live in another room. | Bronze |
| Nomad | Move the same figure, dropping it on the doors, until it has lived in five different rooms. | Silver |
| Full house | Gather 30 figures in the same room. | Silver |
| One big family | Fill a room with ten figures or more, all of the same series. | Silver |
| Mirror, mirror | Put two versions of the same character side by side. | Silver |
| Electrician | Turn a light on or off 50 times. | Silver |
| Let there be light | Turn on all the lights in the house. | Gold |
| Knock, knock | Tap a door that is still closed. | Bronze |
| You are growing up | Open your fifth room. | Bronze |
| The house is yours | Go into every room. | Gold |
| Favourite corner | Come back to the house on seven different days. | Silver |
| Night owl | Play between 3 and 4 in the morning. | Silver |
| Two hours later… | Spend two hours in a row in the house. | Silver |
| Toy platinum | Win all the other achievements. | Platinum |

## Outside

| Achievement | How to win it | Rarity |
|---|---|---|
| Urgent mail | Open your first parcel. | Bronze |
| I saw the van | Be in the street when the delivery arrives. | Silver |
| Regular customer | Open 50 parcels. | Silver |
| Flag up | Raise and lower the mailbox flag five times in a row. | Bronze |
| First shot | Throw the ball at a lit window. | Silver |
| Everyone is home | See the front of the house with all its windows lit. | Silver |
| Not out there | Try to leave a figure living in the street. | Bronze |

## Bedroom

| Achievement | How to win it | Rarity |
|---|---|---|
| Cushion fort | Stack the three cushions on top of each other. | Silver |
| Pyjama party | Lay three figures down on the cushions. | Silver |
| Astronomer | Discover three of the moon and the planets through the telescope. | Silver |
| Half the sky | Discover half of what there is to see through the telescope. | Silver |
| The whole sky | Discover everything there is to see through the telescope. | Gold |

## Kitchen

| Achievement | How to win it | Rarity |
|---|---|---|
| Surprise breakfast | Put a figure in the toaster. | Bronze |
| Full breakfast | Serve three slices of toast on the table, next to an orange and the mug. | Silver |
| Raining bread | Make 20 slices of toast. | Silver |
| Astronaut | Have three different figures fly out of the toaster and land on their feet. | Gold |
| Cool head | Close the fridge with a figure inside. | Bronze |
| Ice age | Shut five figures in the fridge. | Silver |
| Spinning plate | Put a figure in the microwave. | Bronze |
| Ding | Let the microwave ring 10 times. | Bronze |
| Steam hurricane | Put a figure in front of the kettle and knock it down with the steam. | Silver |
| Water leak | Leave both the kitchen and the bathroom with the tap running. | Bronze |
| Head chef | Have the toaster, the microwave and the kettle working at once. | Silver |

## Bathroom

| Achievement | How to win it | Rarity |
|---|---|---|
| Duck afloat | Put the rubber duck in the bathtub yourself and fill it. | Bronze |
| Hot tub | Put four figures at once in the full bathtub. | Silver |
| Drifting boat | Stand a figure on a floating roll of paper. | Gold |
| Brave one | Sit a figure on the cistern yourself and flush. | Bronze |
| Paper at hand | Leave a roll of paper on the toilet lid and flush. | Gold |
| Sauna | With the bath and the tap running, draw on the misted mirror. | Silver |
| On your right | At night, write the same word three times on the misted bathroom mirror. | Gold |

## Laundry

| Achievement | How to win it | Rarity |
|---|---|---|
| Delicate cycle | Give a figure a spin in the washing machine. | Bronze |
| Laundry duet | Have the washer and the dryer going at once, each with a figure. | Silver |
| Three-pointer | Throw the three pairs of socks into the basket. | Silver |
| Hideout | Put a figure in the laundry basket. | Bronze |
| Perfect pressing | Place a figure in front of the steam of the iron yourself. | Bronze |

## Living room

| Achievement | How to win it | Rarity |
|---|---|---|
| Waltz | Play the blue record. | Bronze |
| Music lover | Listen to the three records. | Silver |
| Human record | Put a figure on the turntable. | Bronze |
| Dance floor | Bring five figures onto the living room floor and play music. | Silver |
| Springs | Sit three figures on the sofa yourself and launch them all at once. | Silver |
| Warmth of home | Place three figures on the mantelpiece yourself and stir the fire. | Bronze |
| Too close | Throw a cushion at the fireplace while the fire is high. | Silver |
| Movie night | Watch all four films on the living room television, from start to finish. | Silver |
| Unknown signal | Catch the 3:33 broadcast on the living room television. | Gold |

## Arcade

| Achievement | How to win it | Rarity |
|---|---|---|
| First token | Play “Rooftops”. | Bronze |
| Hopper | Score 100 points in “Rooftops”. | Bronze |
| King of the rooftops | Score 500 points in “Rooftops”. | Gold |
| Goliath | Beat David's record in “Rooftops”. | Gold |
| Out of service | Tap the broken machine ten times, just in case. | Bronze |
| Goal | Score five goals at table football. | Bronze |
| Human goalkeeper | Place a figure on the table football pitch. | Bronze |
| Full jukebox | Listen to the three songs of the jukebox. | Bronze |
| Soundtrack | Play “Rooftops” with the jukebox on. | Silver |

## Garage

| Achievement | How to win it | Rarity |
|---|---|---|
| Ejector seat | Put two figures on the hood yourself and open it. | Silver |
| Moonlight | Raise the shutter and turn off all the other lights. | Silver |
| Fine tuning | Listen to the three stations of the radio. | Silver |
| Back on the pile | Return the loose tyre to the top of the pile. | Silver |
| Pendulum | Turn the bulb on and off five times in a row, until it dances. | Gold |

## Greenhouse

| Achievement | How to win it | Rarity |
|---|---|---|
| Spring | Water the plants until they bloom. | Bronze |
| Constant gardener | Make the plants bloom five times. | Silver |
| Living lights | Let the fireflies out with all the lamps off. | Bronze |
| Flying pot | Throw a cactus far and have it land upright. | Gold |
| Lively forest | Place five figures among the pots, under their light. | Silver |

## Library

| Achievement | How to win it | Rarity |
|---|---|---|
| Around the world | Spin the globe at full speed. | Bronze |
| Bookworm | Send the ladder from one end to the other ten times. | Bronze |
| Reading room | Seat five figures in the library with only the desk lamp on. | Silver |
| Knowledge takes up space | Place a figure at the very top of the bookcase. | Silver |

## Darkroom

The room is secret: the hint must be "???" until it is entered for the first time.

| Achievement | How to win it | Rarity |
|---|---|---|
| Secret passage | Pull the red book and find out what it hides. | Silver |
| First photo | Develop a photograph. | Bronze |
| Family album | Have four photos of different figures hanging. | Silver |
| Portrait of the favourite | Develop the photo of a figure marked as a favourite. | Silver |
| Backlight | Use the enlarger with the white light on. | Bronze |

## Attic

| Achievement | How to win it | Rarity |
|---|---|---|
| What could be inside? | Open the trunk. | Bronze |
| Hoarder | Take 30 pieces of junk out of the trunk. | Silver |
| Ballerina | Open the music box. | Bronze |
| Station master | Leave three figures inside the oval and have the train go round them. | Gold |
| Level crossing | Leave a figure standing on the track and let the train run it over. | Silver |
| Upstairs neighbour | Make the spider come down three times. | Bronze |

## Roof

| Achievement | How to win it | Rarity |
|---|---|---|
| At the summit | Reach the roof. | Gold |
| Grand finale | Set off fireworks ten times. | Silver |
| Distant signal | Pick up the station of the antenna with the garland on. | Bronze |
| Rooftop party | Gather ten figures on the roof, turn on the garland and set off fireworks. | Gold |
| Wingless bird | Throw a figure off the roof. | Bronze |

## Special figures (for the future)

For now they are only ideas for later: how to fit them in better is still to be thought out. They do not count in the total or for "Toy platinum".

| Achievement | How to win it | Figure | Rarity |
|---|---|---|---|
| A real plumber | Put a Mario in the bathtub or up on the cistern. | Any Mario | Silver |
| Dinner time! | Leave a Kirby inside the fridge. | Any Kirby | Silver |
| It's dangerous to go alone | Put a Link and a Zelda together by the fireplace. | Link and Zelda | Silver |
| Family business | Bring Tom Nook together with Timmy and Tommy in the same room. | Tom Nook and Timmy & Tommy | Gold |
| Ink change | Put an Inkling or an Octoling in the washing machine. | Inkling or Octoling | Silver |
| Thunderbolt | With Pikachu in a dark room, turn on a light. | Pikachu | Silver |
| Lullaby | With Jigglypuff in the living room, play the waltz. | Jigglypuff | Silver |
| Space armour | Launch a Samus from the toaster. | Any Samus | Silver |
| King of the castle | Put a Bowser up on the mantelpiece. | Any Bowser | Silver |
| K.K. nap time | K.K. Slider next to the jukebox while it plays. | K.K. Slider | Gold |
| Full band | Gather five Animal Crossing figures in the greenhouse. | Animal Crossing series | Gold |
| Grand prix | Mario in the car, with Luigi on the hood. | Mario and Luigi | Gold |
