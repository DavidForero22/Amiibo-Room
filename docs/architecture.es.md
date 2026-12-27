# Arquitectura

⬅️ [Volver al README](../README.es.md)

🌐 [English](architecture.md) | Español

Amiibo Room es una aplicación de una sola página sin backend. La lógica de negocio está separada de los componentes de interfaz y el estado global se comparte mediante React Context.

## Tecnologías

| Tecnología | Uso |
|---|---|
| React 19 | Interfaz de usuario |
| TypeScript | Tipado estático |
| Vite | Servidor de desarrollo y compilación |
| i18next y react-i18next | Traducciones |
| CSS sin frameworks | Estilos |
| React Icons | Iconos |
| Three.js | Escena 3D |
| Rapier | Física |

## Estructura del proyecto

| Ruta | Contenido |
|---|---|
| `src/pages` | La casa, que es la única página, y la que sale si la aplicación falla |
| `src/house` | La casa 3D: motor, habitaciones, datos guardados y controles. Ver [house.es.md](house.es.md) |
| `src/modules` | Piezas que comparte la interfaz, como la imagen de una figura |
| `src/context` | Proveedores de estado global |
| `src/logic` | Reglas del regalo y acceso a la API |
| `src/intro` | Pantallas que tapan la carga: la animación de entrada y el plano |
| `src/i18n` | Configuración de traducciones y textos en inglés y español |
| `src/seo` | Dirección del sitio y etiquetas de la cabecera HTML |
| `src/styles` | Archivos CSS. Los tamaños de letra y los radios comunes están en `main.css`, y los colores de la casa, en `house.css` |
| `scripts` | Lo que se hace al compilar, como el prerenderizado o los límites de peso, y la impresión de los sellos |
| `public` | Archivos estáticos que se sirven tal cual |

Así van los datos de una parte a otra:

```mermaid
flowchart LR
    api[(AmiiboAPI)] -->|catálogo, 24 h en caché| logic[src/logic]
    meteo[(Open-Meteo)] -.->|solo con permiso| state[src/house/state]
    logic --> context[src/context]
    context --> page[src/pages/House.tsx]
    state <--> page
    page --> ui[src/house/ui]
    page --> engine[src/house/engine]
    engine --> rooms[src/house/rooms]
    storage[(Navegador)] <--> logic
    storage <--> state
```

## Proveedores

No hay enrutador: `src/App.tsx` muestra la casa en `/` y la página no encontrada en cualquier otra dirección. Compone dos proveedores:

| Proveedor | Responsabilidad |
|---|---|
| `MotionProvider` | Preferencia de reducir movimiento |
| `AmiiboProvider` | Figuras obtenidas, persistencia, importación y exportación |

## Reglas del regalo

`src/logic/useGift.ts` gestiona la espera de dos horas, qué figura hay en el paquete y cuándo pasa a ser tuya. Cómo se muestra es cosa de la casa. La figura se elige al abrirlo y no cambia hasta conseguirla, así que recargar no repite el sorteo.

## Datos

### API

