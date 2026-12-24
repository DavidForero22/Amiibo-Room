import { defineObject } from "../../engine/defineObject";
import { vec, type Triple } from "../../engine/math";
import { groupAt } from "../../objects/leaves";

interface TelescopeOptions {
	/** Where it points, from its tripod. */
	towards: Triple;
	tube: number;
	brass: number;
	legs: number;
}

/** How far the tube sticks out of its mount, to lean out of the window. */
const REACH = 0.4;

/** Telescope on a tripod. Tap it to look through it, at a sky of its own that sees through clouds and daylight: src/house/telescope. */
export const telescope = defineObject<TelescopeOptions>((room, { x, y, z }, { towards, tube, brass, legs }) => {
	const { materials, sound, camera } = room;
	const timber = materials.matte(legs, { roughness: 0.55 });
	const metal = materials.matte(brass, { roughness: 0.55 });
	const top = y + 1.75;
	for (let i = 0; i < 3; i++) {
		const angle = (i / 3) * Math.PI * 2 + 0.5;
		const lean = 0.3;
		const leg = room.decor(materials.box(0.09, 1.86, 0.09, 0.02), timber, [
			x + Math.sin(angle) * 0.28, y + 0.88, z + Math.cos(angle) * 0.28,
		]);
		leg.rotation.set(-lean, angle, 0, "YXZ");
	}
	room.solid(materials.cylinder(0.14, 0.16, 0.22, 16), metal, [x, top, z], { round: true });

	const mount = groupAt(room, x, top + 0.22, z);
	const part = { parent: mount };
	const lying = { ...part, rotation: [Math.PI / 2, 0, 0] } as const;
	const paint = materials.matte(tube, { roughness: 0.55 });
	const pieces = [
		room.decor(materials.cylinder(0.17, 0.2, 1.5, 24), paint, [0, 0, -0.35 - REACH], lying),
		room.decor(materials.cylinder(0.12, 0.12, 0.5, 20), paint, [0, 0, 0.6 - REACH], lying),
		room.decor(materials.cylinder(0.225, 0.225, 0.12, 24), metal, [0, 0, -1.08 - REACH], lying),
		room.decor(materials.cylinder(0.14, 0.14, 0.08, 20), metal, [0, 0, 0.42 - REACH], lying),
		room.decor(materials.cylinder(0.075, 0.095, 0.16, 16), metal, [0, 0, 0.9 - REACH], lying),
	];

	// Its front is -Z
	mount.lookAt(mount.position.clone().sub(vec(...towards)));
	mount.updateMatrixWorld();
	const eyepiece = mount.localToWorld(vec(0, 0, 0.98 - REACH));
	const eye = mount.localToWorld(vec(0, 0.12, 1.9 - REACH));

	return {
		label: "house.bedroom.objects.telescope",
		touch: pieces,
		onTap: () => {
			sound.whoosh(10);
			void room.openScreen("telescope", () => camera.moveTo(eye, eyepiece, 0.9));
		},
	};
});
