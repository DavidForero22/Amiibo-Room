import { createContext, useContext } from "react";

interface MotionContextType {
	/** True when animations are reduced (user choice, else the OS setting). */
	reduceMotion: boolean;
	toggleMotion: () => void;
}

export const MotionContext = createContext<MotionContextType | undefined>(undefined);

export const useMotion = () => {
	const context = useContext(MotionContext);
	if (!context) throw new Error("useMotion must be used within a MotionProvider");
	return context;
};
