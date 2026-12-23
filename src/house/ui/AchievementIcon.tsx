import type { IconType } from "react-icons";
import {
	IoBedOutline, IoBookOutline, IoCameraOutline, IoCarOutline, IoCubeOutline, IoFlameOutline, IoGameControllerOutline,
	IoHomeOutline, IoLeafOutline, IoLockClosedOutline, IoMailOutline, IoMoonOutline, IoRestaurantOutline, IoShirtOutline, IoWaterOutline,
} from "react-icons/io5";
import type { Place, Rarity } from "../achievements/catalogue";

/** Stand-ins, one per place, until each achievement has its own drawing. */
const ICONS: Record<Place, IconType> = {
	house: IoHomeOutline,
	outside: IoMailOutline,
	bedroom: IoBedOutline,
	kitchen: IoRestaurantOutline,
	bathroom: IoWaterOutline,
	laundry: IoShirtOutline,
	livingRoom: IoFlameOutline,
	arcade: IoGameControllerOutline,
	garage: IoCarOutline,
	greenhouse: IoLeafOutline,
	library: IoBookOutline,
	darkroom: IoCameraOutline,
	attic: IoCubeOutline,
	roof: IoMoonOutline,
};

interface Props {
	place: Place;
	/** Without it, it is still to be won. */
	rarity?: Rarity;
}

/** The medal of an achievement. The only place to change to give them their final look. */
const AchievementIcon: React.FC<Props> = ({ place, rarity }) => {
	const Icon = rarity ? ICONS[place] : IoLockClosedOutline;
	return (
		<span className="house-medal" data-rarity={rarity} aria-hidden="true">
			<Icon />
		</span>
	);
};

export default AchievementIcon;
