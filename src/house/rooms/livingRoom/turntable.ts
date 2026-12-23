import { ColliderDesc } from "@dimforge/rapier3d-compat";
import { Group, MeshStandardMaterial, Quaternion, Vector3 } from "three";
import { defineObject } from "../../engine/defineObject";
import type { Item } from "../../engine/Item";
import { approach, easeInOutSoft, lerp, linear, UP, vec } from "../../engine/math";
import { createMusicPlayer } from "../../objects/musicPlayer";
import { SONGS, type SongId } from "../../objects/songs";

const SIZE = { width: 1.75, height: 0.3, depth: 1.25 };
const DISC = 0.52;
/** Radians per second, at 33 turns per minute. */
const SPEED = 3.5;
const ARM = { resting: 0.25, playing: -0.42 };
const RIDE_SECONDS = 5;

interface TurntableOptions {
	wood: number;
	metal: number;
	/** The record it comes with. */
	song: SongId;
}

interface TurntableApi {
	/** Puts a record on, which flies in from its sleeve. */
	play: (song: SongId, from: Vector3) => void;
	isOn: () => boolean;
}

/**
 * Record player. Tap it to start or stop, or let a figure go over it for a
 * spin. While it plays, the figures in the room hop to the beat.
 */
export const turntable = defineObject<TurntableOptions, TurntableApi>((room, at, { wood, metal, song: first }) => {
	const { materials, sound, tweens } = room;
	const { x, y, z } = at;
	const top = y + SIZE.height;
	const steel = materials.plastic(metal, { metalness: 0.6 });
	const black = materials.plastic(0x16130f);

	const box = room.block([SIZE.width, SIZE.height, SIZE.depth], materials.matte(wood, { roughness: 0.55 }), [x, y + SIZE.height / 2, z], {
		surface: "wood", corner: 0.03,
	});
	const center = vec(x - 0.22, top, z);
	room.decor(materials.cylinder(DISC + 0.04, DISC + 0.04, 0.05, 40), steel, [center.x, top + 0.025, z]);
	room.collider(ColliderDesc.cylinder(0.05, DISC), [center.x, top + 0.05, z]);
	const knob = room.decor(materials.cylinder(0.07, 0.07, 0.06, 20), steel, [x + 0.68, top + 0.03, z + 0.42]);

	const record = new Group();
	const resting = center.clone().setY(top + 0.065);
	record.position.copy(resting);
	room.group.add(record);
	const loose = { parent: record, castShadow: false };
	const disc = room.decor(materials.cylinder(DISC, DISC, 0.03, 48), black, [0, 0, 0], loose);
	const label = materials.keep(new MeshStandardMaterial({ roughness: 0.7 }));
	const mark = materials.keep(new MeshStandardMaterial({ roughness: 0.7 }));
	room.decor(materials.cylinder(0.19, 0.19, 0.032, 28), label, [0, 0.002, 0], { ...loose, moves: true });
	room.decor(materials.box(0.2, 0.034, 0.05, 0.005), mark, [0.07, 0.003, 0], { ...loose, moves: true });

	const arm = new Group();
	arm.position.set(x + 0.62, top + 0.12, z - 0.4);
	arm.rotation.y = ARM.resting;
	room.group.add(arm);
	room.decor(materials.cylinder(0.09, 0.1, 0.16, 20), steel, [0, -0.04, 0], { parent: arm });
	room.decor(materials.box(0.04, 0.04, 0.8, 0.015), steel, [0, 0.04, 0.34], { parent: arm });
	room.decor(materials.box(0.09, 0.06, 0.14, 0.02), black, [0, 0.02, 0.76], { parent: arm });

	const dress = (id: SongId) => {
		label.color.set(SONGS[id].paper);
		mark.color.set(SONGS[id].ink);
	};
	dress(first);

	let id = first;
	let isChanging = false;
	let speed = 0;
	const moveArm = (goal: number) => {
		const from = arm.rotation.y;
		return tweens.run(0.5, (t) => (arm.rotation.y = lerp(from, goal, t)));
	};
	const lift = () => {
		sound.tick();
		void moveArm(ARM.resting);
	};
	const player = createMusicPlayer(room, { onEnd: lift });
	const stop = () => {
		player.stop();
		lift();
	};
	const start = async () => {
		isChanging = true;
		await moveArm(ARM.playing);
		sound.crackle();
		isChanging = false;
		player.start(id);
		room.achieve("musicLover", id);
		if (id === "waltz") room.achieve("waltz");
	};
	const change = async (next: SongId, from: Vector3) => {
		if (isChanging || isRidden) return;
		isChanging = true;
		player.stop();
		await moveArm(ARM.resting);
		id = next;
		dress(id);
		sound.whoosh(8);
		await tweens.run(0.6, (t) => {
			record.position.lerpVectors(from, resting, t);
			record.position.y += Math.sin(t * Math.PI) * 0.8;
			record.rotation.x = (1 - t) * (Math.PI / 2);
		}, easeInOutSoft);
		sound.knock("plastic", 3);
		await start();
	};

	let isRidden = false;
	const ride = async (figure: Item) => {
		isRidden = true;
		const seat = resting.clone().setY(top + 0.09);
		const facing = room.facingFrom(seat);
		await figure.flyTo(seat, facing, { duration: 0.4 });
		if (!figure.isGuided && !figure.isRemoved) room.achieve("humanRecord");
		if (!player.isOn && !isChanging) await start();
		const turn = new Quaternion();
		let angle = facing;
		let last = 0;
		const landed = await figure.guideAlong(RIDE_SECONDS, (t) => {
			angle -= (t - last) * RIDE_SECONDS * SPEED;
			last = t;
			figure.put(seat, turn.setFromAxisAngle(UP, angle));
		}, linear);
		isRidden = false;
		if (!landed) return;
		sound.pop();
		const spot = room.freeSlot(vec(x, 0, z + 3)) ?? room.floorSpot();
		await figure.flyTo(spot, room.facingFrom(spot), { arc: 1.2, duration: 0.7 });
	};

	return {
		label: "house.livingRoom.objects.turntable",
		touch: [box, disc, knob],
		onTap: () => {
			if (isChanging) return;
			if (player.isOn) stop();
			else void start();
		},
		dropPoint: vec(center.x, top + 0.35, z + 0.5),
		onFigureDropped: (figure) => {
			if (isRidden) return false;
			void ride(figure);
			return true;
		},
		onFrame: (dt) => {
			speed = approach(speed, player.isOn ? SPEED : 0, 3, dt);
			record.rotation.y -= speed * dt;
		},
		api: { play: (next, from) => void change(next, from), isOn: () => player.isOn },
	};
});
