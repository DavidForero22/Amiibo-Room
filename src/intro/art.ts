/** Between the axles of the van. */
export const WHEELBASE = 122;
/** The side of the parcel. */
export const PARCEL = 46;

const LINE = 'stroke="#fff" stroke-width="4" stroke-linejoin="round"';
/** Filled with the background, so that each shape hides what is behind it. */
const SHAPE = `fill="var(--intro)" ${LINE}`;
const STROKE = `fill="none" ${LINE}`;

const wheel = (name: string) => `
	<g data-part="${name}">
		<circle r="17" ${SHAPE}/>
		<circle r="7" ${STROKE}/>
		<path d="M0 -13V-8M0 13V8" ${LINE}/>
	</g>`;

/** The delivery van of the house, seen from its side. It stands on its rear wheel. */
export const van = `
	<g data-part="van">
		<g data-part="body">
			<rect x="-36" y="-28" width="190" height="13" rx="3" ${SHAPE}/>
			<path d="M92 -20V-94H120Q129 -94 133 -86L144 -60L154 -54Q159 -51 159 -44V-20Z" ${SHAPE}/>
			<path d="M102 -84H117Q123 -84 126 -78L133 -60H102Z" ${STROKE}/>
			<rect x="-40" y="-118" width="128" height="96" rx="6" ${SHAPE}/>
			<g transform="translate(23 -58)">
				<rect x="-17" y="-26" width="34" height="28" rx="3" ${STROKE}/>
				<path d="M0 -26V2M-17 -13H17M0 -26q-13 -13 -14 -3q0 4 14 3q14 1 14 -3q-1 -10 -14 3" ${STROKE}/>
			</g>
			<rect data-part="door" x="-3" width="6" height="84" rx="2" ${SHAPE}/>
			<circle cx="155" cy="-40" r="5" fill="#fff"/>
		</g>
		${wheel("rear")}
		${wheel("fore")}
	</g>`;

/** The parcel, around its middle. */
export const parcel = `
	<g data-part="parcel">
		<rect x="-23" y="-23" width="${PARCEL}" height="${PARCEL}" rx="2" ${SHAPE}/>
		<path d="M0 -23V-5" ${LINE}/>
	</g>`;
