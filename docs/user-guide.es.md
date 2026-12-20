# Guía de usuario

⬅️ [Volver al README](../README.es.md)

🌐 [English](user-guide.md) | Español

Amiibo Room funciona en el navegador, en <https://amiiboroom.vercel.app>. No hace falta crear una cuenta.

## Páginas

| Página | Dirección | Qué se hace en ella |
|---|---|---|
| Colección | `/` | Ver tu habitación y todas las figuras que tienes |
| Desbloquear | `/unlock` | Abrir el regalo y conseguir una figura nueva |

## Desbloquear figuras

1. Entra en **Desbloquear** y abre la caja.
2. Se revela una figura que todavía no tienes. Pulsa el corazón para marcarla como favorita.
3. Pulsa **Aceptar** para ir a tu colección. Si cierras el diálogo, te quedas en la página de Desbloquear; la figura es tuya en ambos casos.

![Apertura del regalo y revelación de una figura](../src/assets/docs/unlock-showcase.gif)

Cada regalo inicia una espera de dos horas, que se muestra en la página de Desbloquear y en el reloj de pared de la habitación. Puedes salir del sitio; el tiempo sigue corriendo. Si no se puede acceder al catálogo de figuras, aparece un error con un botón para reintentar y la espera no empieza.

Cuando tienes todas las figuras, ya no quedan regalos por abrir.

## Tu colección

![Recorrido por la colección](../src/assets/docs/collection-showcase.gif)

### La habitación

Las baldas exhiben tus favoritas, en el orden en que las desbloqueaste. Caben 15 figuras. Tu primera figura se marca como favorita automáticamente.

### La lista

- **Buscar** por nombre. Coincide con el principio del nombre: "Mar" encuentra "Mario".
- **Filtros** limita la lista a una saga o solo a las favoritas.
- **Ordenar** por más recientes, más antiguas, nombre (A-Z o Z-A), saga o favoritas primero.
- **Detalles:** selecciona una figura para dar la vuelta a su carta y ver la fecha de desbloqueo, la serie Amiibo y las fechas de lanzamiento por región.
- **Favoritas:** pulsa el corazón de cualquier carta.

## Opciones

| Opción | Dónde | Notas |
|---|---|---|
| Notificaciones de regalo | Cabecera | El navegador pide permiso. Los avisos llegan mientras el sitio está abierto. Para desactivarlas, restablece los permisos del sitio en el navegador. |
| Modo claro u oscuro | Cabecera | Se recuerda entre visitas |
| Idioma | Cabecera | Inglés o español. La primera visita sigue el idioma del navegador. |
| Reducir animaciones | Menú Más opciones | Parte de la configuración del sistema operativo |

## Tus datos

La colección se guarda solo en tu navegador. Si borras los datos del sitio, o usas otro navegador o dispositivo, empiezas con una colección vacía.

El menú **Más opciones** permite:

- **Exportar colección:** descarga un archivo `.json`. Sirve como copia de seguridad o para pasar a otro navegador.
- **Importar colección:** carga un archivo exportado. Si ya tienes figuras, se pide confirmación antes de reemplazarlas.
- **Borrar colección:** elimina tus figuras tras una confirmación. No se puede deshacer y no reinicia la espera en curso.

## Accesibilidad

El sitio se puede manejar con el teclado, incluidos el regalo y los diálogos. Ofrece un enlace para saltar al contenido, anuncia los cambios de estado a los lectores de pantalla y permite reducir las animaciones.
