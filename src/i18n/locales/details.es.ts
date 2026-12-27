/** The data sheet of each thing in the sky, for house.telescope.details and house.telescope.facts. */
export const facts = {
	brightest: "Estrella más brillante",
	rank: "Puesto por tamaño",
	best: "Mejor mes",
	listed: "Anotada por",
	diameter: "Diámetro",
	sun: "Distancia al Sol",
	year: "Su año",
	moons: "Lunas",
	earth: "Distancia a la Tierra",
	orbit: "Vuelta a la Tierra",
	visited: "Visitada",
	kind: "Qué es",
	distance: "Distancia",
	across: "De lado a lado",
	stars: "Estrellas",
	age: "Edad",
	mass: "Masa",
	travel: "Su luz ha viajado",
	turn: "Destella",
	seen: "Se vio",
	speed: "Velocidad",
	closest: "Más cerca del Sol",
	orbits: "Dónde está",
	length: "Largo",
	launched: "Salió",
	far: "A qué distancia",
};

const details = {
	orion: {
		about: "Para los griegos era un cazador gigante. Rigel, su pie, es una supergigante azul; Betelgeuse, su hombro, una supergigante roja que algún día estallará.",
		facts: { brightest: "Rigel", rank: "26.ª de 88", best: "Enero", listed: "Ptolomeo, siglo II" },
	},
	bigDipper: {
		about: "En mitad del mango está Mizar, con otra estrella más débil al lado, Alcor. Distinguirlas servía como prueba de buena vista.",
		facts: { brightest: "Alioth", rank: "3.ª de 88", best: "Abril", listed: "Ptolomeo, siglo II" },
	},
	littleDipper: {
		about: "La estrella Polar es en realidad un sistema de varias estrellas, y la principal es una supergigante amarilla. Hoy queda a menos de un grado del polo norte del cielo.",
		facts: { brightest: "Polaris", rank: "56.ª de 88", best: "Junio", listed: "Ptolomeo, siglo II" },
	},
	cassiopeia: {
		about: "Casiopea fue una reina que presumió de ser más bella que las ninfas del mar. Aquí apareció en 1572 la supernova que estudió Tycho Brahe.",
		facts: { brightest: "Schedar", rank: "25.ª de 88", best: "Noviembre", listed: "Ptolomeo, siglo II" },
	},
	cygnus: {
		about: "Deneb está a más de mil años luz y aun así es de las estrellas más brillantes, así que tiene que ser enorme. Aquí está también Cygnus X-1, uno de los primeros agujeros negros identificados.",
		facts: { brightest: "Deneb", rank: "16.ª de 88", best: "Septiembre", listed: "Ptolomeo, siglo II" },
	},
	lyra: {
		about: "Era el instrumento de Orfeo. Entre dos de sus estrellas está la Nebulosa del Anillo, los restos de una estrella que soltó sus capas.",
		facts: { brightest: "Vega", rank: "52.ª de 88", best: "Agosto", listed: "Ptolomeo, siglo II" },
	},
	aquila: {
		about: "Era el águila que llevaba los rayos de Zeus. Altair da una vuelta sobre sí misma en unas nueve horas; el Sol tarda casi un mes.",
		facts: { brightest: "Altair", rank: "22.ª de 88", best: "Agosto", listed: "Ptolomeo, siglo II" },
	},
	scorpius: {
		about: "Antares es una supergigante roja: puesta donde está el Sol, llegaría más allá de la órbita de Marte. Junto a la cola se ven a simple vista dos cúmulos, M6 y M7.",
		facts: { brightest: "Antares", rank: "33.ª de 88", best: "Julio", listed: "Ptolomeo, siglo II" },
	},
	leo: {
		about: "Es el león de Nemea, al que venció Hércules. Régulo queda casi en el camino del Sol, la Luna y los planetas, así que a veces la Luna la tapa.",
		facts: { brightest: "Regulus", rank: "12.ª de 88", best: "Abril", listed: "Ptolomeo, siglo II" },
	},
	gemini: {
		about: "Cástor y Pólux eran hermanos gemelos. Pólux, la más brillante, tiene al menos un planeta girando a su alrededor.",
		facts: { brightest: "Pollux", rank: "30.ª de 88", best: "Febrero", listed: "Ptolomeo, siglo II" },
	},
	taurus: {
		about: "El Toro guarda dos cúmulos famosos, las Híades y las Pléyades. También la Nebulosa del Cangrejo, lo que queda de una estrella que se vio estallar en 1054.",
		facts: { brightest: "Aldebaran", rank: "17.ª de 88", best: "Enero", listed: "Ptolomeo, siglo II" },
	},
	canisMajor: {
		about: "Sirio tiene una compañera diminuta, una enana blanca del tamaño de la Tierra. En el antiguo Egipto, verla salir al amanecer anunciaba la crecida del Nilo.",
		facts: { brightest: "Sirius", rank: "43.ª de 88", best: "Febrero", listed: "Ptolomeo, siglo II" },
	},
	southernCross: {
		about: "Es la más pequeña de las 88 constelaciones. A su lado hay una mancha oscura, el Saco de Carbón: una nube de polvo que tapa las estrellas de detrás.",
		facts: { brightest: "Acrux", rank: "88.ª de 88", best: "Mayo", listed: "Navegantes, siglo XVI" },
	},
	pegasus: {
		about: "Pegaso nació de la sangre de Medusa. En 1995 se descubrió aquí 51 Pegasi b, el primer planeta hallado alrededor de una estrella como el Sol.",
		facts: { brightest: "Enif", rank: "7.ª de 88", best: "Octubre", listed: "Ptolomeo, siglo II" },
	},
	bootes: {
		about: "Arturo es la estrella más brillante de la mitad norte del cielo. Es una gigante naranja que ya ha gastado el hidrógeno de su centro.",
		facts: { brightest: "Arcturus", rank: "13.ª de 88", best: "Junio", listed: "Ptolomeo, siglo II" },
	},
	virgo: {
		about: "La Espiga son en realidad dos estrellas muy juntas que dan una vuelta una alrededor de la otra cada cuatro días. En Virgo está M87, la del primer agujero negro fotografiado.",
		facts: { brightest: "Spica", rank: "2.ª de 88", best: "Mayo", listed: "Ptolomeo, siglo II" },
	},
	sagittarius: {
		about: "Es un centauro arquero. En esta dirección, escondido tras el polvo, está Sagitario A*, el agujero negro del centro de la Vía Láctea.",
		facts: { brightest: "Kaus Australis", rank: "15.ª de 88", best: "Agosto", listed: "Ptolomeo, siglo II" },
	},
	centaurus: {
		about: "Aquí está Omega Centauri, el mayor cúmulo globular de la Vía Láctea: millones de estrellas que a simple vista parecen una sola.",
		facts: { brightest: "Alpha Centauri", rank: "9.ª de 88", best: "Mayo", listed: "Ptolomeo, siglo II" },
	},
	moon: {
		about: "Lo más probable es que naciera cuando un cuerpo del tamaño de Marte chocó con la Tierra joven. Sus manchas oscuras son llanuras de lava ya fría. Doce personas han caminado por ella.",
		facts: { diameter: "3.474 km", earth: "384.400 km", orbit: "27,3 días", visited: "1969 a 1972" },
	},
	mercury: {
		about: "Casi no tiene atmósfera, así que no guarda el calor. En el fondo de algunos cráteres cercanos a los polos, donde nunca da el Sol, hay hielo.",
		facts: { diameter: "4.879 km", sun: "58 millones de km", year: "88 días", moons: "Ninguna" },
	},
	venus: {
		about: "Está cubierto de nubes de ácido sulfúrico y su aire pesa unas 90 veces más que el nuestro. Gira al revés que casi todos los planetas.",
		facts: { diameter: "12.104 km", sun: "108 millones de km", year: "225 días", moons: "Ninguna" },
	},
	mars: {
		about: "Es rojo por el óxido de hierro de su suelo. Tiene casquetes de hielo en los polos y cauces secos por los que hace mucho corrió agua.",
		facts: { diameter: "6.779 km", sun: "228 millones de km", year: "687 días", moons: "2" },
	},
	jupiter: {
		about: "Pesa más del doble que todos los demás planetas juntos. Sus cuatro lunas mayores se ven con unos prismáticos: Galileo las descubrió en 1610.",
		facts: { diameter: "139.800 km", sun: "778 millones de km", year: "11,9 años", moons: "Más de 100" },
	},
	saturn: {
		about: "Sus anillos miden cientos de miles de kilómetros de lado a lado, pero casi nunca pasan de unas decenas de metros de grosor. Su luna Titán tiene lagos de metano.",
		facts: { diameter: "116.500 km", sun: "1.434 millones de km", year: "29,4 años", moons: "Más de 250" },
	},
	uranus: {
		about: "Lo descubrió William Herschel en 1781: fue el primer planeta encontrado con un telescopio. El metano le da su color azul verdoso.",
		facts: { diameter: "50.700 km", sun: "2.871 millones de km", year: "84 años", moons: "29" },
	},
	neptune: {
		about: "Solo una nave lo ha visitado, la Voyager 2, en 1989. Su luna Tritón gira al revés y lanza géiseres de nitrógeno.",
		facts: { diameter: "49.200 km", sun: "4.500 millones de km", year: "165 años", moons: "16" },
	},
	andromeda: {
		about: "Es lo más lejano que se ve a simple vista en un cielo oscuro. Dentro de unos miles de millones de años puede que choque con la Vía Láctea.",
		facts: { kind: "Galaxia espiral", distance: "2,5 millones de años luz", across: "Unos 150.000 años luz", stars: "Cerca de un billón" },
	},
	magellanicCloud: {
		about: "Parece un jirón suelto de la Vía Láctea. Lleva el nombre de Magallanes porque su expedición la anotó, aunque los pueblos del sur la conocían desde mucho antes.",
		facts: { kind: "Galaxia enana", distance: "163.000 años luz", across: "Unos 30.000 años luz" },
	},
	orionNebula: {
		about: "Es la gran cuna de estrellas más cercana. El telescopio Hubble vio allí discos de gas y polvo alrededor de estrellas recién nacidas, donde pueden formarse planetas.",
		facts: { kind: "Nebulosa donde nacen estrellas", distance: "Unos 1.300 años luz", across: "Unos 25 años luz" },
	},
	helix: {
		about: "Las nebulosas planetarias no tienen nada que ver con planetas: se llaman así porque en los primeros telescopios se veían redondas como ellos. En el centro queda una enana blanca.",
		facts: { kind: "Nebulosa planetaria", distance: "Unos 650 años luz", across: "Casi 6 años luz" },
	},
	butterfly: {
		about: "Sus alas son gas lanzado a más de 900.000 km por hora. Un disco de polvo aprieta la salida por el medio y por eso se abre hacia dos lados.",
		facts: { kind: "Nebulosa planetaria", distance: "Unos 3.400 años luz", across: "Más de 3 años luz" },
	},
	pleiades: {
		about: "El polvo azul que las rodea no es el que las vio nacer, sino una nube que están cruzando y que iluminan. Se cree que salen en el disco de Nebra, de hace más de 3.500 años.",
		facts: { kind: "Cúmulo abierto", distance: "444 años luz", across: "Unos 40 años luz", age: "Unos 125 millones de años" },
	},
	blackHole: {
		about: "Está en el centro de la galaxia M87, que lanza desde ahí un chorro de materia de miles de años luz. La foto la hizo el Event Horizon Telescope uniendo radiotelescopios de todo el planeta.",
		facts: { kind: "Agujero negro supermasivo", distance: "53 millones de años luz", mass: "6.500 millones de soles" },
	},
	ton618: {
		about: "Un cuásar es el centro de una galaxia donde el gas se pone al rojo vivo antes de caer en un agujero negro. El de TON 618 es de los mayores que se conocen. Nadie lo ha visto de cerca: el dibujo es una recreación.",
		facts: { kind: "Cuásar", travel: "10.800 millones de años", mass: "Unos 40.000 millones de soles (estimada)" },
	},
	pulsar: {
		about: "Es lo que queda de una estrella que estalló: más masa que el Sol apretada en una bola de unos 20 km. Cada vez que su haz apunta hacia aquí llega un destello, como el de un faro.",
		facts: { kind: "Estrella de neutrones", distance: "Unos 1.000 años luz", turn: "Cada 1,337 segundos", mass: "1,4 soles" },
	},
	supernova: {
		about: "Fue la supernova más cercana vista desde 1604. Unas horas antes que la luz, varios detectores bajo tierra recogieron neutrinos salidos del centro de la estrella.",
		facts: { kind: "Restos de supernova", distance: "168.000 años luz", seen: "23 de febrero de 1987" },
	},
	interstellarComet: {
		about: "Lo vio la red ATLAS desde Chile el 1 de julio de 2025. Su camino es tan abierto que solo puede venir de fuera, y puede que sea más viejo que el sistema solar.",
		facts: { kind: "Cometa interestelar", speed: "Unos 58 km por segundo", closest: "29 de octubre de 2025" },
	},
	kleopatra: {
		about: "Da una vuelta sobre sí mismo cada 5,4 horas. Su forma de hueso se descubrió con ecos de radar desde el radiotelescopio de Arecibo.",
		facts: { kind: "Asteroide metálico", orbits: "Entre Marte y Júpiter", length: "Unos 270 km", moons: "2" },
	},
	twoSuns: {
		about: "Gira alrededor de dos estrellas a la vez, una naranja y otra roja, que se dan una vuelta cada 41 días. Lo delató la bajada de luz cuando pasaba por delante.",
		facts: { kind: "Planeta con dos soles", distance: "Unos 245 años luz", year: "229 días", mass: "Parecida a la de Saturno" },
	},
	voyager: {
		about: "Pasó por Júpiter en 1979 y por Saturno en 1980, y en 2012 fue la primera en salir al espacio que hay entre las estrellas. Todavía manda datos a casa.",
		facts: { kind: "Sonda espacial", launched: "5 de septiembre de 1977", far: "Más de un día luz (noviembre de 2026)", speed: "Unos 17 km por segundo" },
	},
};

export default details;
