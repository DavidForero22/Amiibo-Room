import { useEffect, useState } from "react";
import type { Amiibo } from "../../context/AmiiboContext";
import type { HouseEngine } from "../engine/HouseEngine";
import type { Figure } from "../engine/figures/figure";
import { QUALITY, type QualityLevel } from "../engine/quality";
import { toFigure } from "../state/figures";

interface Props {
	engine: HouseEngine;
	figures: readonly Figure[];
	/** Where the test figures come from. */
	catalog: readonly Amiibo[];
	onAdd: (samples: Figure[]) => void;
	/** Has the van bring a test figure, without waiting. */
	onParcel: (sample: Figure) => void;
}

/** Limits for a room at rest, from docs/propuesta-casa.md. */
const BUDGET = { calls: 120, triangles: 80_000 };

/** Shortcuts to test a room. Only in development, so its text is not translated. */
const DevPanel: React.FC<Props> = ({ engine, figures, catalog, onAdd, onParcel }) => {
	const [cost, setCost] = useState(engine.cost);
	const [quality, setQuality] = useState(engine.quality);

	useEffect(() => {
		// To look inside from the browser console
		Object.assign(window, { house: engine });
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
			<p>Solo se ve en desarrollo. No toca tu colección.</p>
			<div>
				<button type="button" onClick={() => fillUpTo(figures.length + 1)}>Añadir 1 figura</button>
				<button type="button" onClick={() => fillUpTo(figures.length + 6)}>Añadir 6</button>
				<button type="button" onClick={() => fillUpTo(24)}>Llenar con 24</button>
				<button type="button" onClick={() => fillUpTo(catalog.length)}>Tenerlas todas</button>
				<button type="button" disabled={!missing.length} onClick={() => onParcel(missing[0])}>Traer un paquete</button>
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
			<p className={isOver ? "house-dev-over" : undefined}>
				{cost.calls} órdenes, {cost.triangles.toLocaleString("es")} triángulos
				{cost.moving ? ", en movimiento" : ", en reposo"}
			</p>
		</details>
	);
};

export default DevPanel;
