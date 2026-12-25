import { Group } from "three";
import { defineObject, type ObjectParts } from "../../engine/defineObject";
import type { LiveRoom } from "../../engine/LiveRoom";
import { linear, UP, vec, type Triple } from "../../engine/math";
import { createSparks } from "../sparks";
import { bat, bulbs, bunting, clovers, egg, eggs, flowers, ghost, lanterns, pineGarland, sock, tasselRibbon, web, type Stretch } from "./ornaments";
import { FESTIVE, FESTIVE_COLORS, PARTY, PASTEL, PINE_LEAVES } from "./palette";
import { Trimmings } from "./Trimmings";

interface DecorationsOptions {
	/** Stretches of the back wall with no figures in front, where a garland hangs near the ceiling. */
	garlands: readonly (readonly [from: number, to: number])[];
	/** The edge of one piece of furniture, for something thin. */
	edge?: { from: number; to: number; y: number; z: number };
	/** Where an egg is hidden: on a piece of furniture, never on the floor. */
	egg?: Triple;
	/** Where a little ghost peeps out, in the air. */
	ghost?: Triple;
	bats?: readonly (readonly [x: number, y: number, size: number, tilt: number])[];
	/** Upper corners with a cobweb. */
	webs?: readonly ("left" | "right")[];
	/** Where a pair of socks hang. */
	socks?: readonly Triple[];
}

const UNDER_CEILING = 0.13;
/** Seconds until a ghost dares to come back. */
const HIDING = 6;

/**
 * What a room wears on a festivity: a garland, an edge and little else, all
 * of it on walls and furniture. The floor is for the figures. Doors have their
 * own ornament (`isFestive`).
 */
export const decorations = defineObject<DecorationsOptions>((room, _at, { garlands, edge, webs = ["left", "right"], bats = [], socks = [], ...spots }) => {
	const { festivity } = room;
	if (!festivity) return {};
	const { left, right, back, height } = room.definition.bounds;
	const trim = new Trimmings(room);
	const walls = garlands.map(([from, to]): Stretch => ({
		from: vec(from, height - UNDER_CEILING, back + 0.14), to: vec(to, height - UNDER_CEILING, back + 0.14),
	}));
	const rim: Stretch | undefined = edge && { from: vec(edge.from, edge.y, edge.z), to: vec(edge.to, edge.y, edge.z) };
	const lengthOf = ({ from, to }: Stretch) => to.x - from.x;
	const rimLights = () => rim && bulbs(trim, rim, 0.03, Math.round(lengthOf(rim) * 2.6), FESTIVE_COLORS[festivity].bulbs, 0.055);

	let parts: ObjectParts = {};
	switch (festivity) {
		case "carnival":
			for (const wall of walls) bunting(trim, wall, 0.32, Math.round(lengthOf(wall) * 1.7), PARTY, 0.9);
			if (rim) bunting(trim, rim, 0.03, Math.round(lengthOf(rim) * 4), PARTY, 0.36);
			break;
		case "lunarNewYear":
			for (const wall of walls) lanterns(trim, wall, 0.66);
			if (rim) tasselRibbon(trim, rim);
			break;
		case "saintPatrick":
			for (const wall of walls) clovers(trim, wall, 0.3, 0.5);
			rimLights();
			break;
		case "easter":
			for (const wall of walls) eggs(trim, wall, 0.2, 0.5);
			if (rim) flowers(trim, rim, 0.5, PASTEL);
			if (spots.egg) parts = buildEgg(room, spots.egg);
			break;
		case "halloween":
			for (const side of webs) {
				if (side === "left") web(trim, [left + 0.02, height - 0.05, back + 0.5], 1.15, -1);
				else web(trim, [right - 0.02, height - 0.05, back + 0.5], 1.15, 1);
			}
			for (const [x, y, size, tilt] of bats) bat(trim, [x, y, back + 0.25], size, tilt);
			rimLights();
			if (spots.ghost) parts = buildGhost(room, spots.ghost);
			break;
		case "christmas":
			for (const wall of walls) pineGarland(trim, wall, 0.28, PINE_LEAVES, FESTIVE_COLORS.christmas.bulbs[0]);
			rimLights();
			socks.forEach((at, i) => sock(trim, at, i % 2 ? FESTIVE.teal : FESTIVE.red));
	}
	trim.hang();
	return parts;
});

/** A little ghost that floats by the wall. Tap it and it hides for a while. */
const buildGhost = (room: LiveRoom, [x, y, z]: Triple): ObjectParts => {
	const { sound, tweens } = room;
	const body = new Group();
	room.group.add(body);
	const trim = new Trimmings(room, body);
	ghost(trim, [0, 0, 0], 0.5, 0.15);
	const touch = trim.hang({ castShadow: false });
	let isHidden = false;
	/** 1 is out, 0 is hidden. */
	const show = (amount: number) => body.scale.setScalar(Math.max(0.001, amount));
	const place = (time: number) => body.position.set(x, y + Math.sin(time * 1.3) * 0.07, z);
	place(0);
	return {
		label: "house.objects.ghost",
		touch,
		onTap: () => {
			if (isHidden) return;
			isHidden = true;
			sound.whoosh(7);
			sound.squeak();
			void tweens.run(0.3, (t) => show(1 - t));
			room.after(HIDING, () => {
				void tweens.run(0.5, show).then(() => (isHidden = false));
			});
		},
		onFrame: () => {
			if (!tweens.reducedMotion) place(room.time);
		},
	};
};

/** The egg of the room. Tap it and it hops out of joy. */
const buildEgg = (room: LiveRoom, [x, y, z]: Triple): ObjectParts => {
	const { sound, tweens } = room;
	const body = new Group();
	body.position.set(x, y, z);
	room.group.add(body);
	const trim = new Trimmings(room, body);
	egg(trim, [0, 0, 0], 0.55, 2);
	const touch = trim.hang();
	const sparks = createSparks(room, PASTEL, { count: 24, glow: 1, seconds: [1.4, 2.4] });
	let isHopping = false;
	return {
		label: "house.objects.egg",
		touch,
		onTap: () => {
			if (isHopping) return;
			isHopping = true;
			sound.pop();
			sound.ding();
			sparks.burst(vec(x, y + 0.4, z), UP, 1.6, 0.8);
			void tweens.run(0.5, (t) => {
				body.position.y = y + Math.sin(t * Math.PI) * 0.25;
				body.rotation.z = Math.sin(t * Math.PI * 2) * 0.3;
			}, linear).then(() => (isHopping = false));
		},
	};
};
