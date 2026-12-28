# Cómo está hecha la casa

⬅️ [Volver al README](../README.es.md)

🌐 [English](house.md) | Español

Cómo se reparte el código de `src/house/`, para poder cambiar una habitación sin tocar las demás. Lo que hay en cada cuarto está en [rooms.es.md](rooms.es.md); los logros, en [achievements.es.md](achievements.es.md); lo demás de la web, en [architecture.es.md](architecture.es.md).

## Tres reglas

1. **El plano manda.** `plan.ts` dice qué habitaciones hay, dónde están, cuándo se abren y qué puertas las unen. Las puertas y el mapa de la pantalla salen de él.
2. **Una habitación es una carpeta.** Dentro está todo lo suyo. Ninguna importa código de otra.
3. **El motor no conoce las habitaciones.** Sabe de física, cámara y figuras, pero no de neveras ni bañeras.

## Carpetas

| Ruta en `src/house/` | Contenido |
|---|---|
| `plan.ts` y `planQueries.ts` | El plano, y las preguntas que se le hacen |
| `rooms/<cuarto>/` | `index.ts` (medidas, cámara y qué hay en cada sitio), `ambience.ts` y un archivo por objeto |
| `objects/` | Piezas que usan varios cuartos: puertas, lámparas, ventanas, clima |
| `engine/` | Dibujo, física, cámara, figuras, sonido y calidad |
| `state/` | Dónde vive cada figura, cuartos visitados, clima, logros y descubrimientos |
| `achievements/` | Catálogo de logros |
| `telescope/` y `notebook/` | El cielo del telescopio y su bloc de apuntes |
| `ui/` | Componentes de React sobre la escena |
| `dev/` | Panel «Pruebas»: oculto hasta pulsar Ctrl + Alt + P, también en la web publicada |

Las dependencias van en una sola dirección, y la página lo une todo:

```mermaid
flowchart LR
    page[pages/House.tsx] --> ui & rooms
    ui --> state --> plan[plan.ts]
    rooms --> objects --> engine
```

## Objetos

El `index.ts` de un cuarto es una lista de lo que hay y dónde: mover un mueble es cambiar una línea, y quitarlo, borrarla. Cada objeto se escribe con `defineObject` y solo responde a los avisos que necesita, como tocarlo, arrastrarlo o recibir una figura.

- Lo que un objeto crea a través de `room` (temporizadores, luces, sonidos, cuerpos físicos) se libera solo al salir del cuarto.
- Si afecta a otro cuarto, se lo pide a la casa. Nunca lo toca directamente.
- Al pasar el ratón, lo que se puede tocar o coger se rodea con un borde: **azul** si funciona y **gris** si aún faltan figuras (`engine/Outline.ts`). Sale solo a partir de `touch`. Un objeto que se desbloquea lo dice con `isLocked`, y si su zona tocable no tiene la forma que se ve, da otra en `outline`.
- El motor une en un solo dibujo las piezas fijas con el mismo acabado, aunque sean de distinto color. **Conviene repetir acabados** (`roughness: 0.55` para la madera).

## Figuras

Cada figura es su foto dentro de una placa de metacrilato, sobre un pie redondo. Todo está en `engine/figures/`. La foto se usa entera, con su peana, y se recorta en segundo plano: el resultado se guarda en el navegador.

## Puertas, minimapa y cajón

**Puertas**
- Tocar una puerta lateral te lleva al cuarto de ese lado, y entras por el lado contrario. Arriba y abajo se resuelven con escaleras o trampillas.
- Al cambiar de cuarto se ve la puerta del cuarto al que vas (`ui/Doorway.tsx`). Sus bombillas se encienden según se prepara; cuando está listo, se abre y la vista la cruza. Detrás está el cuarto de verdad. Con las animaciones reducidas hay un fundido a oscuro.
- Una puerta cerrada tiene seis bombillas que muestran el avance hacia ella. Solo las tiene la **siguiente** por abrir: con 205 figuras no cabría una bombilla por cada una.
- El cuarto oscuro no enseña puerta. Se descubre con el libro de la biblioteca.
- Arrastrar una figura hasta una puerta abierta la muda.

**Minimapa**

![El mapa, con todos los cuartos abiertos y quién vive en cada uno](images/es/map.webp)

