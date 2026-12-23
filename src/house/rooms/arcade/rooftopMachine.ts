import { CanvasTexture, SRGBColorSpace } from "three";
import { defineObject } from "../../engine/defineObject";
import { vec } from "../../engine/math";
import { createSparks } from "../../objects/sparks";
import { readRecord, saveRecord } from "../../state/record";
import { buildCabinet, SCREEN, type CabinetColors } from "./cabinetBody";
import { RooftopGame, WORLD, type GameEvent } from "./rooftopGame";
import { drawGame, type Caption } from "./rooftopPicture";
import { jukebox } from "./jukebox";

/** After a crash, presses are ignored for a moment: nobody means to start again yet. */
const REST = 0.7;
/** Pictures per second while nobody plays. */
const IDLE_PACE = 1 / 15;

/** The arcade machine that works. Tap it to play; the record is kept. */
export const rooftopMachine = defineObject<CabinetColors>((room, at, colors) => {
	const { materials, sound, camera, tweens } = room;
	const canvas = document.createElement("canvas");
	canvas.width = WORLD.width;
	canvas.height = WORLD.height;
	const context = canvas.getContext("2d")!;
	const picture = materials.keep(new CanvasTexture(canvas));
	picture.colorSpace = SRGBColorSpace;
	picture.generateMipmaps = false;
	const name = room.text("house.arcade.game.name");
	const { touch } = buildCabinet(room, at, name, colors, picture);
	const sparks = createSparks(room, [0xffd45a, 0xff5a9a, 0x35c8e8]);

	let game = new RooftopGame();
	let isPlaying = false;
	let record = readRecord();
	let sinceDrawn = 0;
	let crashedAt = 0;
	let isRecord = false;
	let leave = () => {};

	const caption = (): Caption | undefined => {
		const best = `${room.text("house.arcade.game.record")} ${record}`;
		if (!isPlaying) return { title: name, lines: record ? [best] : [] };
		if (!game.isOver) return undefined;
		return {
			title: isRecord ? room.text("house.arcade.game.newRecord") : String(game.score),
			lines: [isRecord ? String(game.score) : best, room.text("house.arcade.game.again")],
		};
	};
	const draw = () => {
		drawGame(context, game, caption());
		picture.needsUpdate = true;
	};

	const react: Record<GameEvent, () => void> = {
		jump: () => sound.note(440, 0.1),
		star: () => sound.note(1175, 0.14),
		crash: () => {
			sound.knock("wood", 8);
			crashedAt = room.time;
			isRecord = game.score > record;
			if (isRecord) {
				record = game.score;
				saveRecord(record);
				sound.ding();
				sparks.burst(vec(at.x, at.y + 3.2, at.z + 0.8), vec(0, 0.7, 0.7), 3, 0.8);
			}
			room.notice(isRecord ? "house.arcade.game.sayRecord" : "house.arcade.game.sayScore", { score: game.score });
		},
	};

	const play = async () => {
		const screen = vec(at.x, at.y + SCREEN.y - 0.1, at.z + SCREEN.z);
		const left = new Promise<void>((done) => (leave = done));
		await camera.moveTo(screen.clone().add(vec(0, 0.42, 2.5)), screen, 0.9);
		game = new RooftopGame();
		isPlaying = true;
		sound.ding();
		room.achieve("firstToken");
		if (room.get(jukebox).isOn()) room.achieve("soundtrack");
		await left;
		isPlaying = false;
		game = new RooftopGame();
	};

	return {
		label: "house.arcade.objects.machine",
		touch,
		onTap: () =>
			void room.playGame({
				label: "house.arcade.game.jump",
				press: () => {
					if (!isPlaying) return;
					if (!game.isOver) game.press();
					else if (room.time > crashedAt + REST) game = new RooftopGame();
				},
				leave: () => leave(),
			}, play),
		onFrame: (dt) => {
			sinceDrawn += dt;
			if (isPlaying) {
				for (const event of game.step(dt)) react[event]();
				if (game.score >= 100) room.achieve("hopper");
				if (game.score >= 500) room.achieve("rooftopKing");
				if (game.caught >= 10) room.achieve("starCatcher");
			} else {
				// Nobody at the controls: it plays by itself, in silence
				if (sinceDrawn < IDLE_PACE) return;
				if (!tweens.reducedMotion) {
					if (game.shouldJump) game.press();
					game.step(sinceDrawn);
				}
				if (game.isOver) game = new RooftopGame();
			}
			sinceDrawn = 0;
			draw();
		},
	};
});
