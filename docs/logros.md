# Logros de la casa

Logros secretos de las habitaciones: hasta conseguirlos, el jugador solo ve su dificultad y el lugar donde se desbloquean. Qué hace cada objeto está en [habitaciones.md](habitaciones.md).

**98 logros** ya integrados en el juego y 12 ideas a futuro con figuras concretas, sin programar. Cada uno es un sello de colección, y el menú es el pliego donde se reúnen. Al conseguir uno, sale en una tira de sellos en la esquina inferior derecha.

**Propuesta inicial de los iconos:** etiquetas de [caja de cerillas](mockups/logros-cerillas.html). Al final se hicieron como sellos.

## Cómo funciona

- **Menú:** el botón «Logros» abre un pliego con 100 sellos. Al pasar el cursor por uno sale su nombre y cómo se consigue; al pulsarlo, se arranca de la hoja para verlo en grande. De los bloqueados solo se dicen la dificultad y el lugar.
- **Orden:** por nombre, fecha, dificultad o ubicación, en los dos sentidos. Por nombre y por fecha, los bloqueados van al final. De entrada salen primero los más recientes.
- **Filtros:** por dificultad y por ubicación. El platino no tiene filtro, porque es uno solo.
- **Guardado:** en el navegador, con la fecha y el progreso de los que cuentan veces. No forma parte de la exportación de la colección, y borrar la colección no los borra.
- **Pruebas:** al usar figuras del panel de desarrollo, los logros se ven pero no se guardan hasta recargar.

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

- **Conseguido:** el sello enseña su dibujo. El color del marco y las estrellas dicen la rareza: una estrella para bronce, dos para plata, tres para oro y cuatro para platino.
- **Bloqueado:** el sello está sin imprimir. Solo se ven su número y sus estrellas.
- **Dibujos:** formas planas sobre un papel de 100 × 112, con solo cuatro tintas por cuarto (oscura, papel y dos propias), definidas en `stamps/index.ts`. Las figuras que salen no son ningún personaje concreto.
- **Acabado:** parecen impresos en una imprenta vieja. Cada tinta va por separado y algo descolocada, y encima van las motas (`specks.webp`) y el papel gastado (`age.webp`), giradas de un sello a otro para que no se repitan. Lo pone `stamp.ts`, así que un dibujo nuevo ya sale gastado.
- **Número:** sale del orden del catálogo, así que uno nuevo en medio cambia los siguientes. «Platino de juguete» es siempre el 100; los números libres antes de él (98 y 99) son huecos para logros futuros.
- **La hoja:** el menú no dibuja los sellos uno a uno, porque con muchos se atasca: usa `stamps/sheet.webp`, con todos ya impresos. **Hay que rehacerla con `npm run stamps` al añadir, cambiar o reordenar logros;** usa Edge o Chrome. El aviso usa la misma hoja; el sello en grande sí se dibuja al momento.

### El aviso

- **Tira:** entra por la derecha y se queda quieta unos segundos, más cuanto más difícil es el logro. Con el cursor encima no se va. Al pulsarla se abre el menú, y se puede cerrar con la X.
- **Varios a la vez:** entran juntos, hasta tres.
- **Poco a poco:** si llega otro con la tira en pantalla, se recoge y vuelve a salir con el nuevo pegado. Con el cuarto, el más antiguo deja sitio.
- **Al irse:** cada sello se arranca y vuela hasta el botón «Logros», que rebota. Si el botón no está a la vista (con el plano abierto o en el telescopio), la tira se va con sus sellos.
- **Sin perder ninguno:** si algo la quita antes de que dé tiempo a leerla, como un juego, ese logro vuelve a salir después.
- **Con las animaciones reducidas:** aparece y desaparece sin vuelos.

### Cómo se han interpretado

- **Descartados** por ser casi imposibles: «Efecto dominó», «Terremoto» y «Centrifugado sísmico», porque la peana de las figuras pesa tanto que casi nunca caen varias a la vez, y «Encestada», porque la lata nunca queda de pie al lanzarla. «Aterrizaje perfecto», por lo contrario: salía casi siempre.
- **Huracán de vapor** vale si la figura se cae o si sale de la encimera.
- **Que se haga la luz** se consigue cuarto a cuarto: hay que haber visto encendidas todas las lámparas de cada uno, no todas a la vez.
- **Te estás haciendo mayor** cuenta los cuartos de dentro, así que llega con el salón.
- **Nómada** cuenta también el cuarto del que sale la figura la primera vez.
- **Última partida** pide sacar antes los cartuchos, porque empiezan junto a la televisión.
- **Mudanza** vale por una puerta, por el plano o con el cajón.

## Toda la casa

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| Primer contacto | Toca una figura y descubre su nombre. | Bronce |
| Castillo de naipes | Consigue que una figura quede de pie sobre la cabeza de otra. | Oro |
| Pirámide | Apila tres figuras, una encima de otra. | Oro |
| Aquí no ha pasado nada | Sacude el cuarto y ordénalo justo después. | Bronce |
| Mudanza | Envía una figura a vivir a otro cuarto. | Bronce |
| Nómada | Muda una misma figura (soltándola en las puertas) hasta que haya vivido en cinco cuartos distintos. | Plata |
| Lleno total | Junta 30 figuras en un mismo cuarto. | Plata |
| Una gran familia | Reúne diez figuras de la misma saga en un cuarto. | Plata |
| Espejito, espejito | Junta dos versiones del mismo personaje, una al lado de la otra. | Plata |
| Electricista | Enciende o apaga una luz 50 veces. | Plata |
| Que se haga la luz | Activa todas las luces de la casa. | Oro |
| Toc, toc | Toca una puerta que todavía está cerrada. | Bronce |
| Te estás haciendo mayor | Abre tu quinta habitación. | Bronce |
| La casa es tuya | Entra en todas las habitaciones. | Oro |
| Rincón favorito | Vuelve a entrar en la casa siete días distintos. | Plata |
| Noctámbulo | Juega entre las 3 y las 4 de la madrugada. | Plata |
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
| Última partida | Mete los cuatro cartuchos junto a la televisión encendida. | Plata |
| Fuerte de cojines | Apila los tres cojines uno sobre otro. | Plata |
| Fiesta de pijamas | Acuesta tres figuras sobre los cojines. | Plata |

