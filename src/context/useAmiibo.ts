import { createContext, useContext } from "react";
import type { HouseParts } from "../logic/backup";
import type { Amiibo } from "./AmiiboContext";

/**
 * Defines the shape of the Context.
 * Includes state access and methods for data manipulation.
 */
interface AmiiboContextType {
	userAmiibos: Amiibo[];
	unlockAmiibo: (amiibo: Amiibo) => void;
	/** Downloads a backup. @returns whether there was something to save. */
	exportCollection: () => boolean;
	/**
	 * Replaces the saved collection, or deletes it with an empty list (callers
	 * confirm first). What else comes with it is seen when the page loads again.
	 */
	replaceCollection: (list: Amiibo[], house?: HouseParts | null) => void;
}

export const AmiiboContext = createContext<AmiiboContextType | undefined>(undefined);

/**
 * Hook to consume the Amiibo Context.
 */
export const useAmiibo = () => {
	const context = useContext(AmiiboContext);
	if (!context) throw new Error("useAmiibo must be used within an AmiiboProvider");
	return context;
};
