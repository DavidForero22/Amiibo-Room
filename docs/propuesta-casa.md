# Propuesta: cómo organizar el código de la casa

Fecha: 22 de diciembre de 2026. **Estado: en marcha. Los pasos 1 (motor y dormitorio), 2 (cocina, puertas y minimapa) y 3 (regalos reales y guardado) están hechos en `src/house/` y se abren en `/house`, una ruta que todavía no está enlazada. Falta probarla en un teléfono real antes del paso 4.**

La web pasa a ser una casa de noche con doce habitaciones que se abren al conseguir figuras, y un exterior al que un camión trae los paquetes. Este documento define cómo se reparte el código para que cada habitación se pueda editar sin tocar las demás. Sustituye a la decisión "2D, no 3D" de [design-ai-slop.md](design-ai-slop.md).

## La idea en tres reglas

1. **El plano manda.** Un solo archivo dice qué habitaciones hay, dónde están, cuándo se abren y qué puertas las unen. Las puertas y el minimapa se generan a partir de él.
2. **Una habitación es una carpeta.** Dentro está todo lo suyo. Ninguna habitación importa código de otra.
3. **El motor no conoce las habitaciones.** Sabe de física, cámara y figuras, pero no de neveras ni bañeras.

## El plano de la casa

```
                 ┌──────────────────────────────────────────┐
                 │                TEJADO (todas)            │
                 └─────────┬────────────────────┬───────────┘
                           │    DESVÁN (205)    │
     ┌────────────┬────────┴───┬────────────┬───┴────────┐
     │ C. OSCURO  │ BIBLIOTECA │ DORMITORIO │    BAÑO    │
     │    165     │    130     │   inicio   │     14     │
     ├────────────┼────────────┼────────────┼────────────┤
     │INVERNADERO │   SALÓN    │   COCINA   │   GARAJE   │  EXTERIOR
     │    100     │     38     │      6     │     75     │   inicio
     ├────────────┴────────────┼────────────┴────────────┤
     │    SALA RECREATIVA 55   │       LAVADERO 24       │
     └─────────────────────────┴─────────────────────────┘
```

Respecto al boceto cambia la planta baja, para que la cocina quede justo debajo del dormitorio y todas las puertas unan cuartos contiguos. El orden de desbloqueo es el mismo.

| Habitación | Izquierda | Derecha | Arriba | Abajo |
|---|---|---|---|---|
| Dormitorio | Biblioteca | Baño | | Cocina |
| Exterior | La puerta de casa lleva al dormitorio; se sale por su ventana | | | |
| Cocina | Salón | Garaje | Dormitorio | Lavadero |
| Baño | Dormitorio | | | |
| Lavadero | Sala recreativa | | Cocina | |
| Salón | Invernadero | Cocina | | |
| Sala recreativa | | Lavadero | | |
| Garaje | Cocina | | | |
| Invernadero | | Salón | | |
| Biblioteca | Cuarto oscuro | Dormitorio | Desván | |
| Cuarto oscuro | | Biblioteca | | |
| Desván | | | Tejado | Biblioteca |
| Tejado | | | | Desván |

El exterior está abierto desde el principio y solo se une al dormitorio, porque la cocina no se abre hasta las 6 figuras y el primer paquete llega antes.

He comprobado las puertas interiores con un script: todas las puertas unen cuartos contiguos, ningún cuarto tiene dos puertas en el mismo lado y cada cuarto, al abrirse, se alcanza pasando solo por otros ya abiertos.

Así se escribe en el código:

```ts
// src/house/plan.ts
export const ROOMS = {
	bedroom:  { floor: 1,  columns: [3, 3], unlockAt: 0 },
	outside:  { floor: 0,  columns: [5, 5], unlockAt: 0, isOutdoors: true },
	kitchen:  { floor: 0,  columns: [3, 3], unlockAt: 6 },
	bathroom: { floor: 1,  columns: [4, 4], unlockAt: 14 },
	// …
	darkroom: { floor: 1,  columns: [1, 1], unlockAt: 165, secret: true },
	roof:     { floor: 3,  columns: [1, 4], unlockAt: "all" },
} as const satisfies Record<string, RoomPlan>;

export const DOORS = [
	["bedroom", "outside"],
	["bedroom", "kitchen"],
	["bedroom", "bathroom"],
	["kitchen", "laundry"],
	// …
] as const satisfies readonly (readonly [RoomId, RoomId])[];
```

