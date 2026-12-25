import { useCallback, useSyncExternalStore } from "react";
import { canNotify } from "../logic/notifications";

export type NotificationStatus = "unsupported" | "default" | "granted" | "denied";

const listeners = new Set<() => void>();

const readStatus = (): NotificationStatus => (canNotify ? Notification.permission : "unsupported");

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => listeners.delete(listener);
};

/**
 * UI-side wrapper around the browser Notification permission. A tiny shared
 * store keeps every place that asks for it in sync.
 */
export const useNotifications = () => {
	const status = useSyncExternalStore(subscribe, readStatus);

	const request = useCallback(async (): Promise<NotificationStatus> => {
		if (readStatus() === "default") await Notification.requestPermission();
		listeners.forEach((listener) => listener());
		return readStatus();
	}, []);

	return { status, request };
};
