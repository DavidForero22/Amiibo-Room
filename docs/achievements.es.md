# Logros de la casa

⬅️ [Volver al README](../README.es.md)

🌐 [English](achievements.md) | Español

Logros secretos de las habitaciones: hasta conseguirlos, el jugador solo ve su dificultad y el lugar donde se desbloquean. Qué hace cada objeto está en [rooms.es.md](rooms.es.md).

**100 logros** ya integrados en el juego y 12 ideas a futuro con figuras concretas, sin programar. Cada uno es un sello de colección, y el menú es el pliego donde se reúnen. Al conseguir uno, sale en una tira de sellos en la esquina inferior derecha.

**Propuesta inicial de los iconos:** etiquetas de [caja de cerillas](mockups/matchbox-achievements.es.html). Al final se hicieron como sellos.

## Cómo funciona

![El pliego de logros, con los conseguidos impresos y los demás en blanco](images/es/achievements.webp)

- **Menú:** el botón «Logros» abre un pliego con 100 sellos. Al pasar el cursor por uno sale su nombre y cómo se consigue; al pulsarlo, se arranca de la hoja para verlo en grande. De los bloqueados solo se dicen la dificultad y el lugar.
- **Orden:** por nombre, fecha, dificultad o ubicación, en los dos sentidos. Por nombre y por fecha, los bloqueados van al final. De entrada salen primero los más recientes.
- **Filtros:** por dificultad y por ubicación. El platino no tiene filtro, porque es uno solo.
- **Guardado:** en el navegador, con la fecha y el progreso de los que cuentan veces. Van en la copia que se exporta. Borrar la colección no los borra; «Borrar todo», sí.
- **Pruebas:** el panel de pruebas (Ctrl + Alt + P) puede conseguir uno, conseguirlos todos o quitarlos todos. Tras usarlo, también con sus figuras, los logros se ven pero no se guardan: al recargar vuelven los tuyos.

### Dónde está cada cosa

| Qué | Archivo |
|---|---|
| Lista, rareza y cuántas veces hace falta | `src/house/achievements/catalogue.ts` |
| Nombres y descripciones | `src/i18n/locales/achievements.es.ts` y `achievements.en.ts` |
| Los que pueden salir en cualquier cuarto | `src/house/achievements/everywhere.ts` |
| Los de un cuarto | El propio objeto o `achievements.ts` en la carpeta del cuarto |
| Los de la casa (días, mudanzas, puertas) | `src/house/ui/useHouseAchievements.ts` |
| Sellos | Los dibujos, por cuartos, en `src/house/achievements/stamps/`; el sello, en `stamp.ts` y las piezas comunes en `ink.ts` |
| Menú | `src/house/ui/Achievements.tsx` y sus piezas en `src/house/ui/stampSheet/`, con `src/styles/house-stamp-sheet.css` |
| Aviso | `src/house/ui/AchievementNotice.tsx` y sus piezas en `src/house/ui/achievementStrip/`, con `src/styles/house-achievements.css` |

Para añadir uno: ponlo en el catálogo, escribe sus textos en los dos idiomas, dibuja su sello, llama a `room.achieve("id")` donde ocurra y ejecuta `npm run stamps`.

### Los sellos

![Un sello en grande, con su dificultad, su lugar y su fecha](images/es/stamp.webp)

- **Conseguido:** el sello enseña su dibujo. El color del marco y las estrellas dicen la rareza: una estrella para bronce, dos para plata, tres para oro y cuatro para platino.
- **Bloqueado:** el sello está sin imprimir. Solo se ven su número y sus estrellas.
- **Dibujos:** formas planas sobre un papel de 100 × 112, con solo cuatro tintas por cuarto (oscura, papel y dos propias), definidas en `stamps/index.ts`. Las figuras que salen no son ningún personaje concreto.
- **Acabado:** parecen impresos en una imprenta vieja. Cada tinta va por separado y algo descolocada, y encima van las motas (`specks.webp`) y el papel gastado (`age.webp`), giradas de un sello a otro para que no se repitan. Lo pone `stamp.ts`, así que un dibujo nuevo ya sale gastado.
- **Número:** sale del orden del catálogo, así que uno nuevo en medio cambia los siguientes. «Platino de juguete» es siempre el 100. Ya no queda ningún número libre: para añadir otro logro hay que subir `TOTAL` en el catálogo o quitar uno.
- **Ya impresos:** el menú no dibuja los sellos al momento, porque con muchos se atasca: usa las imágenes de `stamps/printed/`, una por logro, y así solo se descargan los conseguidos. **Hay que rehacerlas con `npm run stamps` al añadir, cambiar o reordenar logros;** usa Edge o Chrome. El aviso usa las mismas; el sello en grande sí se dibuja al momento.