- El lado de cada puerta **se calcula** con la posición de los dos cuartos. No se escribe a mano, así que el minimapa y las puertas no pueden contradecirse.
- El tejado usa `"all"` y no `258`, porque el catálogo viene de una API y crece: hoy ya tiene 260 figuras.

## Carpetas

```
src/house/
├── plan.ts               Habitaciones, posición, umbrales y puertas
├── planQueries.ts        Preguntas al plano: ¿está abierta?, ¿qué hay a la izquierda?
├── atmosphere.ts         Hora y clima de toda la casa (por decidir)
│
├── rooms/
│   ├── index.ts          Lista de habitaciones, cada una con carga diferida
│   ├── bedroom/
│   ├── kitchen/
│   │   ├── index.ts      Medidas, colores, cámara y qué hay en cada sitio
│   │   ├── fridge.ts     Un objeto por archivo
│   │   ├── toaster.ts
│   │   └── microwave.ts
│   ├── outside/
│   │   ├── van.ts        El camión
│   │   ├── leg.ts        La pierna que da la patada
│   │   ├── parcel.ts     El paquete
│   │   └── delivery.ts   Cómo llega y qué pasa al abrirlo
│   └── …
│
├── objects/              Piezas que usan varias habitaciones
│   ├── shelf.ts  window.ts  lamp.ts  neon.ts  door.ts
│
├── engine/               No sabe qué habitaciones existen
│   ├── defineRoom.ts  defineObject.ts
│   ├── renderer.ts  camera.ts  physics.ts
│   ├── quality.ts        Niveles de calidad y cuándo cambiar entre ellos
│   ├── figures/          Acrílico (se prepara en segundo plano), colocar, intercambiar y lanzar
│   ├── input/            Ratón, táctil y teclado
│   └── sound.ts  materials.ts
│
├── state/
│   ├── placements.ts     En qué cuarto y en qué punto está cada figura
│   └── HouseContext.tsx  Une la casa con React
│
└── ui/                   Componentes React sobre la escena
    ├── HouseCanvas.tsx  Minimap.tsx  RoomHud.tsx
```

Las dependencias van en una sola dirección:

```
ui → state → plan
rooms → objects → engine
```

ESLint puede vigilarlo (`no-restricted-imports`): dará error si una habitación importa de otra o si el motor importa de `rooms/`.

## Cómo se lee una habitación

El archivo principal es un índice de lo que hay y dónde. Los detalles de cada objeto están en su archivo.

```ts
// src/house/rooms/kitchen/index.ts
export default defineRoom({
	size: { width: 14, depth: 10, height: 7 },
	palette: { wall: "#39423a", floor: "#54342a", accent: "#ffd37a" },
	camera: { position: [0, 3.5, 14], target: [0, 2.4, -1] },
	stops: { fridge: -5.5, counter: 1, right: 6 },   // paradas al deslizar en vertical

	objects: [
		place(fridge,    { at: [-5.5, 0, -3.4] }),
		place(counter,   { at: [1, 0, -3.3], width: 8 }),
		place(toaster,   { at: [-1.8, 1.1, -3.2] }),
		place(microwave, { at: [3.6, 1.1, -3.2] }),
		place(blindWindow, { at: [0.5, 3.2, -4], width: 2.6 }),
	],
});
```

Mover la tostadora es cambiar una línea. Quitarla es borrar esa línea.

## Cómo se escribe un objeto

Todos los objetos responden a los mismos avisos y solo implementan los que necesitan:

```ts
// src/house/rooms/kitchen/toaster.ts
export const toaster = defineObject((room) => {
	const { body, lever, slot } = buildToaster(room);

	return {
		mesh: body,
		label: "house.kitchen.toaster",      // texto traducido, también para teclado
		onFigureDropped: (figure) => slot.hold(figure),
		onTap: () => {
			lever.press();
			room.after(1.2, () => slot.launch({ up: 9 }));
		},
	};
});
```

