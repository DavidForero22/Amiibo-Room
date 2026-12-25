# Accesibilidad

⬅️ [Volver al README](../README.es.md)

🌐 [English](accessibility.md) | Español

Amiibo Room es un proyecto personal. Su objetivo es cumplir las pautas WCAG 2.2, nivel AA. Hoy las cumple **en parte**: lo que falta está abajo.

## Qué se puede hacer

- Jugar entero con el teclado, o sin arrastrar con la opción **Mover tocando**.
- Apagar los atajos de una tecla, reducir las animaciones, silenciar el sonido y ver escrito lo que pasa al mover figuras. Todo se recuerda.
- Usar los objetos y las puertas como botones normales, con los cambios anunciados a los lectores de pantalla.
- Ampliar la página hasta el 400 %.

![El apartado de accesibilidad en Opciones](images/es/options.webp)

Las opciones se explican en la [guía de usuario](user-guide.es.md#accesibilidad).

## Límites conocidos

- La habitación es una escena 3D. Un lector de pantalla recibe el nombre de cada figura y de cada objeto, pero no una descripción de su aspecto ni de dónde está todo.
- El minijuego de los recreativos depende de la vista y de la rapidez. No hace falta para conseguir figuras, pero sí para algunos logros.
- El contraste de las figuras y los objetos cambia con la luz del cuarto y no se puede garantizar.
- Con mucho zoom, la ayuda del cuarto se desplaza, y en algunos navegadores no se llega a ella con el teclado.
- En Logros, el nombre que sale al pasar por un sello no se puede cerrar sin cerrar la ventana.
- En móviles muy pequeños, el aviso de un logro tapa unos segundos parte del botón de Opciones. Se puede cerrar.

## Cómo se ha comprobado

Autoevaluación del 24 y 25 de diciembre de 2026: axe-core, recorrido con teclado, contraste, zoom y anchos de móvil, en un navegador basado en Chromium. **No se ha probado con NVDA, VoiceOver ni en un móvil real.**

## Avisar de un problema

Abre una [incidencia en GitHub](https://github.com/DavidForero22/Amiibo-Room/issues). Ayuda saber qué intentabas hacer, el navegador y, si usas uno, el producto de apoyo.