Los datos de las figuras proceden del fork de [AmiiboAPI](https://github.com/8bitDream/AmiiboAPI) que mantiene la comunidad. El servicio original, amiiboapi.com, cerró en enero de 2026.

Endpoint utilizado: `GET https://amiiboapi.org/api/amiibo/?type=figure`

El catálogo completo se guarda en el navegador durante 24 horas (`src/logic/utils.ts`). Así se reducen las peticiones al mínimo y se siguen recogiendo las figuras nuevas. Cada figura se identifica con `head` más `tail`, porque las variantes comparten el mismo `head`.

### Almacenamiento del navegador

Todas las claves se declaran en `src/storageKeys.ts` con el prefijo `amiibo-room:7b8ce5f9:`. Guardan la colección, el catálogo en caché, la espera del regalo, la preferencia de movimiento, el idioma y todo lo de la casa. `index.html` repite las claves del movimiento y de la entrada ya vista para usarlas antes de que cargue la aplicación, así que hay que cambiarlas a la vez. La de la entrada está en `sessionStorage`.

Si el navegador no deja guardar, `src/storage.ts` lo guarda en memoria mientras la página esté abierta y la casa lo avisa. «Borrar todo» se hace al volver a cargar la página, antes de leer nada, porque la casa se guarda al salir. Una clave nueva se borra sola, pero hay que contarla en `ui/PrivacyNotice.tsx`, igual que un servidor nuevo.

Si la colección guardada no se puede leer, `src/logic/collection.ts` aparta una copia intacta, la casa se abre con lo que se salve y en Opciones se puede descargar lo dañado.

### Formato de exportación

Una exportación es `{ app, version, figures, house }` (`src/logic/backup.ts`). `house` lleva dónde está cada figura, los logros, los descubrimientos, los cuartos visitados y los récords. También se acepta el formato antiguo, un array de figuras.

- Cada figura debe tener `head`, `tail`, `name`, `image` y `gameSeries`. Las repetidas se quitan.
- Si una imagen no es del proyecto AmiiboAPI, se cambia por la suya, para que un archivo no elija a qué servidores llama la web.
- Lo de la casa se guarda al volver a cargar la página, como «Borrar todo», y lo validan sus lectores, en `src/house/state`.

## Seguridad y comprobaciones

- `vercel.json` pone las cabeceras de seguridad. Un servidor nuevo hay que añadirlo a `connect-src` o `img-src`, o el navegador lo bloqueará en la web publicada. En desarrollo no se aplican.
- Los scripts en línea van con su huella. Si uno cambia, `scripts/securityPolicy.ts` detiene la compilación y dice cuál poner.
- `.github/workflows/check.yml` pasa el lint y la compilación en cada pull request. `.github/dependabot.yml` propone actualizaciones una vez al mes.
- Si la aplicación falla al dibujarse, sale `src/pages/Crashed.tsx`, que permite exportar la colección o borrar todo.

## Pantallas de carga

La primera vez en cada sesión, un camión circula mientras se descarga la aplicación. Cuando la página está lista, pilla un bache, suelta un paquete y la carretera se abre para mostrarla.

Al recargar sale el plano de la casa. El nombre se rellena de amarillo según avanza la carga y, al terminar, el dormitorio crece desde su sitio en el plano hasta ocupar la pantalla.

![El camión de la primera visita y el plano que sale al recargar](images/es/loading.webp)

- `index.html` decide cuál toca (`data-intro`: `van` o `plan`) y pinta el fondo. Con las animaciones reducidas sale siempre el plano, que se va con un fundido.
- `src/main.tsx` solo contiene estas pantallas y pide el resto (`src/mount.tsx`), que `scripts/preloadApp.ts` precarga.
- El plano avanza con `advance()`: hasta el 85 % sigue los bytes que llegan de la aplicación (`src/download.ts`) y el resto es el primer cuarto. No retrocede ni tiene una duración mínima.
- `src/download.ts` baja los archivos y el `import()` los toma de la caché. Por eso `vercel.json` guarda `/assets/` para siempre: sus nombres cambian con el contenido.
- La página avisa con `uncover()` de que ya se puede ver: la casa, al terminar de prepararse.
- Lo que deba esperar a que se vea la página usa `useIntroPlaying`.
- El camión: el dibujo está en `src/intro/art.ts`, el movimiento en `drive.ts` y los tiempos y el final en `scene.ts`.
- El plano: el dibujo está en `src/intro/blueprint.ts`, que sale de `src/house/plan.ts`, y el avance y el final en `reload.ts`.

## Comandos

| Comando | Para qué sirve |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run build` | Comprueba los tipos y genera la versión de producción |
| `npm run preview` | Sirve en local la versión de producción |
| `npm run lint` | Ejecuta ESLint |
| `npm run stamps` | Vuelve a imprimir los sellos de los [logros](achievements.es.md#los-sellos) |

## Compilación y despliegue

`scripts/prerender.ts` genera durante la compilación el HTML estático de la casa, para que los buscadores y las vistas previas de enlaces reciban contenido real:

- `/` está en inglés y, al abrirse, cambia al idioma de quien entra. `/es/` está siempre en español. Es la misma casa, con los mismos datos guardados, y al elegir idioma en Opciones cambia la dirección.
- Un idioma nuevo se añade en `src/i18n/languages.ts` y `src/seo/pages.ts`, y su dirección en `public/sitemap.xml`.
- `404.html` sale de `scripts/notFoundPage.ts`. No carga la aplicación.
- El robot de Google no tiene WebGL: lo que lee es la pantalla que sale cuando no hay 3D, en `src/pages/House.tsx`. Por eso explica qué es la web.

Para que la primera visita pese poco:

- Las librerías van en archivos aparte (`vite.config.ts`), y `scripts/rapierWasm.ts` saca el motor físico a un `.wasm`. Al publicar un cambio, quien vuelve no descarga otra vez las librerías.
- Las sombras de contacto (`engine/occlusion.ts`) solo se piden con la calidad alta.
- `scripts/weightLimits.ts` detiene la compilación si algo pasa de su límite de peso. Si salta, busca primero qué ha engordado; sube el límite solo a propósito.

El sitio está desplegado en Vercel, y `vercel.json` redirige a `/` las direcciones antiguas `/house` y `/unlock`. Si cambia el dominio, hay que actualizar `src/seo/pages.ts`, `public/robots.txt` y `public/sitemap.xml`. Las colecciones guardadas en el navegador no pasan a un dominio nuevo.