| Aviso | Cuándo llega |
|---|---|
| `onTap` | Se toca, o se pulsa Intro con el objeto seleccionado |
| `onDrag` | Se arrastra: un dial, el globo, una palanca |
| `onFigureDropped` | Se suelta una figura encima |
| `onHit` | Una figura choca contra él |
| `onFrame` | En cada fotograma, solo si se está moviendo |

Lo que un objeto crea a través de `room` (temporizadores, luces, sonidos, cuerpos físicos) se libera solo al salir. Así se evita el fallo más habitual en 3D, la memoria que no se limpia.

**Cuando un objeto afecta a otra habitación**, como la rampa del lavadero o la música del salón, se lo pide a la casa: `room.house.sendFigure(figure, "arcade")`. Nunca toca el otro cuarto directamente.

## Las figuras: soporte de acrílico

Decidido el 22 de diciembre, tras comparar nueve formas en [figuras-3d.html](mockups/figuras-3d.html). Cada figura es su foto nítida dentro de una placa de metacrilato, sobre un pie redondo transparente.

- Se usa **la foto entera, con su peana**. Recortar la peana se comía los pies de algunas figuras.
- La foto no se deforma. El volumen lo dan el grosor de la placa y el brillo del canto.
- Es un objeto rígido: puede caerse, girar y chocar sin trucos de cámara.
- Al colocarla o pulsar Ordenar, queda mirando hacia la cámara, porque de lado es una placa fina.
- Todo vive en `engine/figures/`. Las habitaciones no saben cómo está hecha una figura.

## Puertas, minimapa y cajón

**Puertas**
- Tocar una puerta lateral te lleva al cuarto de ese lado, y entras por el lado contrario. Arriba y abajo se resuelven con escaleras o trampillas.
- Una puerta cerrada tiene seis bombillas que muestran el avance hacia ella. Solo las tiene la **siguiente** por abrir: con 205 figuras no cabría una bombilla por cada una.
- El cuarto oscuro no enseña puerta. Se descubre con el libro de la biblioteca.
- Arrastrar una figura hasta una puerta abierta la muda.

**Minimapa**
- Es la casa entera en sección, a pantalla completa, con una foto de cada cuarto abierto y las figuras que viven en él. Se despliega con su botón, con `M` o con `Alt`: mantenida, se ve mientras la pulsas; con un toque, se queda abierto.
- Marca dónde estás y dónde te espera una puerta nueva. Tocar un cuarto abierto te lleva a él.
- De los cuartos cerrados solo se ve el nombre. **Solo el siguiente por abrir dice con cuántas figuras se abre.**
- Las fotos están en `ui/rooms/<cuarto>.webp`, de 480 píxeles de ancho y sin figuras. Si falta una, el cuarto sale sin foto.
- Los nombres largos llevan un guion opcional (`\u00AD`) en su texto `short`, para partirse bien en móviles.
- Es HTML con botones normales, no parte del 3D, así que funciona con teclado y lector de pantalla.

**Cajón**
- Sirve para llevar figuras de un cuarto a otro. **No tiene límite**: enseña ocho por página, en una fila o en dos si la pantalla es estrecha. Lo último guardado sale primero.
- Se abre solo al levantar una figura, y con su tirador o con `C`. Sigue abierto al cambiar de cuarto.
- Para guardar: arrastrar la figura al cajón, tocarla y pulsar «Guardar», o `G` con el teclado.
- Para sacar: tocarla y sale aquí, arrastrarla a su sitio, o «Sacar todas aquí». Un cuarto admite 30 figuras; las que no caben se quedan en el cajón.
- Con una figura en la mano, pararse sobre el botón del plano lo despliega, y se puede soltar en cualquier cuarto abierto. En la calle no se pueden dejar.
- El motor no sabe nada del cajón: avisa de lo que se lleva y se suelta (`onCarry`, `onDrop`), y la página decide. Lo que acepta figuras lleva `data-drop` en el HTML.

## El telescopio