### El aviso

![La tira que sale al conseguir un logro](images/es/notice.webp)

- **Tira:** entra por la derecha y se queda quieta unos segundos, más cuanto más difícil es el logro. Con el cursor encima no se va. Al pulsarla, se va antes: sus sellos vuelan igual.
- **Varios a la vez:** entran juntos, hasta tres.
- **Poco a poco:** si llega otro con la tira en pantalla, se recoge y vuelve a salir con el nuevo pegado. Con el cuarto, el más antiguo deja sitio.
- **Al irse:** cada sello se arranca y vuela hasta el botón «Logros», que rebota. Si el botón no está a la vista (con el mapa abierto o en el telescopio), la tira se va con sus sellos.
- **Sin perder ninguno:** si algo la quita antes de que dé tiempo a leerla, como un juego, ese logro vuelve a salir después.
- **Sonido:** de dibujos animados, a la vez que cada movimiento. Al salir, un corcho y un xilófono con una nota más por estrella; al volar, un silbato; y al llegar, un muelle con dos rebotes. Si llegan seguidos, cada uno suena un tono más agudo que el anterior, hasta el quinto; la racha se corta a los 10 segundos sin ninguno. Están en `engine/sound.ts` (`achievement`, `stampFlight` y `stampLanding`) y se apagan con el botón «Sonido».
- **Con las animaciones reducidas:** aparece y desaparece sin vuelos, y solo suena un toque suave al irse.

### Cómo se han interpretado

- **Descartados** por ser casi imposibles: «Efecto dominó», «Terremoto» y «Centrifugado sísmico», porque la peana de las figuras pesa tanto que casi nunca caen varias a la vez, y «Encestada», porque la lata nunca queda de pie al lanzarla. «Aterrizaje perfecto» y «Castillo de naipes», por lo contrario: salían casi solos.
- **Sin accidentes:** «Ordenar» y las figuras que llegan ocupan solas los sitios libres, como la cisterna, el sofá o el capó. Los logros de colocar figuras solo cuentan las que alguien ha dejado ahí con la mano (`placedByHand`); al ordenar o volver a entrar en el cuarto hay que colocarlas otra vez.
- **Señal desconocida** pide ver diez segundos de la emisión, que dura el minuto de las 3:33 según el reloj del ordenador, todas las noches. Es un guiño a la televisión de Animal Crossing.
- **Dos horas después…** solo cuenta con la pestaña a la vista. Una pausa de hasta cinco minutos o recargar no cortan la cuenta; con una más larga, o al cerrar la pestaña, empieza de cero (`state/sitting.ts`).
- **Goliat** pide más de 2000 puntos, que son unos tres minutos sin un fallo. La cifra está en `rooms/arcade/rooftopScores.ts`.
- **Fiesta en la azotea** no vale con los cohetes que dan la bienvenida al subir: hay que lanzarlos.
- **Huracán de vapor** vale si la figura se cae o si sale de la encimera.
- **Que se haga la luz** se consigue cuarto a cuarto: hay que haber visto encendidas todas las lámparas de cada uno, no todas a la vez.
- **Te estás haciendo mayor** cuenta los cuartos de dentro, así que llega con el salón.
- **Nómada** cuenta también el cuarto del que sale la figura la primera vez.
- **Sesión de cine** cuenta cada película cuando se ha visto entera con la televisión encendida, aunque sea en varios ratos de la misma visita al salón. Las ya vistas se guardan.
- **Mudanza** vale por una puerta, por el mapa o con el cajón.

## Toda la casa

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| Primer contacto | Toca una figura y descubre su nombre. | Bronce |
| Pirámide | Apila cuatro figuras, una encima de otra. | Oro |
| Aquí no ha pasado nada | Sacude el cuarto y ordénalo antes de que pasen tres segundos. | Bronce |
| Mudanza | Envía una figura a vivir a otro cuarto. | Bronce |
| Nómada | Muda una misma figura (soltándola en las puertas) hasta que haya vivido en cinco cuartos distintos. | Plata |
| Lleno total | Junta 30 figuras en un mismo cuarto. | Plata |
| Una gran familia | Llena un cuarto con diez figuras o más, todas de la misma saga. | Plata |
| Espejito, espejito | Junta dos versiones del mismo personaje, una al lado de la otra. | Plata |
| Electricista | Enciende o apaga una luz 50 veces. | Plata |
| Que se haga la luz | Activa todas las luces de la casa. | Oro |
| Toc, toc | Toca una puerta que todavía está cerrada. | Bronce |
| Te estás haciendo mayor | Abre tu quinta habitación. | Bronce |
| La casa es tuya | Entra en todas las habitaciones. | Oro |
| Rincón favorito | Vuelve a entrar en la casa siete días distintos. | Plata |
| Noctámbulo | Juega entre las 3 y las 4 de la madrugada. | Plata |
| Dos horas después… | Pasa dos horas seguidas en la casa. | Plata |
| Platino de juguete | Consigue todos los demás logros. | Platino |

