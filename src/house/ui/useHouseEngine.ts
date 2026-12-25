import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import i18n from "../../i18n";
import { advance } from "../../intro";
import type { Achieve } from "../achievements/catalogue";
import { watchRoom } from "../achievements/everywhere";
import type { RoomDefinition } from "../engine/defineRoom";
import type { Figure } from "../engine/figures/figure";
import { HouseEngine, type Carry, type TapHeld } from "../engine/HouseEngine";
import type { GameControls } from "../engine/input/game";
import type { GestureRequest } from "../engine/input/Gesture";
import type { Tappable } from "../engine/LiveRoom";
import { DOOR_BULBS, type Passage, type Side } from "../engine/passage";
import { lowerQuality, type QualityLevel } from "../engine/quality";
import type { Screen } from "../engine/screen";
import type { Sky } from "../engine/sky";
import type { Celebration } from "../state/festivities";
import type { TextKey, TextParams } from "../engine/text";
import { saveBeforeBackup } from "../../logic/backup";
import { DOORSTEP } from "../plan";
import { loadRoom, type BuiltRoomId } from "../rooms";
import { roomBehind } from "../state/passages";
import type { Home, Placements } from "../state/placements";
import type { Trip } from "./Doorway";
import type { QualityChoice } from "./useQuality";

export type HouseStatus = "loading" | "ready" | "failed";

/** A phone that drops the 3D more than this many times will not hold it. */
const MAX_RECOVERIES = 2;
const REVEAL_MS = 3200;
const NOTICE_MS = 4200;
/** The walk to a door is seen for a moment before going dark. */
const WALK_MS = 420;
/** The same as the transition of .house-dark. */
const DARK_MS = 320;
/** The same as the animation of .house-doorway. */
const DOOR_MS = 180;
/** The same as the transition of .house-dark[data-quick]. */
const SKIP_MS = 160;

interface HouseOptions {
	room: BuiltRoomId;
	/** The figures of that room. */
	figures: readonly Figure[];
	passages: readonly Passage[];
	/** Figures in the whole house. */
	collected: number;
	sky: Sky;
	/** What the house is dressed up for. */
	celebration: Celebration | null;
	placements: Placements;
	/** Only these are saved: test figures leave no trace. */
	isSaved: (id: string) => boolean;
	onRoom: (room: BuiltRoomId) => void;
	/** Figures have gone through a door. */
	onMove: (ids: readonly string[], to: Home) => void;
	/** A figure is being carried over the page, or null when it is let go. */
	onCarry: (carry: Carry | null) => void;
	/** A figure was let go. @returns whether something of the page was there. */
	onDrop: (carry: Carry) => boolean;
	/** Someone wants this figure in the drawer. */
	onKeep: (figure: Figure) => void;
	reducedMotion: boolean;
	quality: QualityChoice;
	/** Also say in writing what can already be seen. */
	writesMoves: boolean;
	container: RefObject<HTMLElement | null>;
	tag: RefObject<HTMLElement | null>;
	/** Receives `--progress` while a gesture advances. */
	gestureButton: RefObject<HTMLElement | null>;
	/** The parcel was tapped. */
	onOpenParcel: () => void;
	onAchieve: Achieve;
}

/** The street and the rooms can celebrate different things. */
const festivityOf = (room: BuiltRoomId, celebration: Celebration | null) =>
	celebration && (room === DOORSTEP ? celebration.outside : celebration.inside);

const levelOf = (choice: QualityChoice) => (choice === "auto" ? undefined : choice);

const translate = (key: TextKey, params?: TextParams): string => String(i18n.t(key, params ?? {}));

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** The first picture of a room takes longer than the rest: it had better not be in the middle of an animation. */
const untilDrawn = () =>
	Promise.race([new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))), wait(400)]);

