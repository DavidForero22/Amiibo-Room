import { useEffect, useState } from "react";
import type { TelescopeProps } from "./Telescope";

/** Downloads the telescope the first time someone looks through it. Until then, the room stays in sight. */
const TelescopeLoader: React.FC<TelescopeProps> = (props) => {
	const [Telescope, setTelescope] = useState<React.FC<TelescopeProps> | null>(null);
	const { close } = props.screen;

	useEffect(() => {
		let isWanted = true;
		import("./Telescope").then(
			(module) => isWanted && setTelescope(() => module.default),
			// No connection: back to the room, to try again
			() => isWanted && close(),
		);
		return () => {
			isWanted = false;
		};
	}, [close]);

	return Telescope && <Telescope {...props} />;
};

export default TelescopeLoader;