- Es la casa entera en sección, a pantalla completa, con una foto de cada cuarto abierto y las figuras que viven en él. Se despliega con su botón, con `M` o con `Alt`: mantenida, se ve mientras la pulsas; con un toque, se queda abierto.
- Marca dónde estás y dónde te espera una puerta nueva. Tocar un cuarto abierto te lleva a él.
- De los cuartos cerrados solo se ve el nombre. **Solo el siguiente por abrir dice con cuántas figuras se abre.**
- Las fotos están en `ui/rooms/<cuarto>.webp`, de 480 píxeles de ancho y sin figuras. Si falta una, el cuarto sale sin foto.
- Los nombres largos llevan un guion opcional (`\u00AD`) en su texto `short`, para partirse bien en móviles.
- Es HTML con botones normales, no parte del 3D, así que funciona con teclado y lector de pantalla.

**Cajón**

![El cajón abierto al pie del cuarto](images/es/drawer.webp)

- Sirve para llevar figuras de un cuarto a otro. **No tiene límite**: enseña ocho por página, en una fila o en dos si la pantalla es estrecha. Lo último guardado sale primero.
- Se abre solo al levantar una figura, y con su tirador o con `C`. Sigue abierto al cambiar de cuarto.
- Para guardar: arrastrar la figura al cajón, tocarla y pulsar «Guardar», o `G` con el teclado. Con **Guardado rápido**, un botón del cajón, basta con tocar cada figura (`Intro` con el teclado); se apaga al cerrar el cajón.
- Para sacar: tocarla y sale aquí, arrastrarla a su sitio, o «Sacar todas». Un cuarto admite 30 figuras; las que no caben se quedan en el cajón.
- Con una figura en la mano, pararse sobre el botón del mapa lo despliega, y se puede soltar en cualquier cuarto abierto. En la calle no se pueden dejar.
- Las figuras vuelan en 3D hasta detrás del frente del cajón y salen de ahí (`putAway` y `expectFrom` en `HouseEngine`). Sus fotos caen en la casilla o suben desde ella, y las demás hacen sitio (`ui/drawerMotion.ts`). Con las animaciones reducidas nada de esto se mueve.
- **Teclas:** cada botón enseña la suya en un `<kbd>`, `Esc` incluido, y el ajuste «Mostrar las teclas» de Opciones (`ui/useKeyHints.ts`) las oculta todas desde `<html data-keys>`. Viene encendido; sin ratón ni teclado, como en los móviles, no sale. Las teclas funcionan aunque estén ocultas. Un botón nuevo registra la suya con `ui/useShortcuts.ts`, la misma en todos los idiomas, la dibuja con `ui/LetterKey.tsx` y la anuncia con `useKeyName` (`ui/useSingleKeys.ts`). Así desaparece todo al apagar «Atajos de una tecla», que no afecta a las flechas, `Intro`, `Esc`, `Alt` ni a las teclas de las figuras.
- **Mover tocando** es una opción apagada de serie, para quien no puede arrastrar: un toque coge y otro deja (`tapped` en `engine/input/PointerInput.ts`). Sus botones están en `ui/TapControls.tsx`, y el telescopio añade los suyos. Todo lo que se haga arrastrando necesita también un botón o un toque.
- Lo que ya se ve («… ya está en el tejado») solo se dice a los lectores de pantalla (`confirm`). En Opciones se puede pedir también por escrito. Lo que hay que saber, como que no cabe nadie más, sale siempre (`announce`).
- Los botones están pegados a los bordes y no se mueven al abrir el cajón: la tira de la derecha acaba donde llega el cajón abierto (`--house-tray`). Al pasar por ella, una luz se desliza de un botón a otro y cambia de color (`ui/RoomTools.tsx`). La acción principal se desvanece mientras el plano o el cajón están abiertos.
- Al abrir un paquete, un botón lleva al cuarto de la figura nueva hasta que se entra en él (`newcomer` en `pages/House.tsx`). Los logros esperan a que se cierren el plano y el cajón.
- Los mensajes de estado salen bajo el nombre del cuarto (`ui/RoomStatus.tsx`). Abajo solo quedan los que explican un botón.
- El motor no sabe nada del cajón: avisa de lo que se lleva y se suelta (`onCarry`, `onDrop`), y la página decide. Lo que acepta figuras lleva `data-drop` en el HTML.

## Entregas

Hay **una sola forma de recibir figuras**: un camión deja un paquete en la puerta de casa.