## Cocina

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| Desayuno sorpresa | Coloca una figura en la tostadora. | Bronce |
| Desayuno completo | Ten a la vez tres tostadas, una naranja y la taza en la mesa. | Plata |
| Lluvia de pan | Haz 20 tostadas. | Plata |
| Astronauta | Que una figura salga disparada de la tostadora y aterrice de pie. | Oro |
| Cabeza fría | Cierra la nevera con una figura dentro. | Bronce |
| Era glacial | Encierra cinco figuras en la nevera. | Plata |
| Plato giratorio | Mete una figura en el microondas. | Bronce |
| Ding | Deja que el microondas avise 10 veces. | Bronce |
| Huracán de vapor | Tira una figura con el vapor de la tetera. | Plata |
| Fuga de agua | Deja el grifo abierto y cambia de cuarto. | Bronce |
| Cocinero jefe | Ten a la vez funcionando tostadora, microondas y tetera. | Plata |

## Baño

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| Al agua, patos | Pon el patito a flotar en la bañera llena. | Bronce |
| Jacuzzi | Mete cuatro figuras a la vez en la bañera llena. | Plata |
| Barco a la deriva | Pon una figura de pie sobre un rollo de papel que flota. | Oro |
| Valiente | Sienta una figura en la cisterna y tira de la cadena. | Bronce |
| Papel a mano | Deja un rollo de papel sobre la tapa del váter y tira de la cadena. | Oro |
| Sauna | Abre la bañera, el grifo y empaña el espejo a la vez. | Plata |

## Lavadero

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| Ciclo delicado | Dale una vuelta a una figura en la lavadora. | Bronce |
| Colada a dúo | Lavadora y secadora girando a la vez, cada una con una figura. | Plata |
| Triple | Encesta los tres pares de calcetines lanzándolos. | Plata |
| Escondite | Mete una figura en el cesto de la ropa. | Bronce |
| Plancha perfecta | Deja una figura ante el vapor de la plancha. | Bronce |

## Salón

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| Vals | Pon el disco azul. | Bronce |
| Melómano | Escucha los tres discos. | Plata |
| Disco humano | Sube una figura al tocadiscos. | Bronce |
| Pista de baile | Pon música con ocho figuras o más en el salón. | Plata |
| Muelles | Lanza a tres figuras a la vez desde el sofá. | Plata |
| Calor de hogar | Coloca tres figuras en la repisa y aviva el fuego. | Bronce |
| Demasiado cerca | Lanza un cojín contra la chimenea con el fuego avivado. | Plata |

## Sala recreativa

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| Primera ficha | Juega a «Tejados». | Bronce |
| Saltarín | Consigue 100 puntos en «Tejados». | Bronce |
| Rey de los tejados | Consigue 500 puntos en «Tejados». | Oro |
| Cazaestrellas | Recoge 10 estrellas en una partida. | Plata |
| Fuera de servicio | Toca diez veces la máquina averiada, por si acaso. | Bronce |
| Gol | Marca un gol en el futbolín. | Bronce |
| Portero humano | Coloca una figura en el campo del futbolín. | Bronce |
| Gramola completa | Escucha las tres canciones de la gramola. | Bronce |
| Banda sonora | Juega a «Tejados» con la gramola sonando. | Plata |

## Garaje

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| Asiento eyectable | Abre el capó con dos figuras encima. | Plata |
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
| Maceta voladora | Lanza un cactus y que caiga de pie. | Oro |
| Bosque animado | Ten diez figuras entre las plantas bajo la luz de las macetas. | Plata |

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
| Contraluz | Usa la ampliadora con la luz blanca apagada. | Bronce |

## Desván

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| ¿Qué habrá dentro? | Abre el baúl. | Bronce |
| Síndrome de Diógenes | Ten seis trastos fuera del baúl a la vez. | Plata |
| Bailarina | Abre la caja de música. | Bronce |
| Jefe de estación | Deja una figura dentro del óvalo y haz que el tren la rodee. | Oro |
| Paso a nivel | Deja una figura de pie en la vía mientras pasa el tren. | Plata |
| Vecina de arriba | Haz bajar a la araña tres veces. | Bronce |

## Tejado

| Logro | Cómo se consigue | Rareza |
|---|---|---|
| En la cima | Llega al tejado. | Oro |
| Astrónomo | Descubre tres astros con el telescopio, entre la luna y los planetas. | Plata |
| Constelación perdida | Encuentra la constelación con forma de mando. | Plata |
| El cielo entero | Descubre todo lo que se ve por el telescopio. | Oro |
| Gran final | Lanza fuegos artificiales diez veces. | Plata |
| Señal lejana | Capta la emisora de la antena con la guirnalda encendida. | Bronce |
| Fiesta en la azotea | Reúne diez figuras en el tejado y enciende la guirnalda. | Oro |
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
