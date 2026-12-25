import i18n from "../i18n";

/**
 * Whether the page itself can show a notification. On Android the browsers only
 * take them from a service worker, and creating one here throws.
 */
export const canNotify = "Notification" in window && !/Android/.test(navigator.userAgent);

/** Says that there is a parcel, if the person asked for it. */
export const notifyParcel = () => {
	if (!canNotify || Notification.permission !== "granted") return;
	try {
		new Notification(i18n.t("common.appName"), {
			body: i18n.t("house.gift.notification"),
			lang: i18n.resolvedLanguage,
		});
	} catch (error) {
		// The house says it too
		console.warn(error);
	}
};
