import { useEffect, useState } from "react";
import type { Amiibo } from "../../context/AmiiboContext";
import type { HouseEngine } from "../engine/HouseEngine";
import type { Figure } from "../engine/figures/figure";
import { FESTIVITIES, type Festivity } from "../engine/festivity";
import { QUALITY, type QualityLevel } from "../engine/quality";
import { WEATHERS, type Sky, type Weather } from "../engine/sky";
import { toFigure } from "../state/figures";

interface Props {
	engine: HouseEngine;
	figures: readonly Figure[];
	/** Where the test figures come from. */
	catalog: readonly Amiibo[];
	onAdd: (samples: Figure[]) => void;
	/** Has the van bring a test figure, without waiting. */
	onParcel: (sample: Figure) => void;
	/** Shows any sky in the street, or the real one with null. */
	onSky: (sample: Sky | null) => void;
	/** Dresses the house up for any festivity, for none, or for the one of today with null. */
	onFestivity: (sample: Festivity | "none" | null) => void;
	/** Wins an achievement without saving it. */
	onAchievement: () => void;
	/** The same with all of them. */
	onAllAchievements: () => void;
	/** Takes them all away, without saving it either. */
	onNoAchievements: () => void;
}

const FESTIVITY_NAMES: Record<Festivity, string> = {
	carnival: "Carnaval", lunarNewYear: "Año Nuevo Chino", saintPatrick: "San Patricio", easter: "Pascua", halloween: "Halloween", christmas: "Navidad",
};

/** Limits for a room at rest, from docs/house.md. */
const BUDGET = { calls: 120, triangles: 80_000 };

/** Shortcuts to test a room. Not for visitors, so its text is not translated. */
const DevPanel: React.FC<Props> = ({
	engine, figures, catalog, onAdd, onParcel, onSky, onFestivity, onAchievement, onAllAchievements, onNoAchievements,
}) => {
	const [cost, setCost] = useState(engine.cost);
	const [quality, setQuality] = useState(engine.quality);
	const [sky, setSky] = useState<Sky>({ sunHeight: 30, sunSide: 0.3, weather: "clear", strength: 0.7 });
	const trySky = (change: Partial<Sky>) => {
		const next = { ...sky, ...change };
		setSky(next);
		onSky(next);
	};

	useEffect(() => {
		// To look inside from the browser console
		if (import.meta.env.DEV) Object.assign(window, { house: engine });
		const timer = setInterval(() => {
			setCost(engine.cost);
			setQuality(engine.quality);
		}, 500);
		return () => clearInterval(timer);
	}, [engine]);

	const taken = new Set(figures.map(({ id }) => id));
	const missing = catalog.map(toFigure).filter(({ id }) => !taken.has(id));
	const fillUpTo = (total: number) => {
		onAdd(missing.slice(0, Math.max(0, total - figures.length)));
	};
	const isOver = !cost.moving && (cost.calls > BUDGET.calls || cost.triangles > BUDGET.triangles);

	return (
		<details className="house-dev">
			<summary>Pruebas</summary>
			<p>Ctrl + Alt + P lo muestra u oculta. No toca tu colección y, tras usarlo, los logros no se guardan hasta recargar.</p>
			<div>
				<button type="button" onClick={() => fillUpTo(figures.length + 1)}>Añadir 1 figura</button>
				<button type="button" onClick={() => fillUpTo(figures.length + 6)}>Añadir 6</button>
				<button type="button" onClick={() => fillUpTo(24)}>Llenar con 24</button>
				<button type="button" onClick={() => fillUpTo(catalog.length)}>Tenerlas todas</button>
				<button type="button" disabled={!missing.length} onClick={() => onParcel(missing[0])}>Traer un paquete</button>
				<button type="button" onClick={onAchievement}>Conseguir un logro</button>
				<button type="button" onClick={onAllAchievements}>Conseguir todos los logros</button>
				<button type="button" onClick={onNoAchievements}>Quitar todos los logros</button>
			</div>
			<label>
				Calidad{" "}
				<select
					value={quality}
					onChange={(event) => {
						engine.setQuality(event.target.value as QualityLevel);
						setQuality(engine.quality);
					}}
				>
					{Object.keys(QUALITY).map((level) => <option key={level}>{level}</option>)}
				</select>
			</label>
			<label>
				Sol{" "}
				<input
					type="range" min={-20} max={60} value={sky.sunHeight}
					onChange={({ target }) => trySky({ sunHeight: target.valueAsNumber })}
				/>
			</label>
			<label>
				Clima{" "}
				<select value={sky.weather} onChange={({ target }) => trySky({ weather: target.value as Weather })}>
					{WEATHERS.map((weather) => <option key={weather}>{weather}</option>)}
				</select>
			</label>
			<label>
				Fuerza{" "}
				<input
					type="range" min={0} max={1} step={0.05} value={sky.strength}
					onChange={({ target }) => trySky({ strength: target.valueAsNumber })}
				/>
			</label>
			<div>
				<button type="button" onClick={() => onSky(null)}>Cielo real</button>
			</div>
			<p>Fiestas</p>
			<div>
				{FESTIVITIES.map((festivity) => (
					<button key={festivity} type="button" onClick={() => onFestivity(festivity)}>{FESTIVITY_NAMES[festivity]}</button>
				))}
				<button type="button" onClick={() => onFestivity("none")}>Sin fiesta</button>
				<button type="button" onClick={() => onFestivity(null)}>La de hoy</button>
			</div>
			<p className={isOver ? "house-dev-over" : undefined}>
				{cost.calls} órdenes, {cost.triangles.toLocaleString("es")} triángulos
				{cost.moving ? ", en movimiento" : ", en reposo"}
			</p>
		</details>
	);
};

export default DevPanel;