## Exterior

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| Correo urgente | Abre tu primer paquete. | Bronce |
| He visto el camión | Estate en la calle cuando llegue el reparto. | Plata |
| Cliente habitual | Abre 50 paquetes. | Plata |
| Bandera arriba | Sube y baja la bandera del buzón cinco veces seguidas. | Bronce |
| Primer balonazo | Lanza la pelota contra una ventana encendida. | Plata |
| Todos en casa | Ve la fachada con todas sus ventanas iluminadas. | Plata |
| Fuera de casa | Intenta dejar una figura a vivir en la calle. | Bronce |

## Dormitorio

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| Fuerte de cojines | Apila los tres cojines uno sobre otro. | Plata |
| Fiesta de pijamas | Acuesta tres figuras sobre los cojines. | Plata |
| Astrónomo | Descubre tres astros con el telescopio, entre la luna y los planetas. | Plata |
| Medio cielo | Descubre la mitad de lo que se ve por el telescopio. | Plata |
| El cielo entero | Descubre todo lo que se ve por el telescopio. | Oro |

## Cocina

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| Desayuno sorpresa | Coloca una figura en la tostadora. | Bronce |
| Desayuno completo | Sirve tres tostadas en la mesa, junto a una naranja y la taza. | Plata |
| Lluvia de pan | Haz 20 tostadas. | Plata |
| Astronauta | Que tres figuras distintas salgan disparadas de la tostadora y aterricen de pie. | Oro |
| Mente fría | Cierra la nevera con una figura dentro. | Bronce |
| Era glacial | Encierra cinco figuras en la nevera. | Plata |
| Plato giratorio | Mete una figura en el microondas. | Bronce |
| Ding | Deja que el microondas avise 10 veces. | Bronce |
| Huracán de vapor | Pon una figura ante la tetera y tírala con el vapor. | Plata |
| Fuga de agua | Vete de la cocina y del baño dejando el grifo abierto. | Bronce |
| Cocinero jefe | Ten a la vez funcionando tostadora, microondas y tetera. | Plata |

## Baño

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| Al agua, patos | Mete tú el patito en la bañera y llénala. | Bronce |
| Jacuzzi | Mete cuatro figuras a la vez en la bañera llena. | Plata |
| Barco a la deriva | Pon una figura de pie sobre un rollo de papel que flota. | Oro |
| Valiente | Sienta tú una figura en la cisterna y tira de la cadena. | Bronce |
| Papel a mano | Deja un rollo de papel sobre la tapa del váter y tira de la cadena. | Oro |
| Sauna | Con la bañera y el grifo abiertos, dibuja en el vaho del espejo. | Plata |
| A tu derecha | Escribe de noche la misma palabra tres veces en el vaho del espejo del baño. | Oro |

## Lavadero

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| Ciclo delicado | Dale una vuelta a una figura en la lavadora. | Bronce |
| Colada a dúo | Lavadora y secadora girando a la vez, cada una con una figura. | Plata |
| Triple | Encesta los tres pares de calcetines lanzándolos. | Plata |
| Escondite | Mete una figura en el cesto de la ropa. | Bronce |
| Plancha perfecta | Coloca tú una figura ante el vapor de la plancha. | Bronce |

## Salón

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| Vals | Pon el disco azul. | Bronce |
| Melómano | Escucha los tres discos. | Plata |
| Disco humano | Sube una figura al tocadiscos. | Bronce |
| Pista de baile | Saca a cinco figuras al suelo del salón y pon música. | Plata |
| Muelles | Sienta tú a tres figuras en el sofá y lánzalas a la vez. | Plata |
| Calor de hogar | Coloca tú tres figuras en la repisa y aviva el fuego. | Bronce |
| Demasiado cerca | Lanza un cojín contra la chimenea con el fuego avivado. | Plata |
| Sesión de cine | Mira enteras las cuatro películas de la televisión del salón. | Plata |
| Señal desconocida | Pilla la emisión de las 3:33 en la televisión del salón. | Oro |

## Sala recreativa

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| Primera ficha | Juega a «Tejados». | Bronce |
| Saltarín | Consigue 100 puntos en «Tejados». | Bronce |
| Rey de los tejados | Consigue 500 puntos en «Tejados». | Oro |
| Goliat | Supera el récord de David en «Tejados». | Oro |
| Fuera de servicio | Toca diez veces la máquina averiada, por si acaso. | Bronce |
| Gol | Marca cinco goles en el futbolín. | Bronce |
| Portero humano | Coloca una figura en el campo del futbolín. | Bronce |
| Gramola completa | Escucha las tres canciones de la gramola. | Bronce |
| Banda sonora | Juega a «Tejados» con la gramola sonando. | Plata |