- Al tocarlo, la cámara va hasta el ocular y se abre una pantalla de la página encima del cuarto, que se para mientras tanto (`openScreen` en `LiveRoom`). El cielo es un dibujo 2D: siempre es una noche despejada.
- Está en `src/house/telescope/`. `Eyepiece` mueve la vista y nota lo que hay en el centro, `SkyPainter` dibuja y `SkyInput` recoge ratón, dedos y teclado. Los botones son `src/house/ui/Telescope.tsx`. `TelescopeLoader.tsx` lo descarga la primera vez que se usa: nada más de la casa debe importarlo, o volvería a cargarse siempre.
- El bloc está en `src/house/notebook/`. `Notebook` es lo escrito y los botones, `PageTurner` pasa las hojas, `Leaf` es la hoja que se dobla en el aire, y `sketch` y `Pencil` hacen los dibujos a lápiz a partir de los mismos datos del cielo.
- **Solo se ve el nombre de lo que está en el centro de la lente**, y solo si ya se ha descubierto.
- **Para añadir una constelación**, una entrada en `constellations.ts` con sus estrellas y sus líneas. **Para un astro**, una en `bodies.ts`. En los dos casos, su nombre y su nota van en `src/i18n/locales/sights.es.ts` y `sights.en.ts`, y sus apuntes en `notes.es.ts` y `notes.en.ts`; si faltan, no compila. Lo demás sale solo: se descubre, se guarda y entra en el cuaderno.
- Las constelaciones están en su sitio aproximado, menos El Mando, que es inventada. Los planetas están en sitios fijos, no en los de esa noche.

## El cielo

- La calle sigue la hora: noche, amanecer, día y atardecer. De día, la farola y las ventanas se apagan.
- **Dentro**, lo que se ve por las ventanas y la luz que entra siguen el mismo cielo: dormitorio, cocina, garaje, invernadero y desván. Las lámparas no cambian, y los truenos suenan más bajos.
- **En el tejado** el cielo es el mismo, con sol, lluvia y nieve. La guirnalda se enciende al anochecer. De día los fuegos llevan colores menos brillantes.
- **Sin permiso:** la hora es la del dispositivo y el clima, el del juego: despejado de día y lluvia de noche.
- **Con permiso:** el sol y el clima son los de la zona de la persona. Climas: despejado, nublado, niebla, lluvia, nieve y tormenta, cada uno con su fuerza.
- **La ubicación nunca se pide al entrar.** En la calle hay un botón; al pulsarlo, un cuadro explica qué se envía, a quién y qué se guarda, y solo al aceptar pregunta el navegador. Se quita desde el mismo botón. En otra visita se vuelve a usar solo si el navegador no va a preguntar de nuevo.
- La ubicación se redondea a un decimal (unos 10 km), se envía a Open-Meteo y se olvida al cerrar la página.
- **Open-Meteo** no pide clave. Es gratis solo para uso no comercial (sin anuncios ni suscripciones) y exige su enlace junto a los datos: sale en la calle y en los cuartos marcados con `showsSky` en `plan.ts`.
- Los relámpagos son lentos y tenues, y con las animaciones reducidas no salen: solo se oye el trueno.
- Solo hay una luz con sombras cada vez: el sol o la farola (`castShadowsFrom`). La calle gasta 50 órdenes, y 59 con nieve.
- Para probar cualquier cielo, el panel «Pruebas» tiene sol, clima y fuerza.

## Datos guardados

La colección actual **no cambia de formato**, así que nadie pierde sus figuras y las copias exportadas siguen sirviendo. Se añaden estas claves en `storageKeys.ts`:

| Clave | Contenido |
|---|---|
| `housePlacements` | Cuarto (o `drawer`, el cajón), posición y giro de cada figura, por `amiiboId` |
| `houseVisited` | Puertas que ya abriste, para no repetir la animación |
| `houseWeather` | Que la persona aceptó y el último tiempo recibido. Nunca la ubicación |
| `houseDiscoveries` | Lo descubierto con el telescopio |
| `pendingGift` | La figura que hay dentro del paquete aún sin abrir |

