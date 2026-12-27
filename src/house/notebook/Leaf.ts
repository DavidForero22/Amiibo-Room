import { clamp, lerp, smoothstep } from "../engine/math";

const STRIPS = 20;
/** What is drawn a bit outside its place, like the rings of Saturn. */
const SPILL = 14;
/** Behind the pad, just short of a full turn. */
const FULL_TURN = 356;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

const create = (className: string, ...children: HTMLElement[]) => {
	const element = document.createElement("div");
	element.className = className;
	element.append(...children);
	return element;
};

interface Strip {
	element: HTMLElement;
	front: HTMLElement;
	back: HTMLElement;
}

/** A sheet in the air. It is a copy of a page cut into strips, each at its own angle, so that it bends like paper. */
export class Leaf {
	/** 0 lying on the pad, 1 behind it. */
	turned: number;
	/** How fast it is being pulled, from -1 to 1. */
	pull = 0;
	/** Of the bounce when it lies down, from 0 to 1. */
	settling = 0;
	/** Free edge: how far below the rings, and above the pad. */
	edge = { below: 0, above: 0 };
	readonly page: number;
	private readonly isForward: boolean;
	private readonly lift: number;
	private readonly element: HTMLElement;
	private readonly strips: Strip[];
	private readonly stripHeight: number;

	/** `lift` tells apart several sheets in the air. */
	constructor(page: number, isForward: boolean, sheet: HTMLElement, lift = 0) {
		this.page = page;
		this.isForward = isForward;
		this.lift = lift;
		this.turned = isForward ? 0 : 1;
		this.stripHeight = sheet.clientHeight / STRIPS;
		this.strips = Array.from({ length: STRIPS }, (_, i) => this.cut(sheet, i));
		this.element = create("notebook-leaf", ...this.strips.map((strip) => strip.element));
		this.element.inert = true;
		sheet.after(this.element);
		this.pose();
	}

	pose() {
		let below = 0;
		let above = 1 + this.lift;
		this.strips.forEach(({ element, front, back }, i) => {
			const degrees = this.angleAt((i + 0.5) / STRIPS);
			const from = toRadians(this.angleAt(i / STRIPS));
			const to = toRadians(this.angleAt((i + 1) / STRIPS));
			element.style.transform = `translate3d(0, ${below.toFixed(2)}px, ${above.toFixed(2)}px) rotateX(${degrees.toFixed(2)}deg)`;
			// Each side only when it can be seen
			if (degrees < 125 || degrees > 300) front.style.background = shade("to bottom", frontShadow(from), frontShadow(to));
			if (degrees > 55 && degrees < 320) back.style.background = shade("to top", backShadow(from), backShadow(to));
			below += Math.cos(toRadians(degrees)) * this.stripHeight;
			above += Math.sin(toRadians(degrees)) * this.stripHeight;
		});
		this.edge = { below, above };
	}

	remove() {
		this.element.remove();
	}

	/** In degrees, `along` the sheet from the rings, at 0, to its free edge, at 1. */
	private angleAt(along: number) {
		// Going, the free edge is the first to rise, and the last to fall behind. Coming back, it always trails
		const isOver = this.isForward ? smoothstep(this.turned, 0.2, 0.46) : 0;
		const lag = this.isForward ? lerp(0.4, 0.75, isOver) : 0.44;
		const wait = lerp(1 - along, along, isOver);
		const part = clamp(this.turned * (1 + lag) - lag * wait, 0, 1);
		const bounce = 9 * along ** 3 * Math.sin(Math.PI * this.settling) * (1 - this.settling);
		return FULL_TURN * lerp(part, smoothstep(part, 0, 1), 0.55) + this.pull * 14 * along ** 2 + bounce;
	}

	private cut(sheet: HTMLElement, index: number): Strip {
		const top = index * this.stripHeight;
		const page = create(sheet.className);
		page.style.top = `${-top}px`;
		page.style.height = `${sheet.clientHeight}px`;
		page.append(...copyBetween(sheet, top - SPILL, top + this.stripHeight + SPILL));

		const front = create("notebook-shadow");
		const back = create("notebook-shadow");
		const element = create("notebook-strip", create("notebook-side", page, front), create("notebook-side is-back", back));
		element.style.height = `${this.stripHeight + 0.8}px`;
		return { element, front, back };
	}
}

const isBetween = (element: HTMLElement, top: number, bottom: number) =>
	element.offsetTop + element.offsetHeight > top && element.offsetTop < bottom;

/** What is on a sheet. The halves of a wide one are opened up, as each strip needs only bits of them. */
const partsOf = (sheet: HTMLElement) =>
	([...sheet.children] as HTMLElement[]).flatMap((child) =>
		child.classList.contains("notebook-half") || child.classList.contains("notebook-spread") ? ([...child.children] as HTMLElement[]) : [child]);

/** Copies only what can be seen in a strip: twenty whole pages would be too much to move. */
const copyBetween = (sheet: HTMLElement, top: number, bottom: number) =>
	partsOf(sheet).filter((child) => isBetween(child, top, bottom)).map((child) => {
		const copy = child.cloneNode(true) as HTMLElement;
		const cells = child.querySelectorAll<HTMLElement>("button");
		copy.querySelectorAll("button").forEach((cell, i) => {
			if (!isBetween(cells[i], top, bottom)) cell.replaceChildren();
		});
		// The place is already where and as big as the original: the styles that put it there must not do it again
		Object.assign(copy.style, { position: "static", width: "100%", margin: "0" });
		const place = create("notebook-place", copy);
		place.style.cssText = `top: ${child.offsetTop}px; left: ${child.offsetLeft}px; width: ${child.offsetWidth}px; height: ${child.offsetHeight}px`;
		return place;
	});

const frontShadow = (angle: number) => clamp((1 - Math.cos(angle)) * 0.42, 0, 0.5);
const backShadow = (angle: number) => clamp(0.07 + (1 - Math.abs(Math.cos(angle))) * 0.34 + (angle > Math.PI * 1.1 ? 0.12 : 0), 0, 0.5);
const shade = (towards: string, from: number, to: number) =>
	`linear-gradient(${towards}, rgb(42 29 12 / ${from.toFixed(3)}), rgb(42 29 12 / ${to.toFixed(3)}))`;