## Garaje

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| Asiento eyectable | Sube tú dos figuras al capó y ábrelo. | Plata |
| Luz de luna | Sube la persiana y apaga todas las demás luces. | Plata |
| Sintonía fina | Escucha las tres emisoras de la radio. | Plata |
| Vuelta a la pila | Devuelve el neumático suelto encima de la pila. | Plata |
| Péndulo | Enciende y apaga la bombilla cinco veces seguidas, hasta que baile. | Oro |

## Invernadero

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| Primavera | Riega hasta que las plantas florezcan. | Bronce |
| Jardinero constante | Haz florecer las plantas cinco veces. | Plata |
| Luces vivas | Suelta las luciérnagas con todas las lámparas apagadas. | Bronce |
| Maceta voladora | Lanza un cactus lejos y que caiga de pie. | Oro |
| Bosque animado | Coloca cinco figuras entre las macetas, bajo su luz. | Plata |

## Biblioteca

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| Vuelta al mundo | Haz girar el globo a toda velocidad. | Bronce |
| Ratón de biblioteca | Manda la escalera de un extremo al otro diez veces. | Bronce |
| Sala de lectura | Sienta cinco figuras en la biblioteca con solo la lámpara del escritorio encendida. | Plata |
| El saber ocupa lugar | Coloca una figura en lo alto de la estantería. | Plata |

## Cuarto oscuro

El cuarto es secreto: la pista debe ser «???» hasta que se entre por primera vez.

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| Pasadizo | Tira del libro rojo y descubre lo que esconde. | Plata |
| Primera foto | Revela una fotografía. | Bronce |
| Álbum de familia | Ten cuatro fotos de figuras distintas colgadas. | Plata |
| Retrato del favorito | Revela la foto de una figura marcada como favorita. | Plata |
| Contraluz | Usa la ampliadora con la luz blanca encendida. | Bronce |

## Desván

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| ¿Qué habrá dentro? | Abre el baúl. | Bronce |
| Síndrome de Diógenes | Saca 30 trastos del baúl. | Plata |
| Bailarina | Abre la caja de música. | Bronce |
| Jefe de estación | Deja tres figuras dentro del óvalo y haz que el tren las rodee. | Oro |
| Paso a nivel | Deja una figura de pie en la vía y que la atropelle el tren. | Plata |
| Vecina de arriba | Haz bajar a la araña tres veces. | Bronce |

## Tejado

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| En la cima | Llega al tejado. | Oro |
| Gran final | Lanza fuegos artificiales diez veces. | Plata |
| Señal lejana | Capta la emisora de la antena con la guirnalda encendida. | Bronce |
| Fiesta en la azotea | Reúne diez figuras en el tejado, enciende la guirnalda y lanza fuegos artificiales. | Oro |
| Pájaro sin alas | Lanza una figura fuera del tejado. | Bronce |

## Figuras especiales (a futuro)

Por ahora son solo ideas para más adelante: falta pensar cómo integrarlas mejor. No cuentan en el total ni para «Platino de juguete».

| Logro | Cómo se consigue | Figura | Rareza |
|---|---|---|---|
| Fontanero de verdad | Mete a un Mario en la bañera o sube a uno a la cisterna. | Cualquier Mario | Plata |
| ¡A comer! | Deja a un Kirby dentro de la nevera. | Cualquier Kirby | Plata |
| Es peligroso ir solo | Pon juntos a un Link y a una Zelda junto a la chimenea. | Link y Zelda | Plata |
| Negocio familiar | Junta a Tom Nook con Timmy y Tommy en el mismo cuarto. | Tom Nook y Timmy & Tommy | Oro |
| Cambio de tinta | Mete a un Inkling u Octoling en la lavadora. | Inkling u Octoling | Plata |
| Impactrueno | Con Pikachu en un cuarto a oscuras, enciende una luz. | Pikachu | Plata |
| Canción de cuna | Con Jigglypuff en el salón, pon el vals. | Jigglypuff | Plata |
| Armadura espacial | Lanza a una Samus desde la tostadora. | Cualquier Samus | Plata |
| El rey del castillo | Sube a un Bowser a la repisa de la chimenea. | Cualquier Bowser | Plata |
| Hora de la siesta K.K. | K.K. Slider junto a la gramola sonando. | K.K. Slider | Oro |
| Banda completa | Reúne a cinco figuras de Animal Crossing en el invernadero. | Saga Animal Crossing | Oro |
| Gran premio | Mario en el coche, con Luigi en el capó. | Mario y Luigi | Oro |
