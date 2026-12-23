import { useSyncExternalStore } from "react";
import { isIntroPlaying, onIntroEnd } from ".";

/** Whether the intro covers the page, for whatever should wait until it can be seen. */
export const useIntroPlaying = () => useSyncExternalStore(onIntroEnd, isIntroPlaying);
