# Habitaciones de la casa

⬅️ [Volver al README](../README.es.md)

🌐 [English](rooms.md) | Español

Qué hay en cada habitación, cuándo se abre y qué hace cada objeto al tocarlo. Para saber cómo está hecha la casa por dentro, los requisitos de cada cuarto y el rendimiento, ver [house.es.md](house.es.md).

## Plano

```
                 ┌─────────────────────────────────────────┐
                 │              TEJADO (todas)             │
                 └──────────┬───────────────────┬──────────┘
                            │    DESVÁN (205)   │
      ┌─────────────┬───────┴─────┬─────────────┼─────────────┐
      │ C. OSCURO   │ BIBLIOTECA  │ DORMITORIO  │    BAÑO     │
      │   (165)     │   (130)     │ (al empezar)│    (14)     │
      ├─────────────┼─────────────┼─────────────┼─────────────┼──────────────┐
      │ INVERNADERO │   SALÓN     │   COCINA    │   GARAJE    │   EXTERIOR   │
      │   (100)     │    (38)     │    (6)      │    (24)     │ (al empezar) │
      ├─────────────┴─────────────┼─────────────┴─────────────┴──────────────┘
      │   SALA RECREATIVA (75)    │      LAVADERO (55)        │
      └───────────────────────────┴───────────────────────────┘
```

Las puertas unen los cuartos así:

```mermaid
flowchart LR
    calle[Exterior] -->|solo entrar| dormitorio[Dormitorio]
    dormitorio --- cocina[Cocina] & bano[Baño] & biblioteca[Biblioteca]
    cocina --- salon[Salón] & garaje[Garaje]
    garaje ---|trampilla| lavadero[Lavadero] --- recreativa[Sala recreativa]
    salon --- invernadero[Invernadero]
    biblioteca -.-|libro rojo| oscuro[Cuarto oscuro]
    biblioteca --- desvan[Desván] --- tejado[Tejado]
```

## Desbloqueo

Una habitación se abre al llegar a cierto número de figuras en toda la colección, estén en el cuarto que estén.

