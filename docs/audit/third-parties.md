# Third parties and data

⬅️ [Back to README](../../README.md)

🌐 English | [Español](third-parties.es.md)

## Who the site connects to

They all receive the IP address and the usual technical data of any request.

| Third party | What for | When | What else it receives | Essential? |
|---|---|---|---|---|
| Vercel | Serving the site | On arrival | — | Yes |
| AmiiboAPI (`amiiboapi.org`) | List of figures | On arrival, if the local copy is more than 24 h old | — | Yes: it decides the figures and which rooms open |
| GitHub (`raw.githubusercontent.com`) | Images of the figures | The first time each figure is seen; then they are saved | Which figure is asked for | Yes, or a placeholder drawing is shown |
| Open-Meteo (`api.open-meteo.com`) | The local weather | Only if accepted; after that, every 20 minutes and on later visits while it stays on | Location rounded to 0.1° (about 10 km) | No, it is optional |

## What is saved in the browser

| Where | What |
|---|---|
| `localStorage` | Collection, copy of the list of figures, wait and pending parcel, notification sent, position of the figures, rooms visited, records, achievements, discoveries, last weather received and preferences (language, animations, keys, written notices, quality, festive decorations) |
| `sessionStorage` | Intro seen, graphics notice seen, time of the visit and, during a reload, what has been asked for: import, restore or erase |
| IndexedDB | Photos of the figures and their cut-outs |

There are no cookies.

## Internal note

- The author does not receive or keep any visitor data: there is no server of their own and no database.
- If a dependency is compromised: go back on Vercel to the last good deployment, pin or remove the dependency, publish again and consider whether users have to be told.
