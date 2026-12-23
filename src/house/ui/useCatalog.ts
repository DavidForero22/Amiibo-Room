import { useEffect, useState } from "react";
import type { Amiibo } from "../../context/AmiiboContext";
import { getFullAmiiboList, readCachedAmiiboList } from "../../logic/utils";

/** Every figure there is, or null until it is known. */
export const useCatalog = (): readonly Amiibo[] | null => {
	const [catalog, setCatalog] = useState<readonly Amiibo[] | null>(readCachedAmiiboList);
	useEffect(() => {
		// Offline there is no list: the house works the same, and the gift says what is wrong
		getFullAmiiboList().then(setCatalog).catch(() => {});
	}, []);
	return catalog;
};
