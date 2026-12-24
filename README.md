# Amiibo Room

🌐 English | [Español](README.es.md)

A 3D house to fill with Amiibo figures. You cannot browse every figure at once: a van brings a parcel every two hours, with one you do not own yet. New rooms open as your collection grows.

![The bedroom of the house, with figures on its shelves](public/home_social_thumb.webp)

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
| [Accessibility](docs/accessibility.md) | What works, known limits and how to report a problem |
| [Architecture](docs/architecture.md) | Code structure, data flow, scripts and deployment |
| [The house](docs/casa.md) | How the 3D house is built (in Spanish) |
| [Rooms](docs/habitaciones.md) and [achievements](docs/logros.md) | What there is in each room (in Spanish, with spoilers) |
| [License](LICENSE) | MIT License |
| [Third-party notices](public/THIRD_PARTY_NOTICES.txt) | Licenses and credits |