| Cuándo acaba la espera | Qué se ve |
|---|---|
| Con la página delante | La vista sale a la calle, llega el camión, una pierna saca el paquete de una patada, rebota en el felpudo y el camión se va |
| Con la página cerrada o en segundo plano | El paquete ya está en la puerta |

![El camión llega, suelta el paquete y la figura sale de la caja](images/es/delivery.webp)

- **Aviso:** mientras el paquete espera, el minimapa muestra un bocadillo rojo con una exclamación sobre el exterior. En el móvil sale también en el botón del mapa. El botón principal pasa a ser «Ir a por el paquete», con la caja dando saltitos (`ui/ParcelButton.tsx`).
- **Abrirlo:** se despega la cinta arrastrando, o manteniendo pulsado el botón. La caja se aplasta como un muelle y lanza la figura hacia arriba, se cierra para recogerla encima y la figura entra en casa. Dobla la esquina antes de que se cierre la puerta, para que no se la vea desaparecer. Va al último cuarto en el que estuviste o, si está lleno, a otro abierto.
- **Saltar:** las dos escenas tienen un botón «Saltar» arriba a la derecha (`ui/SkipButton.tsx`), que también responde a `Esc`. Mientras se despega la cinta, `Esc` deja el paquete cerrado y el botón lo abre. Todo ocurre igual, pero de golpe, a oscuras y sin sonido (`skipScene` en el motor y `skip` en `tweens.ts`), así que una escena nueva se puede saltar si se mueve con `tweens`.
- **Al exterior solo se sale desde el mapa** o con el botón del paquete. La puerta de la calle solo sirve para entrar (`WAY_IN` en `plan.ts`).
- **El exterior no guarda figuras.** Sus ventanas se encienden a medida que se abren cuartos.
- Si llevas una figura en la mano, el camión espera a que la sueltes. Con las animaciones reducidas no hay camión: aparece el paquete, y al abrirlo la figura sale ya encima de la caja.

```mermaid
sequenceDiagram
    participant G as useGift
    participant D as useDelivery
    participant C as Calle
    participant P as Persona
    G->>D: Han pasado dos horas
    D->>C: Que venga el camión
    C->>P: Paquete en la puerta
    P->>C: Despega la cinta
    C->>G: ¿Qué figura hay dentro?
    G->>G: La elige y la guarda
    C->>P: La figura sale y entra en casa
    G->>G: Empieza otra espera
```

Cómo se reparte el código:

- `src/logic/useGift.ts`: la espera de dos horas, la elección y el guardado.
- `ui/useDelivery.ts`: decide si viene el camión o si el paquete ya está.
- `rooms/outside/delivery.ts`: la llegada del camión y el orden de la apertura. No sabe nada de esperas ni de guardado.
- `rooms/outside/unboxing.ts`: cómo sale la figura de la caja y cómo entra en casa.

La figura se elige al empezar a abrir y queda apuntada en `pendingGift`: salir o recargar no repite el sorteo. Se guarda en cuanto el paquete se abre, **antes** de la animación, así que cerrar la pestaña a mitad no la pierde.

### Luces según la colección

Una lámpara con `litAt` no funciona hasta tener esas figuras. Se cambia en el `index.ts` de cada cuarto.

| Luz | Figuras |
|---|---|
| Estantería del dormitorio | 1 |
| Neón del mando | 3 |
| Estantería pequeña del dormitorio | 5 |
| Baldas izquierdas de la cocina | 8 |
| Balda derecha de la cocina | 11 |

## El telescopio

| Cielo | Bloc |
|---|---|
| ![Saturno en el centro de la lente](images/es/telescope.webp) | ![La hoja de una constelación en el bloc](images/es/notebook.webp) |

