# Plan de las habitaciones

Están hechas las trece. El plano, las puertas y las normas del código están en [propuesta-casa.md](propuesta-casa.md); lo que hace cada objeto, en [habitaciones.md](habitaciones.md). Aquí está el reparto, qué debe cumplir un cuarto nuevo y el rendimiento.

## Las habitaciones

El orden es el de desbloqueo. Así, cada cuarto nuevo siempre tiene ya construido el cuarto por el que se entra.

| # | Habitación | Figuras | Se entra por | Ambiente | Objeto estrella | Otros objetos que se tocan | Tamaño |
|---|---|---|---|---|---|---|---|
| 1 | Baño (hecho) | 14 | Dormitorio | Azulejo menta, vapor, luz de espejo | Bañera que se llena y hace flotar un patito | Grifo, espejo que se empaña, cisterna | Medio |
| 2 | Lavadero (hecho) | 24 | Cocina | Sótano, tubo fluorescente que parpadea | Lavadora que centrifuga y sacude las figuras | Secadora, cuerda con ropa, cesto | Medio |
| 3 | Salón (hecho) | 38 | Cocina | Chimenea y lámpara baja | Tocadiscos con varios discos | Chimenea, sofá que rebota, reloj de pared | Grande |
| 4 | Sala recreativa (hecha) | 55 | Lavadero | Neones, moqueta estampada | Máquina recreativa con un minijuego | Futbolín, gramola, letrero de neón | Grande |
| 5 | Garaje (hecho) | 75 | Cocina | Bombilla colgante, aceite, herramientas | Coche con faros, claxon y capó | Persiana, radio, neumático que rueda | Grande |
| 6 | Invernadero (hecho) | 100 | Salón | Cristal, luna y plantas | Regadera que hace crecer las plantas | Luciérnagas, macetas, ventilador | Medio |
| 7 | Biblioteca (hecha) | 130 | Dormitorio | Madera oscura, lámparas verdes | Libro que abre el paso al cuarto oscuro | Escalera con ruedas, globo terráqueo, lámpara del escritorio | Grande |
| 8 | Cuarto oscuro (hecho) | 165 | Biblioteca (secreto) | Luz roja de revelado | Revelar una foto de tus figuras | Ampliadora, cuerda con fotos | Pequeño |
| 9 | Desván (hecho) | 205 | Biblioteca | Polvo, claraboya, cajas | Baúl con cosas de los demás cuartos | Caja de música, telaraña, tren de juguete | Medio |
| 10 | Tejado (hecho) | Todas | Desván | Ciudad de noche | Telescopio | Antena, chimenea con humo, veleta | Medio |

## Entregas

1. **Baño y lavadero (hechos).** Falta probar en un teléfono real, enlazar la casa desde la web y publicar.
2. **Salón y sala recreativa (hechos).**
3. **Garaje e invernadero (hechos).**
4. **Biblioteca y cuarto oscuro (hechos).** Van juntos por el pasadizo secreto.
5. **Desván y tejado (hechos).**

Cada entrega se puede publicar por separado: la puerta de un cuarto no aparece hasta que existe.

## Pasos para cada habitación

1. Crear `src/house/rooms/<cuarto>/` con `index.ts`, `ambience.ts` y un archivo por objeto.
2. Reutilizar lo de `src/house/objects/` (puerta, estantería, lámpara, vapor…). Si un objeto sirve en dos cuartos, pasarlo a esa carpeta: los cuartos no se importan entre sí.
3. Añadir el cuarto a `plan.ts` y a `rooms/index.ts`, y sus puertas en los dos lados.
4. Escribir los textos en `es.ts` y `en.ts`.
5. Añadir su foto para el plano en `src/house/ui/rooms/<cuarto>.webp`.
6. Encender su ventana en la fachada, si da a la calle.
7. Apuntar el cambio en `versions.json`, en una línea.

### Espacio para las puertas

Las puertas van en la pared del fondo, salvo la del lavadero: es una trampilla en el suelo de la cocina (`rooms/kitchen/trapdoor.ts`). Lo que comparten está en `objects/passageParts.ts`. Dentro de la misma planta, la puerta da a un pasillo; entre plantas, a unas escaleras. Al añadir un cuarto, su vecino necesita un hueco libre de 2,1 en esa pared:

- **Dormitorio:** ampliado para el baño y la biblioteca. Ya tiene todas sus puertas.
- **Cocina:** ya tiene todas sus puertas. Está en 120 órdenes de dibujo de 120 con 24 figuras: lo que se añada tiene que compartir acabados con lo que ya hay.
- **Salón:** ampliado por la izquierda para el invernadero. Ya tiene todas sus puertas.

## Cuándo está terminada

- Tiene un objeto estrella y al menos tres más que responden al tocarlos, también con teclado.
- Caben 24 figuras y se pueden colocar, lanzar e intercambiar.
- No pasa de 120 órdenes de dibujo, 80 000 triángulos, 9 luces (una con sombra) y 40 objetos con física.
- Las figuras se ven con sus colores: ninguna luz las quema.
- Se ha visto en ordenador, en móvil vertical y horizontal, y con animaciones reducidas.
- Pasan los tipos, el linter y la compilación.

## Rendimiento

Medido en ordenador (RTX 4060 Ti, 1920×1080, calidad alta) el 23-12-2026. Un fotograma tarda entre 2,3 y 5,1 ms en todos los cuartos, y entrar en uno, medio segundo. Con la calidad que se elige en móvil bajan las órdenes de dibujo (81 como máximo), pero **falta probarlo en un teléfono real**.

| Habitación | Figuras | Órdenes de dibujo | Triángulos |
|---|---|---|---|
| Exterior | 0 | 51 | 24 727 |
| Dormitorio | 24 | 106 | 63 609 |
| Cocina | 25 | 121 | 77 551 |
| Baño | 24 | 104 | 66 211 |
| Lavadero | 24 | 116 | 67 197 |
| Salón | 25 | 116 | 61 047 |
| Sala recreativa | 24 | 100 | 59 009 |
| Garaje | 24 | 120 | 69 811 |
| Invernadero | 24 | 101 | 62 855 |
| Biblioteca | 26 | 100 | 58 857 |
| Cuarto oscuro | 24 | 89 | 52 161 |
| Desván | 24 | 97 | 61 139 |
| Tejado | 24 | 89 | 55 639 |

La cocina y el garaje están en el límite. La cocina se pasa por una orden cuando recibe la figura 25. En el desván, con las seis cosas del baúl fuera, son 108 órdenes y 73 619 triángulos.

## Riesgos

- **Sala recreativa:** el minijuego puede crecer mucho. Las reglas están en `rooms/arcade/rooftopGame.ts` y el dibujo en `rooftopPicture.ts`; cualquier objeto puede abrir una partida de un botón con `room.playGame`.
- **Cuarto oscuro:** la luz roja tiñe las figuras. Para verlas mejor está la bombilla blanca.

## Decidido al construir

- La foto revelada no se descarga: se queda colgada en la cuerda.
- Al completar la colección hay fuegos artificiales al subir al tejado, y también al tocar la caja de cohetes.

## Por decidir

- El clima y la hora. Mientras tanto, el tejado es una noche despejada.