- Qué cuartos están abiertos **no se guarda**: se calcula con el número de figuras. Así nunca se desincroniza al importar o vaciar la colección.
- Las figuras sin sitio guardado aparecen en el dormitorio y, si está lleno, en una caja de la que se sacan. Es lo que verá quien ya tenga una colección grande.
- Cada cuarto debe ofrecer al menos 24 sitios cómodos: 260 figuras entre once cuartos salen a unas 23 o 24.

## Entregas

Hay **una sola forma de recibir figuras**: un camión deja un paquete en la puerta de casa. Sustituye a los regalos de cada cuarto (la tele y la nevera), que ya no existen.

| Cuándo acaba la espera | Qué se ve |
|---|---|
| Con la página delante | La vista sale a la calle, llega el camión, una pierna saca el paquete de una patada, rebota en el felpudo y el camión se va |
| Con la página cerrada o en segundo plano | El paquete ya está en la puerta |

- **Aviso:** mientras el paquete espera, el minimapa muestra un bocadillo rojo con una exclamación sobre el exterior. En el móvil sale también en el botón del plano. El botón principal pasa a ser «Ir a por el paquete».
- **Abrirlo:** se despega la cinta arrastrando, o manteniendo pulsado el botón. La figura sale, se presenta y entra en casa: va al último cuarto en el que estuviste o, si está lleno, a otro abierto.
- **El exterior no guarda figuras.** Sus ventanas se encienden a medida que se abren cuartos.
- Si llevas una figura en la mano, el camión espera a que la sueltes. Con las animaciones reducidas no hay camión: aparece el paquete.

Cómo se reparte el código:

- `src/logic/useGift.ts`: la espera de dos horas, la elección y el guardado. La usa también la página actual de regalos.
- `ui/useDelivery.ts`: decide si viene el camión o si el paquete ya está.
- `rooms/outside/delivery.ts`: la animación. No sabe nada de esperas ni de guardado.

La figura se elige al empezar a abrir y queda apuntada en `pendingGift`: salir o recargar no repite el sorteo. Se guarda en cuanto el paquete se abre, **antes** de la animación, así que cerrar la pestaña a mitad no la pierde.

### Luces según la colección

Una lámpara con `litAt` no funciona hasta tener esas figuras. Se cambia en el `index.ts` de cada cuarto.

| Luz | Figuras |
|---|---|
| Estantería del dormitorio | 1 |
| Neón del mando | 3 |
| Baldas izquierdas de la cocina | 8 |
| Balda derecha de la cocina | 11 |

## Decisiones técnicas

| Decisión | Motivo |
|---|---|
| Three.js y Rapier directos, con React solo para la interfaz | El motor de los prototipos ya funciona así y se puede trasladar. React Three Fiber también daría habitaciones legibles, pero obligaría a reescribirlo |
| Cada habitación se descarga al acercarse a ella | Entrar en la web no carga las doce |
| Solo hay una habitación activa | La física y las luces de las demás no gastan nada |
| La lista actual de la colección se conserva | Hace falta para buscar y filtrar, y es la alternativa si el dispositivo no puede con el 3D |
| Clima y hora en `objects/weather` | La calle, las ventanas y el tejado leen de ahí, sin tocar cada cuarto |

## Rendimiento y móviles

**Conclusión:** la estructura sirve para móvil sin cambios de fondo. El motor del prototipo, en cambio, no se debe trasladar tal cual: hay que corregir cinco cosas, y es más barato hacerlo en el paso 1 que con doce cuartos hechos.

### Qué se midió

Cuarto a medianoche con 24 figuras, en pantalla de 390 × 844, en Chromium sobre un PC con RTX 4060 Ti. La CPU se limitó a la cuarta parte para imitar un móvil. **La gráfica no se puede imitar así, y no se ha probado en ningún teléfono real.** Los tiempos con CPU limitada varían mucho entre repeticiones.

| Medida | Hoy | Lectura |
|---|---|---|
| Fotogramas por segundo, CPU a 1/4 | 36 a 60 recién cargado, 60 a 175 en reposo | Justo mientras las cosas se mueven |
| Física por fotograma | 0,2 a 0,5 ms | No es un problema |
| Órdenes de dibujo por fotograma | 224 | Más de la mitad son de la sombra |
| Triángulos por fotograma | 347 000 | Casi todos, de las figuras |
| Preparar el recorte de una figura, CPU a 1/4 | unos 58 ms | 24 figuras congelan la carga más de un segundo |
| Código 3D descargado | unos 890 KB | 600 KB son la física |
| Imágenes de 24 figuras | 2,5 MB | Es lo que más pesa |

