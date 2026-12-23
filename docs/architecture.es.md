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
| React Router | Enrutado |
| i18next y react-i18next | Traducciones |
| CSS sin frameworks | Estilos |
| React Icons | Iconos |
| React Confetti | Confeti al desbloquear |

## Estructura del proyecto

| Ruta | Contenido |
|---|---|
| `src/pages` | Un componente por ruta: Colección, Desbloquear y Página no encontrada |
| `src/modules` | Componentes de interfaz, como la habitación, las cartas, los diálogos y la cabecera |
| `src/layouts` | Disposición común de las páginas |
| `src/context` | Proveedores de estado global |
| `src/logic` | Hooks de negocio y acceso a la API |
| `src/intro` | Animación de entrada que tapa la primera carga |
| `src/i18n` | Configuración de traducciones y textos en inglés y español |
| `src/seo` | Direcciones de las páginas y etiquetas de la cabecera HTML |
| `src/styles` | Archivos CSS |
| `scripts` | Prerenderizado durante la compilación |
| `public` | Archivos estáticos que se sirven tal cual |

## Proveedores

`src/App.tsx` compone los proveedores, del más externo al más interno:

| Proveedor | Responsabilidad |
|---|---|
| `ThemeProvider` | Modo claro y oscuro |
| `MotionProvider` | Preferencia de reducir movimiento |
| `AmiiboProvider` | Figuras obtenidas, persistencia, importación y exportación |
| `FilterProvider` | Búsqueda, orden y filtros activos |
| `ToastProvider` | Mensajes que se muestran dentro de la página |

## Hooks propios

- `useUnlockLogic`: gestiona la cuenta atrás de dos horas, elige al azar una figura que todavía no tienes y precarga su imagen antes de revelarla.
- `useFilteredCollection`: filtra y ordena la colección, memorizada con `useMemo`.

## Datos

### API

Los datos de las figuras proceden del fork de [AmiiboAPI](https://github.com/8bitDream/AmiiboAPI) que mantiene la comunidad. El servicio original, amiiboapi.com, cerró en enero de 2026.

Endpoint utilizado: `GET https://amiiboapi.org/api/amiibo/?type=figure`

El catálogo completo se guarda en el navegador durante 24 horas (`src/logic/utils.ts`). Así se reducen las peticiones al mínimo y se siguen recogiendo las figuras nuevas. Cada figura se identifica con `head` más `tail`, porque las variantes comparten el mismo `head`.

### Almacenamiento del navegador

Todas las claves se declaran en `src/storageKeys.ts` con el prefijo `amiibo-room:7b8ce5f9:`. Guardan la colección, el catálogo en caché, la hora del último desbloqueo, la marca de notificación, el tema, la preferencia de movimiento y el idioma. `index.html` repite las claves del tema, del movimiento y de la entrada ya vista para usarlas antes de que cargue la aplicación, así que hay que cambiarlas a la vez. La de la entrada está en `sessionStorage`.

### Formato de exportación

Una exportación es un array JSON de figuras. Al importar, cada elemento debe tener `head`, `tail`, `name`, `image` y `gameSeries`.

## Animación de entrada

La primera vez en cada sesión, un camión circula mientras se descarga la aplicación. Cuando la página está lista, pilla un bache, suelta un paquete y la carretera se abre para mostrarla.

- `index.html` decide si se reproduce y pinta el fondo. No sale si las animaciones están reducidas.
- `src/main.tsx` solo contiene la animación y pide el resto (`src/mount.tsx`), que `scripts/preloadApp.ts` precarga.
- Cada página avisa con `uncover()` de que ya se puede ver: `BaseLayout`, al montarse, y la casa 3D, al terminar de prepararse.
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

`scripts/prerender.ts` genera durante la compilación el HTML estático de las páginas de inicio, desbloqueo y 404, para que los buscadores y las vistas previas de enlaces reciban contenido real.

El sitio está desplegado en Vercel, con URL limpias configuradas en `vercel.json`. Si cambia el dominio, hay que actualizar `src/seo/pages.ts`, `public/robots.txt` y `public/sitemap.xml`. Las colecciones guardadas en el navegador no pasan a un dominio nuevo.
