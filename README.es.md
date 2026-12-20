# Amiibo Room

🌐 [English](README.md) | Español

Desbloquea, colecciona y gestiona tus figuras Amiibo favoritas en un juego de descubrimiento al estilo gacha. No se pueden ver todas las figuras de golpe: se desbloquean de una en una, y tus favoritas se exhiben en tu habitación.

## Cómo funciona

```mermaid
flowchart TD
    ready([Regalo listo]) -->|Abrir la caja| load{¿Se puede entregar una figura?}
    load -->|No: catálogo no disponible| ready
    load -->|Sí| reveal[Se revela una figura nueva]
    reveal --> wait[Empieza la espera de dos horas]
    wait --> browse[Recorrer la colección y marcar favoritas]
    browse -->|Termina la cuenta atrás| ready
    load -->|No queda nada por desbloquear| done([Colección completa])
```

En la [guía de usuario](docs/user-guide.es.md) se explican todas las funciones.

## Inicio rápido

Se necesita [Node.js](https://nodejs.org/) 20.19 o posterior, o 22.12 o posterior.

```bash
git clone https://github.com/DavidForero22/Amiibo-Finder.git
cd Amiibo-Finder
npm install
npm run dev
```

Hecho con React, TypeScript y Vite. Los datos de las figuras proceden del proyecto comunitario [AmiiboAPI](https://amiiboapi.org/).

## Licencia y aviso legal

Publicado bajo la [licencia MIT](LICENSE). Es un proyecto hecho por fans, sin afiliación ni respaldo de Nintendo.

## Documentación

| Documento | Contenido |
|---|---|
| [Guía de usuario](docs/user-guide.es.md) | Cómo jugar, funciones y tus datos |
| [Arquitectura](docs/architecture.es.md) | Estructura del código, flujo de datos, comandos y despliegue |
| [Licencia](LICENSE) | Licencia MIT |
| [Avisos de terceros](public/THIRD_PARTY_NOTICES.txt) | Licencias y créditos |