### Lo que ya está resuelto

- Una sola habitación activa y descarga por habitación (en esta propuesta).
- Resolución limitada en pantallas muy densas.
- Vista vertical que se recorre deslizando, y botones adaptados.
- La física se duerme cuando nada se mueve.
- El dibujado se detiene solo con la pestaña en segundo plano.

### Lo que hay que corregir en el motor

**Las cinco correcciones están hechas.** El dormitorio nuevo, ya con su puerta y 24 figuras en reposo, gasta 105 órdenes en calidad alta, 99 en media y 86 en baja, con unos 59 000 triángulos.

| Nº | Cambio | Efecto |
|---|---|---|
| 1 | Usar las imágenes WebP del catálogo | 22 KB por figura en lugar de 239, de media en 20 figuras |
| 2 | Recalcular la sombra solo si algo se mueve | Medido en reposo: de 224 a 86 órdenes, de 347 000 a 54 000 triángulos y la mitad de trabajo de la gráfica |
| 3 | Recortar las figuras en segundo plano (Web Worker) y guardar el resultado en el navegador | La carga deja de congelarse, y la segunda visita no repite el trabajo |
| 4 | Figuras de acrílico, dibujadas en dos piezas | Unos 2100 triángulos por figura en lugar de 11 200. En el comparador cada una se dibuja en cuatro piezas; con 24 serían 96 órdenes, demasiadas, así que hay que unirlas |
| 5 | Recuperarse si el móvil descarta el 3D por falta de memoria | Hoy se quedaría la pantalla en blanco |

Para que el cambio 2 funcione, todo objeto suelto debe acabar parándose. En la prueba, una lata que no dejaba de rodar mantenía la sombra activa.

### Niveles de calidad

Hoy se empieza siempre en alta y se baja la resolución si va lento. Eso ayuda poco cuando el límite es la CPU, como en estas pruebas. Se propone:

| | Alta | Media | Baja |
|---|---|---|---|
| Para | Ordenador | Móvil, al empezar | Si la media no llega |
| Resolución máxima | 1,75× | 1,5× | 1× |
| Sombra | 2048 | 1024 | 512 |
| Oclusión ambiental | Sí | No | No |
| Resplandor de neones | Sí | Sí | No |
| En reposo | 60 fps | 30 fps | 30 fps |

Las habitaciones no saben en qué nivel están. Lo decide `engine/quality.ts`, y así ningún cuarto necesita una versión para móvil.

### Límites de cada habitación

Un aviso en desarrollo saltará si un cuarto se pasa. El prototipo del dormitorio en reposo, con sus efectos, gastaba 86 órdenes y 54 000 triángulos.

- Hasta 120 órdenes de dibujo y 80 000 triángulos en reposo, con 24 figuras.
- Una sola luz con sombra y un máximo de nueve luces en total, las que ya tiene el dormitorio.
- Hasta 40 objetos con física, contando las figuras.
- Lo que se repite (libros, azulejos, discos) se dibuja de una vez.

### Uso con el dedo

- **Paradas:** en vertical, cada habitación declara sus puntos de interés y el deslizamiento se detiene en ellos. Un aviso que nombre un objeto lleva la cámara hasta él.
- **Llevar una figura lejos:** al acercarla al borde de la pantalla, la vista avanza. Hoy no lo hace, así que en vertical no se puede llevar de la estantería a la otra punta.
- **El dedo tapa la figura:** al cogerla se muestra un poco por encima.
- **Objetos pequeños:** su zona táctil mide al menos 44 píxeles, aunque el dibujo sea menor.
- **Minimapa:** un botón arriba que abre el plano a pantalla completa, con cuartos fáciles de pulsar.
- **Cajón:** al llevar una figura solo asoma, para no tapar el suelo.
- **Sin gestos obligatorios:** girar, arrastrar o agitar tendrán siempre un botón equivalente.
- **Si el móvil no puede con el 3D:** se ofrece la colección en lista y el regalo sencillo de siempre.

