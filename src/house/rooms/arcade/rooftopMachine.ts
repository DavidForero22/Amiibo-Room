import { CanvasTexture, type Raycaster, SRGBColorSpace } from "three";
import { defineObject } from "../../engine/defineObject";
import { vec } from "../../engine/math";
import type { GameView, ScreenButton } from "../../engine/input/game";
import { createMusicPlayer } from "../../objects/musicPlayer";
import { createSparks } from "../../objects/sparks";
import { areKeysShown } from "../../state/keyHints";
import { readRecords, saveRecord } from "../../state/record";
import { buildCabinet, SCREEN, type CabinetColors } from "./cabinetBody";
import { RooftopGame, WORLD, type GameEvent } from "./rooftopGame";
import { drawGame, buttonAt, type Overlay } from "./rooftopPicture";
import { rankScores, TOP_POINTS } from "./rooftopScores";
import { jukebox } from "./jukebox";

/** After a crash the table waits for a moment: nobody means to press its button yet. */
const REST = 1;
/** Dots of the picture for each one of the game: the table has small letters. */
const SHARPNESS = 3;
/** Pictures per second while nobody plays. */
const IDLE_PACE = 1 / 15;

/** The arcade machine that works. Tap it for its title screen; the best scores are kept. */
export const rooftopMachine = defineObject<CabinetColors>((room, at, colors) => {
	const { materials, sound, camera, tweens } = room;
	const canvas = document.createElement("canvas");
	canvas.width = WORLD.width * SHARPNESS;
	canvas.height = WORLD.height * SHARPNESS;
	const context = canvas.getContext("2d")!;
	context.scale(SHARPNESS, SHARPNESS);
	const picture = materials.keep(new CanvasTexture(canvas));
	picture.colorSpace = SRGBColorSpace;
	picture.generateMipmaps = false;
	const name = room.text("house.arcade.game.name");
	const { touch, screen } = buildCabinet(room, at, name, colors, picture);
	// Few and short: the table of records comes right after
	const sparks = createSparks(room, [0xffd45a, 0xff5a9a, 0x35c8e8], { count: 90, seconds: [0.9, 1.7] });

	let game = new RooftopGame();
	/** Somebody is in front of it, even if the game has not started. */
	let isTaken = false;
	let isPlaying = false;
	let isAgain = false;
	let records = readRecords();
	let sinceDrawn = 0;
	let isRecord = false;
	let leave = () => {};
	/** Under the pointer, or with the focus. */
	let lit: ScreenButton | undefined;
	/** Points of the last game. */
	let latest: number | undefined;

	const listeners = new Set<() => void>();
	let view: GameView = { isPlaying, isAgain, scores: rankScores(records) };
	const show = () => {
		view = { isPlaying, isAgain, scores: rankScores(records, latest) };
		listeners.forEach((listener) => listener());
	};
	const music = createMusicPlayer(room, { onEnd: () => music.start("rooftops") });

	const best = () => (records.length ? [`${room.text("house.arcade.game.record")} ${records[0]}`] : []);
	const overlay = (): Overlay | undefined => {
		if (!isTaken) return { title: name, lines: best() };
		if (!isPlaying) {
			return {
				title: name,
				result: latest === undefined ? undefined : `${latest} ${room.text("house.arcade.game.points")}`,
				play: room.text(isAgain ? "house.arcade.game.again" : "house.arcade.game.play"),
				heading: room.text("house.arcade.game.records"),
				rows: view.scores.map(({ name: who, points, isLatest }) => ({
					name: room.text(who ?? "house.arcade.game.you"), points, isYou: !who, isLatest,
				})),
			};
		}
		if (!game.isOver) return undefined;
		return isRecord
			? { title: room.text("house.arcade.game.newRecord"), lines: [String(game.score)] }
			: { title: String(game.score), lines: best() };
	};
	const draw = () => {
		drawGame(context, game, overlay(), isTaken ? { leave: room.text("house.ui.leaveGame"), leaveKey: areKeysShown() ? "Esc" : undefined, lit, isPlaying } : undefined);
		picture.needsUpdate = true;
	};

	const react: Record<GameEvent, () => void> = {
		jump: () => sound.note(440, 0.1),
		duck: () => sound.rustle(false, 0.14),
		crash: () => {
			sound.knock("wood", 8);
			const { score } = game;
			isRecord = score > (records[0] ?? 0);
			records = saveRecord(records, score);
			if (isRecord) {
				sound.ding();
				sparks.burst(vec(at.x, at.y + 3.2, at.z + 0.8), vec(0, 0.7, 0.7), 3, 0.8);
			}
			room.notice(isRecord ? "house.arcade.game.sayRecord" : "house.arcade.game.sayScore", { score });
			room.after(REST, () => {
				if (!isTaken) return;
				isPlaying = false;
				latest = score;
				game = new RooftopGame();
				show();
				openTitle();
			});
		},
	};

	const openTitle = () => {
		// The jukebox was here first
		if (!room.get(jukebox).isOn()) music.start("rooftops");
	};
	const start = () => {
		if (isPlaying) return;
		music.stop();
		game = new RooftopGame();
		isPlaying = isAgain = true;
		show();
		[659, 784, 1047].forEach((note, i) => sound.chip(note, 0.09, 0.12, i * 0.1));
		room.achieve("firstToken");
		if (room.get(jukebox).isOn()) room.achieve("soundtrack");
	};

	const play = async () => {
		const left = new Promise<void>((done) => (leave = done));
		isTaken = true;
		openTitle();
		const middle = vec(at.x, at.y + SCREEN.y - 0.1, at.z + SCREEN.z);
		await camera.moveTo(middle.clone().add(vec(0, 0.42, 2.5)), middle, 0.9);
		await left;
		music.stop();
		isTaken = isPlaying = isAgain = false;
		latest = undefined;
		game = new RooftopGame();
	};
	const aimedAt = (ray: Raycaster) => {
		const spot = ray.intersectObject(screen)[0]?.uv;
		return spot && buttonAt(spot.x * WORLD.width, (1 - spot.y) * WORLD.height, isPlaying, areKeysShown());
	};

	return {
		label: "house.arcade.objects.machine",
		touch,
		onTap: () => {
			show();
			void room.playGame({
				view: () => view,
				watch: (listener) => {
					listeners.add(listener);
					return () => listeners.delete(listener);
				},
				start,
				press: (ray) => {
					const button = aimedAt(ray);
					if (button === "leave") leave();
					else if (button === "play") start();
					else if (isPlaying) game.jump();
				},
				select: (button) => (lit = button),
				point: (ray) => (lit = aimedAt(ray)) !== undefined,
				jump: () => isPlaying && game.jump(),
				duck: () => isPlaying && game.duck(),
				rise: () => game.rise(),
				leave: () => leave(),
			}, play);
		},
		onFrame: (dt) => {
			sinceDrawn += dt;
			if (isPlaying) {
				for (const event of game.step(dt)) react[event]();
				if (game.score >= 100) room.achieve("hopper");
				if (game.score >= 500) room.achieve("rooftopKing");
				if (game.score > TOP_POINTS) room.achieve("goliath");
			} else {
				// Nobody at the controls: it plays by itself, in silence
				if (sinceDrawn < IDLE_PACE) return;
				if (!tweens.reducedMotion) {
					game.playItself();
					game.step(sinceDrawn);
				}
				if (game.isOver) game = new RooftopGame();
			}
			sinceDrawn = 0;
			draw();
		},
	};
});