/** Runs the 3D house: opens it, goes from room to room and tells React what happens in it. */
export const useHouseEngine = (options: HouseOptions) => {
	const { room, figures, passages, collected, sky, celebration, placements, reducedMotion, quality: choice, container, tag, gestureButton } = options;
	const latest = useRef(options);
	useEffect(() => {
		latest.current = options;
	});

	const [engine, setEngine] = useState<HouseEngine | null>(null);
	const [definition, setDefinition] = useState<RoomDefinition | null>(null);
	const [status, setStatus] = useState<HouseStatus>("loading");
	const [attempt, setAttempt] = useState(0);
	const recoveries = useRef(0);
	/** After trouble, lower than chosen until the person chooses again. */
	const quality = useRef<QualityLevel | undefined>(undefined);
	const drawnFor = useRef(choice);

	const [objects, setObjects] = useState<readonly Tappable[]>([]);
	const [shown, setShown] = useState(0);
	const [message, setMessage] = useState("");
	const [notice, setNotice] = useState<string | null>(null);
	const [tagged, setTagged] = useState<Figure | null>(null);
	const [tapHeld, setTapHeld] = useState<TapHeld | null>(null);
	const [gesture, setGesture] = useState<GestureRequest | null>(null);
	const [game, setGame] = useState<GameControls | null>(null);
	const [screen, setScreen] = useState<Screen | null>(null);
	const [revealed, setRevealed] = useState<Figure | null>(null);
	const [handled, setHandled] = useState(false);
	/** With reduced motion there is no door, just the dark. */
	const [isDark, setIsDark] = useState(false);
	const [trip, setTrip] = useState<Trip | null>(null);
	const [isPresenting, setIsPresenting] = useState(false);
	const [isSkipping, setIsSkipping] = useState(false);

	/** The room the engine is showing, which during a trip is not yet the one React knows. */
	const onScreen = useRef<BuiltRoomId>(room);
	const travelling = useRef(false);
	const arrival = useRef<{ definition: RoomDefinition; from?: Side } | null>(null);

	const announce = useCallback((text: string) => {
		setMessage(text);
		setNotice(text);
	}, []);

	/** Says what can already be seen: always to screen readers, and in writing only if asked for. */
	const confirm = useCallback(
		(text: string) => (latest.current.writesMoves ? announce(text) : setMessage(text)),
		[announce]
	);

	const record = useCallback((from: HouseEngine | null | undefined) => {
		if (!from) return;
		const { placements, isSaved } = latest.current;
		placements.record(onScreen.current, from.places);
		placements.save(isSaved);
	}, []);

	/** Goes to a room, on foot if it is next door or straight from the map. */
	const travel = useCallback(
		async (to: BuiltRoomId, side?: Side) => {
			if (!engine || engine.isBusy || travelling.current || to === onScreen.current) return;
			travelling.current = true;
			record(engine);
			setNotice(null);
			const walk = engine.walkOut(side);
			try {
				const loading = loadRoom(to);
				await wait(side ? WALK_MS : 0);
				if (latest.current.reducedMotion) setIsDark(true);
				else setTrip({ to, lit: DOOR_BULBS / 3, isOpen: false });
				const [definition] = await Promise.all([
					loading.then((definition) => {
						setTrip((trip) => trip && { ...trip, lit: DOOR_BULBS / 1.5 });
						return definition;
					}),
					walk,
					wait(latest.current.reducedMotion ? DARK_MS : DOOR_MS),
				]);
				arrival.current = { definition, from: side && OPPOSITE[side] };
				latest.current.onRoom(to);
			} catch (error) {
				console.error(error);
				setIsDark(false);
				setTrip(null);
				travelling.current = false;
				announce(translate("house.say.unreachable"));
				await walk;
				await engine.stay();
			}
		},
		[engine, record, announce]
	);

	/** Resolves when nothing is going on. @returns false if the house was closed meanwhile. */
	const untilFree = useCallback(async () => {
		if (!engine) return false;
		while (!engine.isDisposed && (engine.isBusy || engine.isHolding || travelling.current)) await wait(100);
		return !engine.isDisposed;
	}, [engine]);

	/** Goes to the front of the house. */
	const goToDoor = useCallback(() => travel(DOORSTEP), [travel]);

	/** Hides the rest of the page during a scene of the parcel. */
	const present = useCallback(async (scene: () => Promise<void>) => {
		setIsPresenting(true);
		try {
			await scene();
		} finally {
			setIsPresenting(false);
			setIsSkipping(false);
		}
	}, []);

	/** Goes to the end of the scene of the parcel, in the dark so that the jump is not seen. */
	const skipScene = useCallback(async () => {
		if (!engine) return;
		setIsSkipping(true);
		// The button that was pressed goes away
		engine.focus();
		await wait(SKIP_MS);
		engine.skipScene();
	}, [engine]);

	/** Goes out, wherever one is, and shows the van bringing the parcel. */
	const receiveParcel = useCallback(async () => {
		if (!engine || !(await untilFree())) return;
		const wasWaiting = onScreen.current === DOORSTEP;
		await goToDoor();
		if (!(await untilFree()) || onScreen.current !== DOORSTEP) return;
		if (wasWaiting) latest.current.onAchieve("sawTheVan");
		await present(() => engine.receiveParcel());
	}, [engine, untilFree, goToDoor, present]);

	/** Opens the parcel. @returns whether the person got to the end. */
	const openParcel = useCallback(
		async (figure: Figure, home: BuiltRoomId | undefined, onOpened: () => void) => {
			if (!engine || engine.isBusy || travelling.current) return false;
			let isOpened = false;
			setNotice(null);
			try {
				await present(() =>
					engine.openParcel(figure, () => {
						isOpened = true;
						if (home) latest.current.placements.send(figure.id, home);
						onOpened();
					})
				);
			} catch (error) {
				console.error(error);
			}
			const { placements, isSaved } = latest.current;
			placements.save(isSaved);
			// The button that opened it is gone
			if (document.activeElement === document.body) engine.focus();
			return isOpened;
		},
		[engine, present]
	);

	const travelNow = useRef(travel);
	useEffect(() => {
		travelNow.current = travel;
	});

	useEffect(() => {
		let current: HouseEngine | undefined;
		let left = false;

		const save = () => record(current);
		const recover = () => {
			save();
			if (recoveries.current++ >= MAX_RECOVERIES) return setStatus("failed");
			quality.current = lowerQuality(current?.quality ?? "medium");
			// A gift that was being opened will not end
			setGesture(null);
			setTapHeld(null);
			setGame(null);
			setScreen(null);
			setIsPresenting(false);
			setIsSkipping(false);
			setStatus("loading");
			setAttempt((n) => n + 1);
		};

		const open = async () => {
			const { room } = latest.current;
			const loaded = await loadRoom(room);
			advance(0.92);
			if (left) return;
			const { figures, passages, collected, sky, celebration, placements, reducedMotion, quality: choice } = latest.current;
			drawnFor.current = choice;
			onScreen.current = room;
			const opened = await HouseEngine.open(
				{
					container: container.current!,
					tag: tag.current!,
					label: translate("house.ui.canvas"),
					text: translate,
					reducedMotion,
					quality: quality.current ?? levelOf(choice),
					adaptsQuality: choice === "auto",
					onRoomBuilt: watchRoom,
					events: {
						onObjects: setObjects,
						onFigures: setShown,
						onRest: save,
						onSay: (key, params) => setMessage(translate(key, params)),
						onNotice: (key, params) => announce(translate(key, params)),
						onOpenParcel: () => latest.current.onOpenParcel(),
						onLeave: (side) => {
							const to = roomBehind(onScreen.current, side);
							if (to) void travelNow.current(to, side);
						},
						onSend: (figure, side) => {
							const to = roomBehind(onScreen.current, side);
							if (!to) return;
							latest.current.onMove([figure.id], to);
							confirm(translate("house.say.sent", { name: figure.name, to: translate(`house.${to}.to`) }));
						},
						onCarry: (carry) => latest.current.onCarry(carry),
						onDrop: (carry) => latest.current.onDrop(carry),
						onKeep: (figure) => latest.current.onKeep(figure),
						onTag: setTagged,
						onGesture: setGesture,
						onGestureProgress: (progress) =>
							gestureButton.current?.style.setProperty("--progress", String(progress)),
						onTapHold: setTapHeld,
						onGame: setGame,
						onScreen: setScreen,
						onReveal: setRevealed,
						onHandled: () => setHandled(true),
						onAchieve: (id, step) => latest.current.onAchieve(id, step),
						onLost: recover,
					},
				},
				{ room: loaded, figures, places: placements.in(room), progress: { passages, collected }, sky, festivity: festivityOf(room, celebration) }
			);
			if (left) return opened.dispose();
			current = opened;
			travelling.current = false;
			arrival.current = null;
			setIsDark(false);
			setTrip(null);
			setDefinition(loaded);
			setEngine(opened);
			setStatus("ready");
		};

		open().catch((error: unknown) => {
			console.error(error);
			if (!left) setStatus("failed");
		});
		window.addEventListener("pagehide", save);
		const stopSaving = saveBeforeBackup(save);

		return () => {
			left = true;
			save();
			window.removeEventListener("pagehide", save);
			stopSaving();
			current?.dispose();
			setEngine(null);
		};
	}, [attempt, container, tag, gestureButton, record, announce, confirm]);

	useEffect(() => {
		if (!engine) return;
		const places = placements.in(room);
		const arriving = arrival.current;
		if (!arriving) {
			// During a trip the engine is still in the old room
			if (room === onScreen.current) engine.setFigures(figures, places).catch(console.error);
			return;
		}
		arrival.current = null;
		onScreen.current = room;
		const { passages, collected, sky, celebration } = latest.current;
		engine
			.enterRoom(
				{ room: arriving.definition, figures, places, progress: { passages, collected }, sky, festivity: festivityOf(room, celebration) },
				arriving.from
			)
			.then(untilDrawn)
			.then(() => {
				setDefinition(arriving.definition);
				setMessage(translate(arriving.definition.title));
				setIsDark(false);
				setTrip((trip) => trip && { ...trip, lit: DOOR_BULBS, isOpen: true });
				travelling.current = false;
				// The button used to come here may be gone with the old room
				if (document.activeElement === document.body) engine.focus();
			})
			.catch((error: unknown) => {
				console.error(error);
				setStatus("failed");
			});
	}, [engine, figures, room, placements]);

	useEffect(() => {
		engine?.setProgress({ passages, collected });
	}, [engine, passages, collected]);

	useEffect(() => {
		engine?.setSky(sky);
	}, [engine, sky]);

	useEffect(() => {
		if (!engine || !definition) return;
		let left = false;
		const redress = async () => {
			// Not in the middle of a scene, a trip or with a figure in the hand
			if (!(await untilFree()) || left) return;
			const { room, figures, passages, collected, sky, placements } = latest.current;
			const festivity = festivityOf(room, celebration);
			if (engine.festivity === festivity) return;
			travelling.current = true;
			record(engine);
			await engine.redress({ room: definition, figures, places: placements.in(room), progress: { passages, collected }, sky, festivity });
			travelling.current = false;
		};
		redress().catch((error: unknown) => {
			console.error(error);
			setStatus("failed");
		});
		return () => {
			left = true;
		};
	}, [engine, definition, celebration, untilFree, record]);

	useEffect(() => {
		engine?.setReducedMotion(reducedMotion);
	}, [engine, reducedMotion]);

	useEffect(() => {
		if (!engine || choice === drawnFor.current) return;
		drawnFor.current = choice;
		quality.current = undefined;
		engine.chooseQuality(levelOf(choice));
	}, [engine, choice]);

	useEffect(() => {
		if (!revealed) return;
		const timer = setTimeout(() => setRevealed(null), REVEAL_MS);
		return () => clearTimeout(timer);
	}, [revealed]);

	useEffect(() => {
		if (!notice) return;
		const timer = setTimeout(() => setNotice(null), NOTICE_MS);
		return () => clearTimeout(timer);
	}, [notice]);

	const endTrip = useCallback(() => setTrip(null), []);

	const retry = useCallback(() => {
		recoveries.current = 0;
		quality.current = "low";
		setStatus("loading");
		setAttempt((n) => n + 1);
	}, []);

	return {
		engine, definition, status, retry, travel, goToDoor, receiveParcel, openParcel, isPresenting, skipScene, isSkipping, announce, confirm, isDark, trip, endTrip,
		objects, shown, message, notice, tagged, tapHeld, gesture, game, screen, revealed, handled,
	};
};

const OPPOSITE: Record<Side, Side> = { left: "right", right: "left", up: "down", down: "up", out: "in", in: "out" };