- Está en el dormitorio, asomado a la ventana (`rooms/bedroom/telescope.ts`).
- Al tocarlo, la cámara va hasta el ocular y se abre una pantalla de la página encima del cuarto, que se para mientras tanto (`openScreen` en `LiveRoom`). El cielo es un dibujo 2D: siempre es una noche despejada.
- Está en `src/house/telescope/`. `Eyepiece` mueve la vista y nota lo que hay en el centro, `SkyPainter` dibuja y `SkyInput` recoge ratón, dedos y teclado. Los dibujos de planetas (`globes`) y de objetos lejanos (`portraits`) se pintan punto a punto, a ratos (`sprites`), para no parar el cielo. Las estrellas débiles que salen al acercarse las calcula `deepField` sobre la marcha. Los botones son `src/house/ui/Telescope.tsx`. `TelescopeLoader.tsx` lo descarga la primera vez que se usa: nada más de la casa debe importarlo, o volvería a cargarse siempre.
- El bloc está en `src/house/notebook/`. `Notebook` es lo escrito y los botones, `PageTurner` pasa las hojas, `Leaf` es la hoja que se dobla en el aire, y `sketch` y `Pencil` hacen los dibujos a lápiz a partir de los mismos datos del cielo.
- **Los nombres aparecen poco a poco** al acercarse a algo y llevarlo hacia el centro de la lente, y se desvanecen igual al alejarse. Solo los de lo ya descubierto (`nameShowing` en `Eyepiece`).
- **Para añadir una constelación**, una entrada en `constellations.ts` con sus estrellas y sus líneas. **Para un astro**, una en `bodies.ts`. **Para un objeto lejano**, una en `wonders.ts`, su dibujo en `portraits.ts` y su boceto a lápiz en `notebook/wonderSketches.ts`. En los tres casos, su nombre, su nota y su pista van en `src/i18n/locales/sights.es.ts` y `sights.en.ts`, y sus apuntes en `notes.es.ts` y `notes.en.ts`; lo impreso de la página derecha, sus datos y unas líneas, en `details.es.ts` y `details.en.ts`, y sus enlaces a Wikipedia y la NASA en `notebook/links.ts`; si faltan, no compila. Lo demás sale solo: se descubre, se guarda y entra en el cuaderno.
- Las constelaciones y los objetos lejanos están en su sitio aproximado. Lo que se mueve (planetas, el cometa, el asteroide y la sonda) está en sitios fijos, no en los de esa noche. Las pistas describen esos sitios: si algo se cambia de lugar, hay que revisar su pista.

## El espejo del baño

![El espejo empañado, con una palabra escrita](images/es/mirror.webp)

- Está en `rooms/bathroom/mirror.ts` y sus piezas en `rooms/bathroom/glass/`: `mistedGlass` pinta el cristal y el vaho, `reflection` lo que se refleja, `handwriting` compara lo escrito y `apparition` lleva los tiempos de la escena.
- **Vaho:** depende de cuántos grifos hay abiertos entre bañera, lavabo y ducha. Con uno se empaña un poco; con dos ya se puede escribir.
- Al tocarlo, la cámara se acerca y la página solo recoge el dedo (`ui/MirrorScreen.tsx`): se dibuja en el cristal del propio cuarto, que sigue vivo. Con teclado, un botón escribe «BOO».
- **Sonido:** tocar el cristal da un golpecito, y arrastrar un roce que sigue la velocidad del dedo (`glassTap` y `glassRub` en `engine/sound.ts`). El roce solo suena si hay vaho para escribir.
- **La palabra** no se lee: se compara la forma de los trazos, así que vale cualquier idioma o garabato. Hace falta dejar un hueco entre una y otra.
- **La escena** solo ocurre de noche, con el sol puesto en el cielo de la casa. La sombra se ve tres segundos.
- **Destellos:** nunca más de tres por segundo, por seguridad con la epilepsia. Con las animaciones reducidas la luz baja y sube sin parpadear.
- `room.power` es la corriente que llega a todas las lámparas del cuarto, de 0 a 1.

## El cielo

![La calle de día, al atardecer, con nieve y con tormenta](images/es/sky.webp)

