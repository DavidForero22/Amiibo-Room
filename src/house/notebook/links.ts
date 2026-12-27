import type { SightId } from "../telescope/sights";

/** The entry about each thing: its title in Wikipedia and, where NASA has a page about it, the path of that one. */
const PAGES: Record<SightId, { es: string; en: string; nasa?: string }> = {
	orion: { es: "Orión (constelación)", en: "Orion (constellation)" },
	bigDipper: { es: "Osa Mayor", en: "Ursa Major" },
	littleDipper: { es: "Osa Menor", en: "Ursa Minor" },
	cassiopeia: { es: "Casiopea (constelación)", en: "Cassiopeia (constellation)" },
	cygnus: { es: "Cygnus", en: "Cygnus (constellation)" },
	lyra: { es: "Lyra", en: "Lyra" },
	aquila: { es: "Aquila", en: "Aquila (constellation)" },
	scorpius: { es: "Escorpio (constelación)", en: "Scorpius" },
	leo: { es: "Leo (constelación)", en: "Leo (constellation)" },
	gemini: { es: "Géminis (constelación)", en: "Gemini (constellation)" },
	taurus: { es: "Tauro", en: "Taurus (constellation)" },
	canisMajor: { es: "Canis Maior", en: "Canis Major" },
	southernCross: { es: "Crux", en: "Crux" },
	pegasus: { es: "Pegaso (constelación)", en: "Pegasus (constellation)" },
	bootes: { es: "Bootes", en: "Boötes" },
	virgo: { es: "Virgo (constelación)", en: "Virgo (constellation)" },
	sagittarius: { es: "Sagitario (constelación)", en: "Sagittarius (constellation)" },
	centaurus: { es: "Centaurus", en: "Centaurus" },
	moon: { es: "Luna", en: "Moon", nasa: "moon" },
	mercury: { es: "Mercurio (planeta)", en: "Mercury (planet)", nasa: "mercury" },
	venus: { es: "Venus (planeta)", en: "Venus", nasa: "venus" },
	mars: { es: "Marte (planeta)", en: "Mars", nasa: "mars" },
	jupiter: { es: "Júpiter (planeta)", en: "Jupiter", nasa: "jupiter" },
	saturn: { es: "Saturno (planeta)", en: "Saturn", nasa: "saturn" },
	uranus: { es: "Urano (planeta)", en: "Uranus", nasa: "uranus" },
	neptune: { es: "Neptuno (planeta)", en: "Neptune", nasa: "neptune" },
	andromeda: { es: "Galaxia de Andrómeda", en: "Andromeda Galaxy", nasa: "mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31" },
	magellanicCloud: { es: "Gran Nube de Magallanes", en: "Large Magellanic Cloud" },
	orionNebula: { es: "Nebulosa de Orión", en: "Orion Nebula", nasa: "mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-42" },
	helix: { es: "Nebulosa de la Hélice", en: "Helix Nebula", nasa: "mission/hubble/science/explore-the-night-sky/hubble-caldwell-catalog/caldwell-63" },
	butterfly: { es: "NGC 6302", en: "NGC 6302", nasa: "mission/hubble/science/explore-the-night-sky/hubble-caldwell-catalog/caldwell-69" },
	pleiades: { es: "Pléyades", en: "Pleiades", nasa: "mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-45" },
	blackHole: { es: "Messier 87", en: "Messier 87", nasa: "mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-87" },
	ton618: { es: "TON 618", en: "TON 618" },
	pulsar: { es: "PSR B1919+21", en: "PSR B1919+21" },
	supernova: { es: "SN 1987A", en: "SN 1987A" },
	interstellarComet: { es: "3I/ATLAS", en: "3I/ATLAS", nasa: "solar-system/comets/3i-atlas" },
	kleopatra: { es: "(216) Cleopatra", en: "216 Kleopatra" },
	twoSuns: { es: "Kepler-16b", en: "Kepler-16b" },
	voyager: { es: "Voyager 1", en: "Voyager 1", nasa: "mission/voyager/voyager-1" },
};

export function linksTo(id: SightId, language: string) {
	const { nasa, ...titles } = PAGES[id];
	const wiki = language.startsWith("es") ? "es" : "en";
	return {
		wikipedia: `https://${wiki}.wikipedia.org/wiki/${encodeURIComponent(titles[wiki].replaceAll(" ", "_"))}`,
		nasa: nasa && `https://science.nasa.gov/${nasa}/`,
	};
}
