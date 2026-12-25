# Guía de usuario

⬅️ [Volver al README](../README.es.md)

🌐 [English](user-guide.md) | Español

Amiibo Room funciona en el navegador, en <https://amiiboroom.vercel.app>. No hace falta crear una cuenta.

![El dormitorio de la casa, con figuras en sus estanterías](../public/home_social_thumb.jpg)

## Conseguir figuras

1. Cada dos horas, un camión deja un paquete en la puerta. Pulsa **Ir a por el paquete**, o sal al exterior desde el mapa.
2. Ábrelo: arrastra la cinta o mantén pulsado el botón. Con **Saltar** no hace falta ver al camión ni la apertura.
3. La figura nueva se muda a la casa. Siempre es una que todavía no tienes.

Puedes salir del sitio; el tiempo sigue corriendo. Si no se puede acceder al catálogo de figuras, aparece un error con un botón para reintentar y la espera no empieza. Cuando tienes todas las figuras, ya no llegan más paquetes.

## La casa

Hay trece lugares. Se abren según crece tu colección, y una puerta cerrada dice cuántas figuras faltan.

- **Figuras:** arrastra una para colocarla, suéltala en movimiento para lanzarla o sobre otra para cambiarlas de sitio. Tócala para ver su nombre.
- **Cosas del cuarto:** casi todo reacciona al tocarlo.
- **Mapa:** su botón, `M` o `Alt` muestran la casa entera, para moverte por ella.
- **Cajón:** se abre con su tirador o con `C`. Lleva figuras de un cuarto a otro y no tiene límite. Con «Guardado rápido», cada figura que toques va al cajón.
- **Logros:** la lista muestra todos, primero los conseguidos. De los bloqueados solo se ve el lugar donde se consiguen.

## Botones

| Botón | Tecla | Qué hace |
|---|---|---|
| Ordenar | `O` | Coloca las figuras por saga |
| Sacudir | `S` | Sacude el cuarto |
| Sonido | `N` | Lo activa o lo silencia, y se recuerda al volver |
| Logros | `L` | Abre la lista |
| Opciones | `P` | Idioma, accesibilidad, calidad gráfica, el tiempo de tu zona, los adornos de fiesta y tus datos |

**Avisarme**, junto a la cuenta atrás, activa los avisos de paquetes. Llegan mientras el sitio está abierto. En Android no están disponibles. Para desactivarlos, restablece los permisos del sitio en el navegador.

En **Opciones** puedes elegir que se use el tiempo real de tu zona. La web explica qué se envía antes de que el navegador pida la ubicación.

La casa se adorna en Año Nuevo Chino, Carnaval, San Patricio, Pascua, Halloween y Navidad. Si la prefieres como siempre, quítalo en **Opciones**.

El cartel luminoso de la calle cuenta quién ha hecho la web, de dónde salen los datos y con qué licencias.

## Si va lenta

La casa necesita la aceleración por hardware, que algunas personas tienen apagada en el navegador. Si es así, un aviso explica cómo activarla. Se puede volver a abrir desde **Opciones**, donde también puedes elegir una calidad gráfica más baja.

## Tus datos

La colección se guarda solo en tu navegador. Si borras los datos del sitio, o usas otro navegador o dispositivo, empiezas con una colección vacía. En **Opciones** puedes:

- **Exportar:** descarga un archivo `.json` con tus figuras y dónde están, tus logros, lo descubierto con el telescopio, los cuartos visitados y los récords. Sirve como copia de seguridad o para pasar a otro navegador. No incluye la espera ni tus preferencias.
- **Importar:** carga un archivo exportado. Si ya tienes figuras o logros, se pide confirmación antes de reemplazarlos. Los archivos antiguos, que solo tienen figuras, también valen.
- **Borrar:** elimina tus figuras tras una confirmación. No se puede deshacer, y no reinicia la espera en curso ni los logros.
- **Borrar todo:** elimina de este navegador todo lo que ha guardado la web, también los logros, la espera y tus preferencias, y empieza de cero.

Al importar, la web solo carga imágenes del proyecto AmiiboAPI. Si tu navegador no deja guardar, puedes jugar igual, pero un aviso te recuerda que lo perderás al cerrar la página.

El texto de [privacidad](https://amiiboroom.vercel.app/#privacy) cuenta qué se guarda y con qué servicios se conecta la web. También está en **Opciones** y en el cartel de la calle.

## Accesibilidad

La casa se puede manejar con el teclado:

| Tecla | Qué hace |
|---|---|
| Flechas | Eligen figura, o mueven la que llevas |
| `Intro` | La coge o la suelta |
| `Re Pág` y `Av Pág` | Cambian de balda, o la llevan a una puerta |
| `T` | La lanza |
| `G` | La guarda en el cajón |
| `Esc` | Cancela, o cierra la ventana en la que estés |
| `M` o `Alt` | Abre y cierra el mapa |
| `C` | Abre y cierra el cajón |

Cada botón muestra su tecla, también dentro de **Opciones**. Se pueden ocultar con **Mostrar las teclas**, en el apartado Accesibilidad, y siguen funcionando. En móviles y tabletas no se muestran.

Ese apartado tiene más opciones:

- **Atajos de una tecla:** al apagarlos, las letras de los botones dejan de actuar. Las flechas, `Intro`, `Esc`, `Alt` y las teclas de las figuras siguen funcionando.
- **Mover tocando:** toca una figura para cogerla y luego el sitio donde dejarla, sin arrastrar. Salen botones para mirar por el cuarto, acercarte, guardar la figura, lanzarla o devolverla a su sitio.
- **Reducir animaciones:** también deja quietas la lluvia y la nieve.

Los objetos y las puertas son también botones, y los cambios se anuncian a los lectores de pantalla. Los límites conocidos están en la [declaración de accesibilidad](accesibilidad.md).
