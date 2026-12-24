import { useTranslation } from "react-i18next";
import { IoArrowDown, IoChevronDown } from "react-icons/io5";
import { PLACES, type Place, type Rarity } from "../../achievements/catalogue";
import { INKS } from "../../achievements/stamps";
import { RARITIES } from "../../achievements/stamps/stamp";
import { hasFilters, matches, orderedBy, ORDERS, RARITY_FILTERS, starsOf, type Stamp, type View } from "./sheetOrder";

const UNKNOWN_INKS = { a: "#8a8086", b: "#c9c0c4" };

interface Props {
	stamps: readonly Stamp[];
	view: View;
	/** "???" while the room is a secret. */
	placeName: (place: Place) => string;
	isPlaceKnown: (place: Place) => boolean;
	onChange: (view: View) => void;
}

/** In what order the stamps are. */
export const SheetOrder: React.FC<Pick<Props, "view" | "onChange">> = ({ view, onChange }) => {
	const { t } = useTranslation();
	return (
		<div className="sheet-order" role="group" aria-label={t("house.achievements.order.title")}>
			{ORDERS.map((order) => (
				<button key={order} type="button" aria-pressed={view.order === order} onClick={() => onChange(orderedBy(view, order))}>
					{t(`house.achievements.order.${order}.name`)}
				</button>
			))}
			<button
				type="button"
				className="sheet-direction"
				data-descending={view.isDescending || undefined}
				onClick={() => onChange(orderedBy(view, view.order))}
			>
				<IoArrowDown aria-hidden="true" />
				<span>{t(`house.achievements.order.${view.order}.${view.isDescending ? "down" : "up"}`)}</span>
			</button>
		</div>
	);
};

interface FilterProps extends Props {
	isOpen: boolean;
	onToggle: (isOpen: boolean) => void;
}

/** Which stamps are seen. They change at once, with the menu still open. */
export const SheetFilters: React.FC<FilterProps> = ({ stamps, view, placeName, isPlaceKnown, isOpen, onChange, onToggle }) => {
	const { t } = useTranslation();
	const isOn = hasFilters(view);
	const chosen = [
		...(view.place ? [placeName(view.place)] : []),
		...RARITY_FILTERS.filter((rarity) => view.rarities.includes(rarity)).map((rarity) => t(`house.achievements.rarity.${rarity}`)),
	].join(", ");

	const toggleRarity = (rarity: Rarity) =>
		onChange({ ...view, rarities: view.rarities.includes(rarity) ? view.rarities.filter((one) => one !== rarity) : [...view.rarities, rarity] });

	return (
		<div className="sheet-filters">
			<button
				type="button"
				data-on={isOn || undefined}
				aria-expanded={isOpen}
				aria-controls="sheet-filters"
				aria-label={isOn ? t("house.achievements.filter.active", { filters: chosen }) : undefined}
				onClick={() => onToggle(!isOpen)}
			>
				<span>{isOn ? chosen : t("house.achievements.filter.title")}</span>
				<IoChevronDown aria-hidden="true" />
			</button>
			<div id="sheet-filters" data-open={isOpen || undefined}>
				<h3>{t("house.achievements.order.rarity.name")}</h3>
				<div className="sheet-rarities" role="group" aria-label={t("house.achievements.order.rarity.name")}>
					{RARITY_FILTERS.map((rarity) => {
						const isPressed = view.rarities.includes(rarity);
						return (
							<button
								key={rarity}
								type="button"
								style={{ "--rarity": RARITIES[rarity].frame } as React.CSSProperties}
								aria-pressed={isPressed}
								disabled={!isPressed && !stamps.some((stamp) => matches(stamp, { rarities: [rarity], place: view.place }))}
								onClick={() => toggleRarity(rarity)}
							>
								{t(`house.achievements.rarity.${rarity}`)} <i aria-hidden="true">{"★".repeat(starsOf(rarity))}</i>
							</button>
						);
					})}
				</div>
				<h3>{t("house.achievements.order.place.name")}</h3>
				<div className="sheet-places" role="group" aria-label={t("house.achievements.order.place.name")}>
					{PLACES.map((place) => {
						const there = stamps.filter((stamp) => matches(stamp, { rarities: view.rarities, place }));
						const isPressed = view.place === place;
						const { a, b } = isPlaceKnown(place) ? INKS[place] : UNKNOWN_INKS;
						return (
							<button
								key={place}
								type="button"
								aria-pressed={isPressed}
								disabled={!isPressed && !there.length}
								onClick={() => onChange({ ...view, place: isPressed ? null : place })}
							>
								<i aria-hidden="true" style={{ background: `radial-gradient(circle, ${b} 0 34%, ${a} 37%)` }} />
								<span>{placeName(place)}</span>
								<small>{there.filter(({ wonAt }) => wonAt).length}/{there.length}</small>
							</button>
						);
					})}
				</div>
				<button type="button" className="sheet-clear" disabled={!isOn} onClick={() => onChange({ ...view, rarities: [], place: null })}>
					{t("house.achievements.filter.clear")}
				</button>
			</div>
		</div>
	);
};
