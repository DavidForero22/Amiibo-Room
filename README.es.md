# Amiibo Room

🌐 [English](README.md) | Español

Una casa en 3D para llenar de figuras Amiibo. No se pueden ver todas las figuras de golpe: cada dos horas un camión trae un paquete con una que todavía no tienes. Según crece tu colección, se abren habitaciones nuevas.

![El dormitorio de la casa, con figuras en sus estanterías](docs/images/es/home.webp)

## Cómo funciona

```mermaid
flowchart TD
    ready([Paquete en la puerta]) -->|Abrirlo| load{¿Se puede entregar una figura?}
    load -->|No: catálogo no disponible| ready
    load -->|Sí| reveal[Una figura nueva se muda a la casa]
    reveal --> wait[Empieza la espera de dos horas]
    wait --> play[Colocar las figuras y explorar los cuartos]
    play -->|Termina la cuenta atrás| ready
    load -->|No queda nada por conseguir| done([Colección completa])
```

En la [guía de usuario](docs/user-guide.es.md) se explican todas las funciones.

## Un vistazo

| | |
|---|---|
| ![El camión llega, suelta el paquete y sale la figura nueva](docs/images/es/delivery.webp)<br>**Entregas:** un camión trae cada figura | ![El mapa, con todos los cuartos de la casa](docs/images/es/map.webp)<br>**Mapa:** trece lugares que se abren según creces |
| ![El pliego de logros, con cada uno en su sello](docs/images/es/achievements.webp)<br>**Logros:** cien sellos por conseguir | ![La fachada con los adornos de seis fiestas](docs/images/es/festivities.webp)<br>**Fiestas:** la casa se adorna en seis fechas |

Hay más fotos en la [galería](docs/gallery.es.md).

## Inicio rápido

Se necesita [Node.js](https://nodejs.org/) 20.19 o posterior, o 22.12 o posterior.

```bash
git clone https://github.com/DavidForero22/Amiibo-Room.git
cd Amiibo-Room
npm install
npm run dev
```

Hecho con React, TypeScript, Three.js, Rapier y Vite. Los datos de las figuras proceden del proyecto comunitario [AmiiboAPI](https://amiiboapi.org/).

## Licencia y aviso legal

Publicado bajo la [licencia MIT](LICENSE). Es un proyecto hecho por fans, sin afiliación ni respaldo de Nintendo.

No hay cuentas, cookies ni seguimiento. El texto de [privacidad](https://amiiboroom.vercel.app/#privacy) explica qué se guarda en el navegador y con qué servicios se conecta la web.

## Documentación

| Documento | Contenido |
|---|---|
| [Guía de usuario](docs/user-guide.es.md) | Cómo jugar, funciones y tus datos |
| [Galería](docs/gallery.es.md) | Fotos de los cuartos y de cada función |
| [Accesibilidad](docs/accessibility.es.md) | Qué se puede hacer, qué falla y cómo avisar |
| [Arquitectura](docs/architecture.es.md) | Estructura del código, flujo de datos, comandos y despliegue |
| [La casa](docs/house.es.md) | Cómo está hecha la casa 3D |
| [Habitaciones](docs/rooms.es.md) y [logros](docs/achievements.es.md) | Qué hay en cada cuarto (destripan los secretos) |
| [Producto](PRODUCT.es.md) | Para quién es y qué principios sigue |
| [Plan de auditoría](docs/quality-audit-plan.es.md) y [terceros](docs/audit/third-parties.es.md) | Cómo se revisa la calidad y a quién se conecta la web |
| [Licencia](LICENSE) | Licencia MIT |
| [Avisos de terceros](public/THIRD_PARTY_NOTICES.txt) | Licencias y créditos |
