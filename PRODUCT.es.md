# Producto

⬅️ [Volver al README](README.es.md)

🌐 [English](PRODUCT.md) | Español

## Plataforma

Web

## Usuarios

Dos públicos, con el mismo peso:

- **Fans de Nintendo y coleccionistas ocasionales** que vuelven cada par de horas a abrir su siguiente regalo y hacer crecer su colección de Amiibo, y que después la colocan en la casa y abren cuartos nuevos.
- **Quienes evalúan el portfolio** (reclutadores, clientes y otros desarrolladores) y juzgan el oficio del autor en frontend: calidad de la interacción, movimiento, accesibilidad y estructura del código.

Lo primero es que funcione como un pequeño juego que enganche; el oficio es lo que ven quienes evalúan.

## Para qué sirve

Amiibo Room simula la emoción de coleccionar. No se puede ver todo el catálogo de Amiibo: las figuras se consiguen de una en una, abriendo un paquete, y con ellas se llena una casa en 3D. Funciona si la entrega apetece lo bastante como para volver, y si la casa se siente propia y da orgullo.

## Posicionamiento

No es un visor de catálogos ni de bases de datos: es un ritual de tipo gacha con datos reales de Amiibo. La escasez (un paquete cada dos horas) y una casa que explorar convierten una API pública en una colección personal.

## Cómo se usa

- Una sola página: la casa, en `/`.
- Ciclo: paquete en la puerta → abrirlo → la figura se muda → esperar dos horas (con aviso del navegador al terminar) → colocar figuras y explorar.
- Los cuartos se abren según el número de figuras. Dentro hay cosas que tocar, 100 logros secretos, un minijuego y un telescopio.
- La calle, las ventanas y el tejado siguen la hora del día y, con permiso, el tiempo de la zona. La casa se adorna en seis fiestas.
- Opciones: idioma, accesibilidad, calidad gráfica, tiempo de la zona, adornos de fiesta, exportar e importar en JSON, borrar la colección o borrarlo todo (con confirmación) y privacidad. Los créditos están en el cartel de la calle.
- Todo se guarda en el navegador; no hay cuentas ni backend. Si el navegador no deja guardar, se puede jugar igual.
- Se visita desde navegadores de ordenador y de móvil.

## Capacidades y límites

- Tecnologías: React 19 + TypeScript, Vite, Three.js, Rapier, i18next, CSS sin frameworks y react-icons. Desplegado en Vercel.
- Datos: el fork comunitario de AmiiboAPI (`amiiboapi.org/api/amiibo/?type=figure`, 260 figuras en diciembre de 2026), guardado en local. Las colecciones anteriores al cambio de API no tienen `imgwebp`, así que se usa `image`.
- Idiomas: inglés y español. El diseño debe aguantar textos un 30 % más largos.
- Los cuartos deben poder editarse de uno en uno. Ver [docs/house.es.md](docs/house.es.md).

## Compromisos de marca

- Nombre: **Amiibo Room**.
- Proyecto hecho por fans, sin afiliación ni respaldo de Nintendo. Sus logotipos e imagen comercial no se pueden usar como marca propia; las imágenes de las figuras vienen de la API.
- Licencia MIT; el cartel de la calle muestra la licencia y el aviso legal.

## Pruebas disponibles

- Imágenes y datos de las figuras, de la API.
- No hay cifras de usuarios, testimonios ni métricas; no se debe inventar ninguna.

## Principios

1. **La revelación es el producto.** Abrir el paquete recibe el mayor cuidado; todo lo demás ayuda a volver a ese momento.
2. **Tu colección, no un catálogo.** Solo se ven las figuras que tienes; debe sentirse personal y ganada poco a poco.
3. **Esperar es parte del juego.** La espera debe leerse como ilusión, nunca como un error o un muro.
4. **El oficio se ve.** El movimiento, los estados y los detalles deben resistir el juicio de profesionales.
5. **Estados sinceros.** La carga, el fallo de red, la colección vacía y la completa tienen cada una un estado claro y con salida.

## Accesibilidad e inclusión

La accesibilidad es una prioridad expresa del proyecto. El objetivo es WCAG 2.2 AA (es el estándar que se asume; no está fijado formalmente): manejo completo con teclado, incluidas las figuras, el paquete y los diálogos, foco visible, contraste suficiente y todo el movimiento respetando `prefers-reduced-motion`.
