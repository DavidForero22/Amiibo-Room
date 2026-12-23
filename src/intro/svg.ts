/** The piece of a drawing with that `data-part`. */
export const part = (drawing: SVGSVGElement, name: string) =>
	drawing.querySelector<SVGGraphicsElement>(`[data-part="${name}"]`)!;

export const place = (piece: SVGElement, x: number, y: number, turn = 0, scaleX = 1, scaleY = scaleX) =>
	piece.setAttribute("transform", `translate(${x} ${y}) rotate(${turn}) scale(${scaleX} ${scaleY})`);

/** The surface of the road, with its pothole. */
export const roadPath = (width: number, ground: number, pothole: number) =>
	`M-9 ${ground}H${pothole - 15}q4 13 15 13t15 -13H${width + 9}`;