- La calle sigue la hora: noche, amanecer, día y atardecer. De día, la farola y las ventanas se apagan.
- **Dentro**, lo que se ve por las ventanas y la luz que entra siguen el mismo cielo: dormitorio, cocina, garaje, invernadero y desván. Las lámparas no cambian, y los truenos suenan más bajos.
- **Lo que se tira por el tejado** cae hasta la calle y vuelve a los pocos segundos. Lo activa `drop` en los límites del cuarto (`RoomBounds`): los metros que hay hasta abajo. Sin él, lo que se sale vuelve al momento.
- **En el tejado** el cielo es el mismo, con sol, lluvia y nieve. La guirnalda se enciende al anochecer. De día los fuegos llevan colores menos brillantes.
- **Sin permiso:** la hora es la del dispositivo y el clima, el del juego: despejado de día y lluvia de noche.
- **Con permiso:** el sol y el clima son los de la zona de la persona. Climas: despejado, nublado, niebla, lluvia, nieve y tormenta, cada uno con su fuerza.
- **La ubicación nunca se pide al entrar.** El botón está en Opciones (`ui/WeatherOptions.tsx`); al pulsarlo, se explica qué se envía, a quién y qué se guarda, y solo al aceptar pregunta el navegador. Se quita desde el mismo botón. En otra visita se vuelve a usar solo si el navegador no va a preguntar de nuevo.
- La ubicación se redondea a un decimal (unos 10 km), se envía a Open-Meteo y se olvida al cerrar la página.
- **Open-Meteo** no pide clave. Es gratis solo para uso no comercial (sin anuncios ni suscripciones) y exige su enlace: está en Opciones, junto al botón.
- Los relámpagos son lentos y tenues, y con las animaciones reducidas no salen: solo se oye el trueno.
- Solo hay una luz con sombras cada vez: el sol o la farola (`castShadowsFrom`). La calle gasta 50 órdenes, y 59 con nieve.
- **El cartel** (`rooms/outside/sign.ts`) guarda el «Acerca de». Al tocarlo, la cámara se acerca y la página lo muestra con el mismo aspecto (`ui/AboutSign.tsx`). A diferencia del telescopio, la calle sigue viva detrás.
- Para probar cualquier cielo, el panel «Pruebas» tiene sol, clima y fuerza.

## Fiestas

La casa se adorna sola en Año Nuevo Chino, Carnaval, San Patricio, Pascua, Halloween y Navidad. Se apaga en Opciones.

![La fachada en cada fiesta](images/es/festivities.webp)

- **Las fechas** están en `state/festivities.ts`, con el reloj del dispositivo. Pascua y Carnaval se calculan. Año Nuevo Chino es una tabla escrita a mano hasta 2040: después hay que ampliarla.
- **Si coinciden dos,** manda la más cercana. Si caen el mismo día, una viste la fachada y la otra, los cuartos.
- **Un cuarto solo sabe qué fiesta es** (`room.festivity`), no cuándo. Si cambia con la casa abierta, el cuarto se vuelve a montar con todo en su sitio (`redress`).
- **Dentro, solo paredes y muebles.** El suelo es de las figuras. Cada cuarto da sus sitios libres a `decorations`, y una de sus puertas lleva `isFestive`.
- **Las piezas** están en `objects/festive/`. `Trimmings` las junta con el acabado de la madera, así que se dibujan con los muebles: un cuarto gasta como mucho cuatro órdenes más. Las bombillas brillan, pero no iluminan.
- El panel «Pruebas» tiene un botón para cada fiesta.

## Datos guardados

Además de la colección, la casa guarda estas claves de `src/storageKeys.ts`:

| Clave | Contenido |
|---|---|
| `housePlacements` | Cuarto (o `drawer`, el cajón), posición y giro de cada figura, por `amiiboId` |
| `houseVisited` | Puertas que ya abriste, para no repetir la animación |
| `houseWeather` | Que la persona aceptó y el último tiempo recibido. Nunca la ubicación |
| `houseQuality` | La calidad gráfica elegida |
| `houseFestivities` | Si la casa se adorna en las fiestas |
| `houseWrittenMoves` | Si se avisa por escrito al mover figuras |
| `houseSingleKeys` | Si funcionan los atajos de una tecla |
| `houseTapMoves` | Si las figuras se mueven tocando |
| `houseMuted` | Si el sonido está silenciado |
| `houseDiscoveries` | Lo descubierto con el telescopio |
| `pendingGift` | La figura que hay dentro del paquete aún sin abrir |
| `houseAchievements` | Logros conseguidos y progreso |
| `houseRecord` | Tus tres mejores puntuaciones del minijuego |

- Qué cuartos están abiertos **no se guarda**: se calcula con el número de figuras.
- Las figuras que vivían en un cuarto que ahora está cerrado pierden su sitio, para que no se queden donde nadie llega.
- Las figuras sin sitio guardado aparecen en el dormitorio y, si está lleno, en el siguiente cuarto que se visite. Si no queda sitio en ninguno, no se ven hasta que se abra otro.
- Al importar o borrar la colección, la página se recarga: puede que el cuarto en el que se estaba ya no esté abierto. Si el navegador no deja guardar, al importar no se recarga, o se perdería lo importado.

