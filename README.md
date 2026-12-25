# Amiibo Room

🌐 English | [Español](README.es.md)

A 3D house to fill with Amiibo figures. You cannot browse every figure at once: a van brings a parcel every two hours, with one you do not own yet. New rooms open as your collection grows.

![The bedroom of the house, with figures on its shelves](docs/images/en/home.webp)

## How it works

```mermaid
flowchart TD
    ready([Parcel at the door]) -->|Open it| load{Can a figure be delivered?}
    load -->|No: catalog unavailable| ready
    load -->|Yes| reveal[A new figure moves into the house]
    reveal --> wait[Two-hour wait starts]
    wait --> play[Place your figures and explore the rooms]
    play -->|Timer ends| ready
    load -->|Nothing left to collect| done([Collection complete])
```

See the [user guide](docs/user-guide.md) for every feature.

## A quick look

| | |
|---|---|
| ![The van arrives, drops the parcel and the new figure comes out](docs/images/en/delivery.webp)<br>**Deliveries:** a van brings every figure | ![The map, with every room of the house](docs/images/en/map.webp)<br>**Map:** thirteen places that open as you grow |
| ![The sheet of achievements, each one on its stamp](docs/images/en/achievements.webp)<br>**Achievements:** a hundred stamps to win | ![The front of the house dressed up for six festivities](docs/images/en/festivities.webp)<br>**Festivities:** the house dresses up on six dates |

There are more photos in the [gallery](docs/gallery.md).

## Quick start

You need [Node.js](https://nodejs.org/) 20.19 or later, or 22.12 or later.

```bash
git clone https://github.com/DavidForero22/Amiibo-Room.git
cd Amiibo-Room
npm install
npm run dev
```

Built with React, TypeScript, Three.js, Rapier and Vite. Figure data comes from the community [AmiiboAPI](https://amiiboapi.org/).

## License and disclaimer

Released under the [MIT License](LICENSE). This is a fan-made project, not affiliated with or endorsed by Nintendo.

There are no accounts, cookies or tracking. The [privacy](https://amiiboroom.vercel.app/#privacy) notice explains what is saved in the browser and which services the site connects to.

## Documentation

| Document | Contents |
|---|---|
| [User guide](docs/user-guide.md) | How to play, features and your data |
| [Gallery](docs/gallery.md) | Photos of the rooms and of each feature |
| [Accessibility](docs/accessibility.md) | What works, known limits and how to report a problem |
| [Architecture](docs/architecture.md) | Code structure, data flow, scripts and deployment |
| [The house](docs/house.md) | How the 3D house is built |
| [Rooms](docs/rooms.md) and [achievements](docs/achievements.md) | What there is in each room (with spoilers) |
| [Product](PRODUCT.md) | Who it is for and the principles it follows |
| [Audit plan](docs/quality-audit-plan.md) and [third parties](docs/auditoria/third-parties.md) | How quality is reviewed and who the site connects to |
| [License](LICENSE) | MIT License |
| [Third-party notices](public/THIRD_PARTY_NOTICES.txt) | Licenses and credits |
