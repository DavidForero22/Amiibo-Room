# Amiibo Room

🌐 English | [Español](README.es.md)

Unlock, collect and manage your favorite Amiibo figures in a gacha-style discovery game. You cannot browse every figure at once: you unlock them one at a time, and your favorites go on display in your room.

## How it works

```mermaid
flowchart TD
    ready([Gift ready]) -->|Open the box| load{Can a figure be delivered?}
    load -->|No: catalog unavailable| ready
    load -->|Yes| reveal[A new figure is revealed]
    reveal --> wait[Two-hour wait starts]
    wait --> browse[Browse your collection and mark favorites]
    browse -->|Timer ends| ready
    load -->|Nothing left to unlock| done([Collection complete])
```

See the [user guide](docs/user-guide.md) for every feature.

## Quick start

You need [Node.js](https://nodejs.org/) 20.19 or later, or 22.12 or later.

```bash
git clone https://github.com/DavidForero22/Amiibo-Finder.git
cd Amiibo-Finder
npm install
npm run dev
```

Built with React, TypeScript and Vite. Figure data comes from the community [AmiiboAPI](https://amiiboapi.org/).

## License and disclaimer

Released under the [MIT License](LICENSE). This is a fan-made project, not affiliated with or endorsed by Nintendo.

## Documentation

| Document | Contents |
|---|---|
| [User guide](docs/user-guide.md) | How to play, features and your data |
| [Architecture](docs/architecture.md) | Code structure, data flow, scripts and deployment |
| [License](LICENSE) | MIT License |
| [Third-party notices](public/THIRD_PARTY_NOTICES.txt) | Licenses and credits |