## Qué tocar para cada cambio

| Quiero… | Edito |
|---|---|
| Cambiar cuándo se abre un cuarto | `plan.ts` |
| Mover o quitar un mueble | `rooms/<cuarto>/index.ts` |
| Cambiar cómo reacciona un objeto | `rooms/<cuarto>/<objeto>.ts` |
| Cambiar todas las ventanas | `objects/window.ts` |
| Cambiar los colores de cada hora o clima | `objects/weather/mood.ts` |
| Abrir un cuarto al aire libre | `weather` y `openAir` los primeros en `objects`, y después `skyline`, `rain` y `snow` |
| Poner una ventana en un cuarto | `weather` el primero en `objects`, `skyGlass` detrás del hueco, `followDaylight` en sus luces y `showsSky` en `plan.ts` |
| Cambiar qué tiempo hace sin permiso, o el servicio | `state/weather.ts` |
| Cambiar el plano o el cajón | `ui/Minimap.tsx`, `ui/Drawer.tsx` y `styles/house.css` |
| Cambiar qué pasa al mudar o guardar una figura | `ui/useMoving.ts` |
| Cambiar cómo se lanzan las figuras | `engine/figures/` |
| Ajustar el rendimiento en móviles | `engine/quality.ts` |
| Cambiar el camión, el paquete o la animación | `rooms/outside/` |
| Añadir un cuarto | Una línea en `plan.ts`, su puerta, su carpeta, una línea en `rooms/index.ts` y sus textos en español e inglés |

TypeScript avisará si un cuarto del plano no tiene carpeta o textos. Una prueba automática repetirá la comprobación del plano: puertas contiguas, sin lados repetidos y todo alcanzable.

## Orden de trabajo

1. **Motor y dormitorio (hecho).** Trasladar el prototipo a esta estructura, en una ruta aparte y sin tocar las páginas actuales. Aquí entran las cinco correcciones del motor y los niveles de calidad.
2. **Cocina, puertas y minimapa (hecho).** Con dos cuartos se ve si la estructura es cómoda. **Aquí conviene parar**, probarla en un teléfono real y ajustarla antes de repetirla diez veces.
3. **Regalos reales y guardado (hecho).** Conectar con la colección y la espera de dos horas. Después se unificó la entrega con el exterior, el camión y el paquete.
4. **Baño y lavadero**, y publicar. La casa se puede publicar por partes: hasta que exista un cuarto, su puerta no aparece.
5. **El resto**, uno a uno y en orden de desbloqueo.

### En qué se aparta lo construido de esta propuesta

- Las puertas están en la pared del fondo, con la escalera detrás. Las de cuartos sin construir no aparecen, y en el minimapa esos cuartos son solo un contorno.
- Las figuras que no caben en un cuarto pasan al siguiente que se visite, en lugar de a una caja. Si no queda sitio en ninguno, no se ven en la casa hasta que se abra otro; siguen en la colección. Se pueden mudar a mano hasta que un cuarto tenga 30.
- El estado se une a React con `ui/useHouse.ts`, sin contexto. Las visitas están en `state/visited.ts`.
- El motor une en un solo dibujo las piezas fijas con el mismo acabado, aunque sean de distinto color. **Al crear un mueble, conviene repetir acabados** (`roughness: 0.55` para la madera) para gastar menos.
- La cocina con 25 figuras en reposo gasta 121 órdenes en calidad alta, 115 en media y 102 en baja, con unos 78 000 triángulos. Está al límite: lo que se añada debe compensarse.
- El exterior en reposo gasta unas 60 órdenes y 27 000 triángulos.
- Los imanes de la nevera son decorativos.

### Lo que queda pendiente

- La casa no está enlazada desde la web. Se decidirá al publicar, en el paso 4.
- No hay botón de atardecer, porque el clima y la hora están por decidir.

## Por decidir

- El clima y la hora de la casa.
- Si la exportación debe incluir también la colocación de las figuras.