## Añadir una habitación

1. Crear `rooms/<cuarto>/` con `index.ts`, `ambience.ts` y un archivo por objeto.
2. Reutilizar lo de `objects/`. Si un objeto sirve en dos cuartos, pasarlo a esa carpeta.
3. Añadir el cuarto a `plan.ts` y a `rooms/index.ts`, y sus puertas en los dos lados.
4. Escribir los textos en `es.ts` y `en.ts`.
5. Añadir su foto para el mapa en `ui/rooms/<cuarto>.webp`.
6. Encender su ventana en la fachada, si da a la calle.
7. Apuntar el cambio en `versions.json`, en una línea.

Las puertas van en la pared del fondo y necesitan un hueco libre de 2,1. La del lavadero es una trampilla (`rooms/garage/trapdoor.ts`).

Está terminada cuando:

- Tiene un objeto estrella y al menos tres más que responden al tocarlos, también con teclado.
- Caben 24 figuras y se pueden colocar, lanzar e intercambiar.
- No pasa de 120 órdenes de dibujo, 80 000 triángulos, 9 luces (una con sombra) y 40 objetos con física. El panel «Pruebas» avisa.
- Las figuras se ven con sus colores: ninguna luz las quema.
- Se ha visto en ordenador, en móvil vertical y horizontal, y con animaciones reducidas.

## Rendimiento

- Solo hay una habitación activa, y cada una se descarga al acercarse a ella.
- La sombra se recalcula solo si algo se mueve, así que todo objeto suelto debe acabar parándose.
- `engine/quality.ts` elige entre calidad alta, media y baja. Las habitaciones no saben en cuál están. En Opciones se puede fijar una (`ui/useQuality.ts`): entonces ya no baja sola, salvo si el navegador pierde el 3D.
- `engine/graphics.ts` nota si el navegador dibuja sin la tarjeta gráfica. Entonces la casa empieza en calidad baja y un aviso (`ui/GraphicsHelp.tsx`) explica cómo activarla, una vez por visita. También está en «Opciones».
- La cocina, el garaje y el salón están en el límite de órdenes de dibujo: lo que se añada debe compensarse.
- **Falta probarla en un teléfono real.**

En pantallas pequeñas, cada cuarto declara paradas para el deslizamiento, y todo lo que se arrastra, gira o agita tiene también un botón.

## Qué tocar para cada cambio

| Quiero… | Edito |
|---|---|
| Cambiar cuándo se abre un cuarto | `plan.ts` |
| Mover o quitar un mueble | `rooms/<cuarto>/index.ts` |
| Cambiar cómo reacciona un objeto | `rooms/<cuarto>/<objeto>.ts` |
| Cambiar todas las ventanas | `objects/window.ts` |
| Cambiar los colores de cada hora o clima | `objects/weather/mood.ts` |
| Abrir un cuarto al aire libre | `weather` y `openAir` los primeros en `objects`, y después `skyline`, `rain` y `snow` |
| Poner una ventana en un cuarto | `weather` el primero en `objects`, `skyGlass` detrás del hueco y `followDaylight` en sus luces |
| Cambiar qué tiempo hace sin permiso, o el servicio | `state/weather.ts` |
| Cambiar las fechas de una fiesta | `state/festivities.ts` |
| Cambiar los adornos de un cuarto, o de la fachada | `decorations` en su `index.ts`, o `rooms/outside/festiveFront.ts` |
| Cambiar el mapa o el cajón | `ui/Minimap.tsx`, `ui/Drawer.tsx`, `ui/drawerMotion.ts` y `styles/house.css` |
| Cambiar qué pasa al mudar o guardar una figura | `ui/useMoving.ts` |
| Cambiar cómo se lanzan las figuras | `engine/figures/` |
| Ajustar el rendimiento en móviles | `engine/quality.ts` |
| Cambiar las opciones o los créditos | `ui/Options.tsx` y `styles/house-options.css` |
| Cambiar el camión, el paquete o la animación | `rooms/outside/` |
| Añadir un cuarto | Una línea en `plan.ts`, su puerta, su carpeta, una línea en `rooms/index.ts` y sus textos en español e inglés |

TypeScript avisa si un cuarto del plano no tiene carpeta o textos.