| Figuras | Habitación | Planta | Se entra desde |
|---|---|---|---|
| 0 | [Dormitorio](#dormitorio) | Primera | Es el cuarto inicial |
| 0 | [Exterior](#exterior) | Baja | Solo desde el mapa |
| 6 | [Cocina](#cocina) | Baja | Dormitorio |
| 14 | [Baño](#baño) | Primera | Dormitorio |
| 24 | [Garaje](#garaje) | Baja | Cocina |
| 38 | [Salón](#salón) | Baja | Cocina |
| 55 | [Lavadero](#lavadero) | Sótano | Garaje, por una trampilla en el suelo |
| 75 | [Sala recreativa](#sala-recreativa) | Sótano | Lavadero |
| 100 | [Invernadero](#invernadero) | Baja | Salón |
| 130 | [Biblioteca](#biblioteca) | Primera | Dormitorio |
| 165 | [Cuarto oscuro](#cuarto-oscuro) (secreto) | Primera | Biblioteca, por el libro rojo |
| 205 | [Desván](#desván) | Segunda | Biblioteca |
| Todas | [Tejado](#tejado) | Tejado | Desván |

- **Puerta cerrada:** al tocarla, dice cuántas figuras faltan. La siguiente que se va a abrir lleva bombillas que se encienden según te acercas.
- **Cuarto oscuro:** no sale en el mapa ni se anuncia hasta que entras por primera vez.
- **Tejado:** pide el catálogo completo, que hoy son 260 figuras. Si ya has entrado y salen figuras nuevas, sigue abierto.
- **Luces:** algunas empiezan apagadas y funcionan al conseguir unas figuras más. En las tablas aparecen como «desde N figuras».

## Lo que se puede hacer en todas

- **Figuras:** se arrastran para colocarlas, se sueltan en movimiento para lanzarlas y encima de otra para cambiarlas de sitio. Si se mantienen más de un segundo sobre otra, el círculo se pone verde y se quedan de pie en su cabeza. Sobre un cojín se tumban. Al tocar una, da un salto y enseña su nombre.
- **Mudanza:** al soltar una figura sobre una puerta abierta, se va a vivir al otro cuarto. Caben 30 por habitación, y en el exterior no vive ninguna.
- **Objetos sueltos:** se cogen y se lanzan igual que las figuras. Al tocarlos, saltan.
- **Teclado:** los objetos y las puertas son también botones, y las figuras se mueven con las flechas.
- **Fiestas:** en seis fechas del año, las paredes y los muebles se adornan. El suelo queda libre.
- **Botones:** «Ordenar» coloca las figuras por saga, «Sacudir» sacude el cuarto, «Sonido» lo activa o lo silencia, «Logros» abre el [pliego de logros](achievements.es.md) y «Opciones», el idioma, las animaciones, la calidad gráfica, el tiempo de tu zona, los adornos de fiesta y los datos.

## Dormitorio

«Cuarto a medianoche» · desde el principio

![El dormitorio, con el neón del mando y el telescopio](images/es/room-bedroom.webp)

| Objeto | Qué hace |
|---|---|
| Telescopio | Se mira por él y se recorre el cielo libremente, también de día o con nubes. Hay 18 constelaciones, siete planetas, la luna y 14 objetos lejanos (galaxias, nebulosas, un agujero negro, un cuásar, un púlsar, un cometa, la Voyager 1…) por descubrir: se dejan en el centro de la lente un momento, y a todo lo que no sea una constelación hay que acercarse, a lo más pequeño mucho. Al descubrir algo suenan unas campanas y una pluma lo anota en una esquina. Lo encontrado queda en un bloc de anillas, con los apuntes a mano de cada hallazgo y su fecha, y al lado sus datos, unas líneas y enlaces para seguir leyendo (en pantallas estrechas, en dos hojas); el índice cuenta cuántos van y lo que falta es una hoja con una interrogación y una pista de dónde buscar. Las hojas se pasan tirando de ellas, con los botones o con las flechas |
| Neón del mando | Se enciende y se apaga (desde 3 figuras) |
| Luz de la estantería grande | Se enciende y se apaga (desde 1 figura) |
| Luz de la estantería pequeña | Se enciende y se apaga (desde 5 figuras) |
| Lámpara de pie | Se enciende y se apaga |

**Sueltos:** tres cojines y una lata.
**Pasos:** puertas a la cocina, el baño y la biblioteca.

## Exterior

«Delante de casa» · desde el principio

![La fachada de la casa, con el buzón y el cartel](images/es/room-outside.webp)

| Objeto | Qué hace |
|---|---|
| Paquete | Se abre para conseguir una figura. El camión deja uno cada dos horas |
| Buzón | Sube o baja la bandera, que se levanta sola cuando hay paquete |
| Farola | Se enciende y se apaga |
| Cartel | La cámara se acerca y se lee el «Acerca de», con los créditos y las licencias |

**Cielo:** sigue la hora del día. Con permiso, también el clima real de la zona. De día se apagan la farola y las ventanas.
**Sueltos:** una pelota.
**Pasos:** se sale con el mapa, y se vuelve también por la puerta de la casa, al dormitorio.
**Ventanas:** se iluminan al abrirse el dormitorio, la cocina, el baño, el salón y la biblioteca.

## Cocina

«Cocina de madrugada» · 6 figuras

![La cocina, con la nevera y la encimera](images/es/room-kitchen.webp)

| Objeto | Qué hace |
|---|---|
| Nevera | Se abre y se cierra. Dentro caben figuras |
| Tostadora | Lanza una tostada. **Con una figura encima**, la lanza a ella |
| Microondas | Funciona y avisa al terminar. **Con una figura**, la hace girar en miniatura en su plato |
| Tetera | Hierve, silba y su vapor empuja lo que tiene delante |
| Grifo | Deja correr el agua |
| Lámpara de la mesa | Se enciende y se apaga |
| Luz de las baldas de la izquierda | Se enciende y se apaga (desde 8 figuras) |
| Luz de la balda de la derecha | Se enciende y se apaga (desde 11 figuras) |

**Sueltos:** dos naranjas, una manzana, una taza y las tostadas que salgan.
**Pasos:** puertas al dormitorio, el salón y el garaje.
**Decoración:** el reloj de pared marca la hora real, con segundero.

## Baño

«Baño con vapor» · 14 figuras

![El baño, con la bañera y el espejo](images/es/room-bathroom.webp)

| Objeto | Qué hace |
|---|---|
| Bañera | Se llena de agua y espuma, o se vacía. Lo que haya dentro flota |
| Ducha | Echa agua sobre la bañera |
| Espejo | Se empaña más con cada grifo abierto (bañera, lavabo y ducha). Al tocarlo te acercas, y con dos grifos ya se puede escribir en el vaho. De noche, escribir tres veces la misma palabra tiene consecuencias |
| Cisterna | Tira de la cadena y hace temblar la tapa. Encima cabe una figura |
| Grifo del lavabo | Deja correr el agua |
| Lámpara del techo | Se enciende y se apaga |
| Luz de las baldas de la bañera | Se enciende y se apaga (desde 17 figuras) |
| Luz de las baldas pequeñas | Se enciende y se apaga (desde 20 figuras) |

**Sueltos:** un patito de goma y dos rollos de papel.
**Pasos:** puerta al dormitorio.

## Garaje

«Garaje de noche» · 24 figuras

![El garaje, con el coche y la trampilla del lavadero](images/es/room-garage.webp)

| Objeto | Qué hace |
|---|---|
| Claxon del coche | Pita, da un destello con los faros y hace saltar a quien esté encima |
| Capó | Se abre de golpe, lanza a las figuras que tenga y enseña el motor tosiendo |
| Faros | Se encienden y se apagan |
| Persiana | Sube o baja. Abierta, deja entrar la luz de la luna |
| Herramientas | Suenan una tras otra, como una escala musical |
| Radio | Busca una emisora o se apaga. Tiene tres |
| Neumáticos | El que está suelto sale rodando |
| Bombilla | Se enciende o se apaga y se balancea, con sus sombras |
| Luz de la balda de las herramientas | Se enciende y se apaga (desde 27 figuras) |
| Luz de la estantería | Se enciende y se apaga (desde 31 figuras) |

**Sueltos:** un neumático.
**Pasos:** puerta a la cocina y trampilla al lavadero.

## Salón

«Salón junto al fuego» · 38 figuras

![El salón, con la chimenea y la televisión](images/es/room-living-room.webp)

| Objeto | Qué hace |
|---|---|
| Tocadiscos | Pone o para la música, y las figuras saltan a su ritmo. **Con una figura encima**, le da una vuelta |
| Discos | Tres para elegir: el rojo es bossa nova; el azul, vals; y el amarillo, boogie |
| Chimenea | Aviva el fuego y saltan chispas. En la repisa caben tres figuras |
| Sofá | Lanza por el aire a quien esté sentado |
| Reloj de péndulo | Da las horas. Marca la hora real |
| Cuadro | Se balancea en su clavo |
| Lámpara de techo | Se enciende y se apaga |
| Televisión | Se enciende y se apaga. Muestra la hora. **Con una cinta**, se la traga, se enciende sola y pone su película en bucle. A las 3:33 de la madrugada, durante un minuto, sale otra cosa; después sigue la cinta |
| Botón rojo de la televisión | Lanza la cinta fuera con fuerza |
| Luz de las baldas de los discos | Se enciende y se apaga (desde 41 figuras) |
| Luz de la balda de la televisión | Se enciende y se apaga (desde 45 figuras) |

**Sueltos:** dos cojines y cuatro cintas.

![La televisión con una de las películas](images/es/television.webp)

| Cinta | Qué se ve |
|---|---|
| El pato que surgió de la bañera | Un patito de goma gigante contra el ejército |
| El Duelo | Dos pistoleros a las cinco en punto. Cada vez cae uno, al azar |
| Gimnasia en casa | Cuatro ejercicios, y una alumna a la que no le sale ninguno |
| El puente del grillo | Dos espadachines y un solo corte |

Las películas están en `rooms/livingRoom/films/`: se dibujan en el momento y su sonido se compone al meter la cinta, sin vídeos ni audios que descargar. Para añadir una basta con otro archivo como `duel.ts` y una línea en `films/index.ts`: su cinta sale sola.

**Pasos:** puertas a la cocina y al invernadero.

## Lavadero

«Lavadero del sótano» · 55 figuras

![El lavadero, con las máquinas y la ropa tendida](images/es/room-laundry.webp)

| Objeto | Qué hace |
|---|---|
| Lavadora | Lava y, al centrifugar, sacude lo que tiene cerca. **Con una figura**, le da una vuelta en el tambor |
| Secadora | Gira y suelta vapor. **Con una figura**, también le da una vuelta |
| Ropa tendida | Se mueve con una ráfaga de aire |
| Plancha | Suelta un golpe de vapor |
| Cesto de la ropa | Los calcetines saltan fuera. Si ya están todos fuera, vuelven |
| Calentador | Las tuberías golpean y la aguja se dispara |
| Tubo fluorescente | Se enciende y se apaga |
| Luz de las baldas de las máquinas | Se enciende y se apaga (desde 58 figuras) |
| Luz de la estantería | Se enciende y se apaga (desde 62 figuras) |

**Sueltos:** tres pares de calcetines.
**Pasos:** puertas al garaje y a la sala recreativa.

## Sala recreativa

«Recreativos del sótano» · 75 figuras

![La sala recreativa, con las máquinas, la gramola y el futbolín](images/es/room-arcade.webp)

| Objeto | Qué hace |
|---|---|
| Máquina recreativa | Abre «Tejados», un minijuego de saltar chimeneas y agacharse bajo la ropa tendida, con música y, en la propia pantalla de la máquina, una tabla de récords donde salen los tuyos |
| Máquina averiada | La imagen salta y chisporrotea, pero no se puede jugar |
| Gramola | Pone una canción o la para. Cada vez suena la siguiente de tres |
| Futbolín | Las barras giran y golpean la bola. Un gol toca la campana |
| Letrero de neón | Se enciende y se apaga |
| Lámpara del futbolín | Se enciende y se apaga |
| Luz de las baldas del banco | Se enciende y se apaga (desde 78 figuras) |
| Luz de la estantería | Se enciende y se apaga (desde 82 figuras) |

![«Tejados», el minijuego de la máquina recreativa](images/es/minigame.webp)

**Sueltos:** la bola del futbolín.
**Pasos:** puerta al lavadero.

## Invernadero

«Invernadero bajo la lluvia» · 100 figuras

![El invernadero, con las luciérnagas sueltas](images/es/room-greenhouse.webp)

| Objeto | Qué hace |
|---|---|
| Regadera | Riega las plantas de la mesa una a una. Al tercer riego florecen y al cuarto vuelven a empezar |
| Tarro de luciérnagas | Las suelta por el cuarto o las recoge |
| Ventilador de techo | Gira y mueve las hojas |
| Plantas colgantes | Se balancean todas |
| Luz sobre las macetas | Se enciende y se apaga (desde 104 figuras) |

**Sueltos:** dos macetas con cactus.
**Pasos:** puerta al salón.

## Biblioteca

«Biblioteca a media luz» · 130 figuras

![La biblioteca, con su escalera y el globo](images/es/room-library.webp)

| Objeto | Qué hace |
|---|---|
| Librería pequeña | Se sacude un poco |
| Libro rojo | Uno más entre los de la librería pequeña, en la fila de arriba. Con 165 figuras abre el paso al cuarto oscuro. Antes suena hueco y dice cuántas faltan. Nada avisa de que ya se puede abrir |
| Escalera de los libros | Rueda hasta el otro extremo de la estantería |
| Globo terráqueo | Gira hasta que se cansa |
| Lámpara del escritorio | Se enciende y se apaga |
| Lámpara del techo | Se enciende y se apaga |
| Luz de la estantería | Se enciende y se apaga (desde 134 figuras) |

**Pasos:** puertas al dormitorio y al desván, y pasadizo al cuarto oscuro.

## Cuarto oscuro

«Cuarto oscuro» · 165 figuras · secreto

![El cuarto oscuro, con la luz roja y las fotos colgadas](images/es/room-darkroom.webp)

| Objeto | Qué hace |
|---|---|
| Cubetas de revelado | Revelan una foto de una de las figuras del cuarto y la cuelgan en la cuerda. Antes se apaga la luz blanca |
| Cuerda con fotos | Las fotos se balancean. Hay sitio para cuatro: la nueva sustituye a la más antigua |
| Ampliadora | El cabezal baja, cuenta tres segundos y vuelve a subir |
| Luz blanca | Se enciende y se apaga. La roja está siempre encendida |
| Luz sobre las cubetas | Se enciende y se apaga |
| Luz de la estantería | Se enciende y se apaga |

**Pasos:** puerta a la biblioteca.

## Desván

«Desván de los trastos» · 205 figuras

![El desván, con el baúl y el tren](images/es/room-attic.webp)

| Objeto | Qué hace |
|---|---|
| Baúl | Saltan dos cosas de otros cuartos cada vez. Hay seis fuera como máximo; las más antiguas vuelven dentro |
| Caja de música | Se abre y la bailarina gira, o se cierra |
| Tren de juguete | Da dos vueltas a la vía y atropella lo que encuentre en ella |
| Telaraña | La araña baja a mirar y vuelve a subir |
| Lámpara del techo | Se enciende y se apaga |
| Luz de la estantería | Se enciende y se apaga (desde 209 figuras) |
| Luz sobre las cajas | Se enciende y se apaga (desde 213 figuras) |

**Sueltos:** lo que salga del baúl (patitos, cartuchos, un cojín y una lata).
**Pasos:** puertas a la biblioteca y al tejado.

## Tejado

«Tejado sobre la ciudad» · todas las figuras

![El tejado de noche, con fuegos artificiales](images/es/room-roof.webp)

| Objeto | Qué hace |
|---|---|
| Fuegos artificiales | Lanza cohetes. También saltan solos al subir con la colección completa |
| Antena | Tiembla y capta una emisora lejana |
| Chimenea | Tose humo |
| Veleta | Da vueltas |
| Guirnalda de luces | Se enciende y se apaga. Al anochecer se enciende sola |

**Cielo:** sigue la hora y el clima, como la calle.

**Pasos:** puerta al desván.

## Dónde se cambia

- **Figuras, plantas y puertas:** `src/house/plan.ts`.
- **Objetos de cada cuarto y desde cuándo funcionan sus luces (`litAt`):** `src/house/rooms/<cuarto>/index.ts`.
- **Nombres:** `house` en `src/i18n/locales/es.ts` y `en.ts`.
