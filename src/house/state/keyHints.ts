/** Written in the page, so that the styles hide the keys and the 3D screens know it too. */
export const showKeys = (on: boolean) => {
	document.documentElement.dataset.keys = on ? "on" : "off";
};

export const areKeysShown = () => document.documentElement.dataset.keys === "on";
