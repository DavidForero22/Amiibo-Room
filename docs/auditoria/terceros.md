# Terceros y datos

⬅️ [Volver al README](../../README.es.md)

🌐 [English](third-parties.md) | Español

## A quién se conecta la web

Todos reciben la IP y los datos técnicos normales de cualquier petición.

| Tercero | Para qué | Cuándo | Qué más recibe | ¿Imprescindible? |
|---|---|---|---|---|
| Vercel | Servir la web | Al entrar | — | Sí |
| AmiiboAPI (`amiiboapi.org`) | Lista de figuras | Al entrar, si la copia local tiene más de 24 h | — | Sí: decide las figuras y qué cuartos se abren |
| GitHub (`raw.githubusercontent.com`) | Imágenes de las figuras | La primera vez que se ve cada figura; luego se guardan | Qué figura se pide | Sí, o se ve un dibujo provisional |
| Open-Meteo (`api.open-meteo.com`) | El tiempo de la zona | Solo si se acepta; después, cada 20 minutos y en las visitas siguientes mientras siga activo | Ubicación redondeada a 0,1° (unos 10 km) | No, es opcional |

## Qué se guarda en el navegador

| Dónde | Qué |
|---|---|
| `localStorage` | Colección, copia de la lista de figuras, espera y paquete pendiente, aviso enviado, posición de las figuras, cuartos visitados, récords, logros, descubrimientos, último tiempo recibido y preferencias (idioma, animaciones, teclas, avisos escritos, calidad, adornos de fiesta) |
| `sessionStorage` | Intro vista, aviso de gráficos visto, tiempo de la visita y, durante una recarga, qué se ha pedido: importar, restaurar o borrar |
| IndexedDB | Fotos de las figuras y sus recortes |

No hay cookies.

## Nota interna

- El autor no recibe ni guarda datos de los visitantes: no hay servidor propio ni base de datos.
- Si una dependencia resulta comprometida: volver en Vercel al último despliegue bueno, fijar o quitar la dependencia, publicar de nuevo y valorar si hay que avisar a los usuarios.
