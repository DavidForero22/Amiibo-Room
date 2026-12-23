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
| `src/pages` | La casa y la página no encontrada |
| `src/house` | La casa 3D: motor, habitaciones, datos guardados y controles. Ver [casa.md](casa.md) |
| `src/modules` | Piezas que comparte la interfaz, como la imagen de una figura |
| `src/context` | Proveedores de estado global |
| `src/logic` | Reglas del regalo y acceso a la API |
| `src/intro` | Animación de entrada que tapa la primera carga |
| `src/i18n` | Configuración de traducciones y textos en inglés y español |
| `src/seo` | Dirección del sitio y etiquetas de la cabecera HTML |
| `src/styles` | Archivos CSS |
| `scripts` | Prerenderizado durante la compilación |
| `public` | Archivos estáticos que se sirven tal cual |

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

### Formato de exportación

Una exportación es un array JSON de figuras. Al importar, cada elemento debe tener `head`, `tail`, `name`, `image` y `gameSeries`.

## Animación de entrada

La primera vez en cada sesión, un camión circula mientras se descarga la aplicación. Cuando la página está lista, pilla un bache, suelta un paquete y la carretera se abre para mostrarla.

- `index.html` decide si se reproduce y pinta el fondo. No sale si las animaciones están reducidas.
- `src/main.tsx` solo contiene la animación y pide el resto (`src/mount.tsx`), que `scripts/preloadApp.ts` precarga.
- La página avisa con `uncover()` de que ya se puede ver: la casa, al terminar de prepararse.
- Lo que deba esperar a que se vea la página usa `useIntroPlaying`.
- El dibujo está en `src/intro/art.ts`, el movimiento en `drive.ts` y los tiempos y el final en `scene.ts`.

## Comandos

| Comando | Para qué sirve |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run build` | Comprueba los tipos y genera la versión de producción |
| `npm run preview` | Sirve en local la versión de producción |
| `npm run lint` | Ejecuta ESLint |

## Compilación y despliegue

`scripts/prerender.ts` genera durante la compilación el HTML estático de la casa y de la página 404, para que los buscadores y las vistas previas de enlaces reciban contenido real.

El sitio está desplegado en Vercel, y `vercel.json` redirige a `/` las direcciones antiguas `/house` y `/unlock`. Si cambia el dominio, hay que actualizar `src/seo/pages.ts`, `public/robots.txt` y `public/sitemap.xml`. Las colecciones guardadas en el navegador no pasan a un dominio nuevo.
