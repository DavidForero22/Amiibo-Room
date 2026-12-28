import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import "@fontsource/dotgothic16/latin.css";
import { useAmiibo } from "../context/useAmiibo";
import { useMotion } from "../context/useMotion";
import type { Figure } from "../house/engine/figures/figure";
import { graphics } from "../house/engine/graphics";
import type { Carry } from "../house/engine/HouseEngine";
import { DOORSTEP } from "../house/plan";
import { isOpen, isOutdoors, isSecret } from "../house/planQueries";
import { BUILT_ROOMS, type BuiltRoomId } from "../house/rooms";
import { toFigure } from "../house/state/figures";
import { DRAWER } from "../house/state/placements";
import AboutSign from "../house/ui/AboutSign";
import AchievementNotice from "../house/ui/AchievementNotice";
import Achievements from "../house/ui/Achievements";
import Doorway from "../house/ui/Doorway";
import Drawer from "../house/ui/Drawer";
import GameButtons from "../house/ui/GameButtons";
import GestureButton from "../house/ui/GestureButton";
import GiftAction from "../house/ui/GiftAction";
import GraphicsHelp from "../house/ui/GraphicsHelp";
import Minimap from "../house/ui/Minimap";
import Options from "../house/ui/Options";
import PrivacyNotice from "../house/ui/PrivacyNotice";
import RoomStatus from "../house/ui/RoomStatus";
import RoomTools from "../house/ui/RoomTools";
import TapControls from "../house/ui/TapControls";
import SkipButton from "../house/ui/SkipButton";
import MirrorScreen from "../house/ui/MirrorScreen";
import TelescopeLoader from "../house/ui/TelescopeLoader";
import { useAchievements } from "../house/ui/useAchievements";
import { useCarrying } from "../house/ui/useCarrying";
import { useCatalog } from "../house/ui/useCatalog";
import { useDelivery } from "../house/ui/useDelivery";
import { useFestivities } from "../house/ui/useFestivities";
import { useHouse } from "../house/ui/useHouse";
import { useHouseAchievements } from "../house/ui/useHouseAchievements";
import { useHouseEngine } from "../house/ui/useHouseEngine";
import { useKeyHints } from "../house/ui/useKeyHints";
import { useMoving } from "../house/ui/useMoving";
import { usePanels } from "../house/ui/usePanels";
import { useQuality } from "../house/ui/useQuality";
import { useSingleKeys } from "../house/ui/useSingleKeys";
import { useSky } from "../house/ui/useSky";
import { useSwitch } from "../house/ui/useSwitch";
import { useTestMode } from "../house/ui/useTestMode";
import { useWrittenMoves } from "../house/ui/useWrittenMoves";
import { uncover } from "../intro";
import { useIntroPlaying } from "../intro/useIntroPlaying";
import { hasNewDamage, readDamaged } from "../logic/collection";
import { useGift } from "../logic/useGift";
import FigureImage from "../modules/FigureImage";
import { CODE_URL, GUIDE_URLS } from "../seo/pages";
import { useHead } from "../seo/useHead";
import { takeChange } from "../logic/lastChange";
import { isSaving, session } from "../storage";
import { STORAGE_KEYS } from "../storageKeys";
import "../styles/house.css";
import "../styles/house-achievements.css";
import "../styles/house-stamp-sheet.css";

/** Only downloaded when the test mode is turned on. */
const DevPanel = lazy(() => import("../house/dev/DevPanel"));

/** The address that opens the privacy notice, for links from outside. */
const PRIVACY_HASH = "#privacy";

/** The 3D house, one room at a time. New figures come in a parcel, at the front door. */
const House = () => {
	const { t, i18n } = useTranslation();
	const { userAmiibos } = useAmiibo();
	const { reduceMotion } = useMotion();
	const [samples, setSamples] = useState<Figure[]>([]);
	const [dialog, setDialog] = useState<"achievements" | "options" | "graphics" | "privacy" | null>(() =>
		window.location.hash === PRIVACY_HASH ? "privacy" : null
	);
	const [optionsOpener, setOptionsOpener] = useState<HTMLElement | null>(null);
	/** Said once per visit, and always there in the options. */
	const [isSlownessTold, setIsSlownessTold] = useState(
		() => graphics() !== "software" || session.getItem(STORAGE_KEYS.houseGraphicsSeen) !== null
	);
	/** Said on finding it, and until there are figures again. */
	const [isDamaged] = useState(() => readDamaged() !== null);
	const catalog = useCatalog();
	const gift = useGift(catalog);
	/** The last one to come out of a parcel, until it is seen in its room. */
	const [newcomer, setNewcomer] = useState<{ figure: Figure; home: BuiltRoomId } | null>(null);
	const container = useRef<HTMLDivElement>(null);
	const tag = useRef<HTMLDivElement>(null);
	const drawer = useRef<HTMLElement>(null);
	const gestureButton = useRef<HTMLButtonElement>(null);

	const home = useHouse(userAmiibos, samples, catalog?.length);
	const { room, enter, visited, collected, catalogSize, placements, isSaved, all, figures, inDrawer, passages, roomForNew } = home;
	const [isTesting, setIsTesting] = useState(false);
	const { won, news, dismiss, achieve, winSample, winAll, loseAll } = useAchievements(isTesting);
	const { move, moveByDoor } = useHouseAchievements(home, achieve);
	const weather = useSky();
	const festivities = useFestivities();
	const writtenMoves = useWrittenMoves();
	const tapMoves = useSwitch(STORAGE_KEYS.houseTapMoves);
	const areLettersOn = useSingleKeys();
	const quality = useQuality();
	const keyHints = useKeyHints();
	const isTestMode = useTestMode();
	/** Tapping figures puts them in the drawer. It ends when the drawer closes. */
	const [isQuick, setIsQuick] = useState(false);
	const house = useHouseEngine({
		room, figures, passages, collected, sky: weather.sky, celebration: festivities.shown, placements, isSaved, onRoom: enter, onMove: moveByDoor,
		reducedMotion: reduceMotion, quality: quality.choice, writesMoves: writtenMoves.isOn, container, tag, gestureButton,
		onOpenParcel: () => void openParcel(),
		onCarry: (figure) => carry(figure),
		onDrop: (carry) => dropOnPage(carry),
		onKeep: (figure) => place(figure, DRAWER),
		onAchieve: achieve,
	});
	const { engine, definition, status, gesture, game, screen, revealed, notice, tagged, tapHeld, isPresenting, isSkipping, skipScene } = house;
	const isOnShow = isPresenting || game !== null || screen !== null;
	const panels = usePanels(status === "ready" && !isOnShow);
	const { isMapOpen, isDrawerOpen, toggle } = panels;
	const { carried, over, picture, carry, targetAt } = useCarrying(panels);
	const { place, takeAllOut, canTake, dropPointOf } = useMoving({
		house: { ...home, move }, engine, panels, drawer, announce: house.announce, confirm: house.confirm, achieve,
	});
	if (isQuick && !isDrawerOpen) setIsQuick(false);
	if (newcomer && (room === newcomer.home || placements.roomOf(newcomer.figure.id) !== newcomer.home)) setNewcomer(null);
	const isPanelOpen = isMapOpen || isDrawerOpen;
	/** The main action makes way for the map and the drawer, but a gesture needs its button. */
	const isActAway = isPanelOpen && !gesture;
	const title = definition?.title ?? "house.bedroom.title";
	const isCovered = useIntroPlaying();
	const delivery = useDelivery(gift, isCovered ? null : engine, house.receiveParcel);
	const { isThere, isArriving, sample } = delivery;

	useHead();

	useEffect(() => {
		if (status !== "loading") uncover();
	}, [status]);

	useEffect(() => {
		engine?.setLabel(areLettersOn ? `${t("house.ui.canvas")} ${t("house.ui.canvasLetters")}` : t("house.ui.canvas"));
	}, [t, engine, areLettersOn]);

	useEffect(() => {
		engine?.setMovesByTap(tapMoves.isOn);
	}, [engine, tapMoves.isOn]);

	useEffect(() => {
		engine?.setGiftReady(isThere);
		// Also on entering a room, which starts without knowing it
	}, [engine, isThere, definition]);

	useEffect(() => {
		engine?.setKeepsOnTap(isQuick);
	}, [engine, isQuick]);

	const { announce } = house;
	useEffect(() => {
		if (status !== "ready" || isCovered) return;
		const change = takeChange();
		if (change) announce(t(`house.options.done.${change.kind}`, { count: change.count }));
	}, [status, isCovered, announce, t]);

	const openOptions = (opener: HTMLElement) => {
		setOptionsOpener(opener);
		setDialog("options");
	};

	const closeGraphics = () => {
		session.setItem(STORAGE_KEYS.houseGraphicsSeen, "1");
		setIsSlownessTold(true);
		setDialog(null);
	};

	const closePrivacy = () => {
		if (window.location.hash === PRIVACY_HASH) window.history.replaceState(null, "", window.location.pathname + window.location.search);
		// Back to where it was opened from
		setDialog(optionsOpener ? "options" : null);
	};

	const openParcel = async () => {
		if (gift.isDrawing || !isThere) return;
		const amiibo = sample ? null : await gift.draw();
		const figure = sample ?? (amiibo && toFigure(amiibo));
		if (!figure) return;
		const home = roomForNew();
		const isOpened = await house.openParcel(figure, home, () => {
			if (amiibo) return void gift.claim(amiibo);
			addSamples([figure]);
			delivery.clearSample();
		});
		if (!isOpened) return;
		if (home) setNewcomer({ figure, home });
		const opened = BUILT_ROOMS.find(
			(id) => !isSecret(id) && !isOpen(id, collected, catalogSize) && isOpen(id, collected + 1, catalogSize)
		);
		if (opened) house.announce(t("house.say.opened", { room: t(`house.${opened}.name`) }));
		else if (home) house.announce(t("house.say.movedIn", { name: figure.name, room: t(`house.${home}.name`) }));
	};

	/** @returns whether a figure was let go over something of the page. */
	const dropOnPage = (carry: Carry) => {
		const target = targetAt(carry);
		if (target && target !== "map" && target !== "mapButton") place(carry.figure, target, target === DRAWER ? carry : undefined);
		return target !== null;
	};

	const addSamples = (added: Figure[]) => {
		setIsTesting(true);
		setSamples((samples) => [...samples, ...added]);
	};
	const sendSample = (sample: Figure) => {
		setIsTesting(true);
		delivery.sendSample(sample);
	};

	/** A made up sky or festivity is testing too: what it wins is not saved. */
	const trySky: typeof weather.setSample = (sample) => {
		if (sample) setIsTesting(true);
		weather.setSample(sample);
	};
	const tryFestivity: typeof festivities.setSample = (sample) => {
		if (sample) setIsTesting(true);
		festivities.setSample(sample);
	};

	const hasDrawer = collected > 0;
	const isPictureSeen = carried !== null && (over !== null || isMapOpen || placements.roomOf(carried.id) === DRAWER);

	const count =
		!isOutdoors(room) && house.shown < collected
			? t("house.ui.figuresShown", { shown: house.shown, total: collected })
			: t("house.ui.figures", { count: collected });

	return (
		<main
			className="house"
			data-presenting={isOnShow || undefined}
			data-map={isMapOpen || undefined}
			data-drawer={hasDrawer ? (isDrawerOpen ? "open" : "closed") : undefined}
		>
			<div className="house-stage" ref={container} inert={screen !== null} />
			<div className="house-dark" data-on={house.isDark || isSkipping || undefined} data-quick={isPresenting || undefined} />
			{house.trip && <Doorway key={house.trip.to} trip={house.trip} stage={container} onEnd={house.endTrip} />}
			{/* Hidden to screen readers: the name is announced, and the G key does the same as the button */}
			<div className="house-tag" ref={tag} data-on={tagged !== null || undefined} aria-hidden="true">
				{tagged && (
					<>
						<span>{tagged.name}</span>
						<button type="button" tabIndex={-1} onClick={() => place(tagged, DRAWER)}>
							{t("house.drawer.keep")}
						</button>
					</>
				)}
			</div>
			<p className="visually-hidden" role="status">
				{status === "ready" && isThere && t("house.say.delivered")}
			</p>
			<p className="visually-hidden" role="status">
				{revealed ? revealed.name : house.message}
			</p>

			<header className="house-title">
				<h1>{t(status === "failed" ? "common.appName" : title)}</h1>
				{status === "ready" && <p>{count}</p>}
				{status === "ready" && !isOnShow && !isSaving && <p className="house-hint">{t("house.ui.unsaved")}</p>}
				{status === "ready" && !isOnShow && isDamaged && (collected === 0 || hasNewDamage()) && (
					<p className="house-hint" role="alert">{t("house.ui.damaged")}</p>
				)}
				{status === "ready" && !isOnShow && (
					<RoomStatus
						notice={notice}
						tapHeld={tapHeld}
						movesByTap={tapMoves.isOn}
						isArriving={isArriving}
						isComplete={!isPanelOpen && !isThere && gift.isComplete}
						isFirstWaiting={!isPanelOpen && collected === 0 && isThere && room !== DOORSTEP}
						isHouseEmpty={!isPanelOpen && collected === 0 && !isThere && !isArriving}
						isEmpty={!isPanelOpen && collected > 0 && house.shown === 0 && !isOutdoors(room)}
						needsTip={!isPanelOpen && house.shown > 0 && !house.handled}
					/>
				)}
			</header>

			{status === "loading" && <p className="house-cover">{t("house.ui.loading")}</p>}
			{status === "failed" && (
				<div className="house-cover">
					<div role="alert">
						<h2>{t("house.ui.failed.title")}</h2>
						<p>{t("house.ui.failed.body")}</p>
					</div>
					<button type="button" className="house-go" onClick={house.retry}>
						<span>{t("house.ui.failed.retry")}</span>
					</button>
					{graphics() !== "hardware" && (
						<button type="button" className="house-cover-options" onClick={() => setDialog("graphics")}>
							{t("house.graphics.how")}
						</button>
					)}
					<button type="button" className="house-cover-options" onClick={({ currentTarget }) => openOptions(currentTarget)}>
						{t("house.options.title")}
					</button>
					{/* Search engines have no 3D: this is all that they can read */}
					<div className="house-cover-about">
						<p>{t("seo.home.description")}</p>
						<p>{t("seo.home.more")}</p>
						<a href={GUIDE_URLS[i18n.resolvedLanguage === "es" ? "es" : "en"]}>{t("seo.home.guide")}</a>
						<a href={CODE_URL}>{t("seo.home.code")}</a>
					</div>
				</div>
			)}

			{status === "ready" && engine && definition && (
				<>
					<ul className="house-objects" aria-label={t("house.ui.objects")}>
						{house.objects.map(({ id, label, tap }) => (
							<li key={`${label} ${id}`}>
								<button type="button" onClick={tap}>
									{t("house.ui.useObject", { name: t(label) })}
								</button>
							</li>
						))}
					</ul>
					<Minimap
						isOpen={isMapOpen}
						onToggle={() => toggle("map")}
						room={room}
						collected={collected}
						catalogSize={catalogSize}
						visited={visited}
						livingIn={(id) => all.filter((figure) => placements.roomOf(figure.id) === id)}
						hasParcel={isThere}
						over={over}
						canTake={canTake}
						onGo={(to) => void house.travel(to)}
					/>
					<RoomTools
						engine={engine}
						hasFigures={!isOutdoors(room)}
						hasKeys={!isOnShow && !isMapOpen && !isCovered}
						onAchievements={() => setDialog("achievements")}
						onOptions={openOptions}
					/>
					{tapMoves.isOn && !isOnShow && !isMapOpen && (
						<TapControls engine={engine} held={tapHeld} onKeep={(figure) => place(figure, DRAWER)} />
					)}
					{hasDrawer && (
						<Drawer
							ref={drawer}
							figures={inDrawer}
							isOpen={isDrawerOpen}
							isSprung={panels.isDrawerSprung}
							closesWithEscape={isDrawerOpen && !isMapOpen}
							carried={carried}
							isOver={over === DRAWER}
							isQuick={isQuick}
							canTakeOut={canTake(room)}
							reducedMotion={reduceMotion}
							dropPointOf={dropPointOf}
							onToggle={() => toggle("drawer")}
							onQuick={() => setIsQuick(!isQuick)}
							onTakeOut={(figure) => place(figure, room)}
							onTakeAllOut={takeAllOut}
							onCarry={carry}
							onDrop={(carry) => dropOnPage(carry) || place(carry.figure, room, carry)}
						/>
					)}
					{/* Far from its button, not to cover what is being touched */}
					{gesture && !game && !screen && (
						<p className="house-hint house-gesture-hint" id="house-gesture-hint">
							{t(gesture.hint)}
						</p>
					)}
					{isPresenting && !isSkipping && <SkipButton hasKey={!gesture} onSkip={skipScene} />}
					{game && !screen && <GameButtons game={game} />}
					<div className="house-act" data-away={isActAway || tapHeld !== null || undefined}>
						{screen || game ? null : gesture ? (
							<GestureButton engine={engine} gesture={gesture} ref={gestureButton} />
						) : (
							!isPresenting &&
							!isArriving && (
								<GiftAction
									gift={gift}
									isThere={isThere}
									isAtDoor={room === DOORSTEP}
									// Its name goes first, in the same place
									newcomer={newcomer && !revealed ? newcomer.figure.name : null}
									onGo={() => void house.goToDoor()}
									onOpen={() => void openParcel()}
									onVisit={() => newcomer && void house.travel(newcomer.home)}
									onSay={house.announce}
								/>
							)
						)}
					</div>
					{isTestMode && (
						<Suspense fallback={null}>
							<DevPanel
								engine={engine}
								figures={all}
								catalog={catalog ?? []}
								onAdd={addSamples}
								onParcel={sendSample}
								onSky={trySky}
								onFestivity={tryFestivity}
								onAchievement={winSample}
								onAllAchievements={winAll}
								onNoAchievements={loseAll}
							/>
						</Suspense>
					)}
				</>
			)}

			{screen?.id === "telescope" && <TelescopeLoader screen={screen} reducedMotion={reduceMotion} hasArrows={tapMoves.isOn} onAchieve={achieve} />}
			{screen?.id === "mirror" && <MirrorScreen screen={screen} />}
			{screen?.id === "about" && <AboutSign screen={screen} />}
			{dialog === "achievements" && <Achievements won={won} visited={visited} onClose={() => setDialog(null)} />}
			{dialog === "options" && (
				<Options
					opener={optionsOpener}
					writtenMoves={writtenMoves}
					tapMoves={tapMoves}
					keyHints={keyHints}
					quality={quality}
					weather={weather}
					festivities={festivities}
					onClose={() => setDialog(null)}
					onGraphics={() => setDialog("graphics")}
					onPrivacy={() => setDialog("privacy")}
				/>
			)}
			{dialog === "privacy" && !isCovered && <PrivacyNotice onClose={closePrivacy} />}
			{(dialog === "graphics" || (status === "ready" && !isCovered && !isSlownessTold && !dialog)) && (
				<GraphicsHelp onClose={closeGraphics} />
			)}
			<AchievementNotice
				news={news}
				isReady={status === "ready" && !isCovered}
				// The name of a new figure is there after skipping its scene, and it goes first
				isAway={(isOnShow && screen === null) || revealed !== null || dialog === "achievements" || isPanelOpen}
				sound={engine?.sound}
				onTold={dismiss}
			/>

			{/* Over the room it is the figure itself that is seen */}
			<div className="house-carried" ref={picture} data-on={isPictureSeen || undefined} data-small={over !== null || undefined} aria-hidden="true">
				{carried && <FigureImage amiibo={carried} alt="" loading="eager" />}
			</div>

			{revealed && (
				<div className="house-reveal" aria-hidden="true">
					<strong>{revealed.name}</strong>
					<span>{revealed.series}</span>
				</div>
			)}
		</main>
	);
};

export default House;
