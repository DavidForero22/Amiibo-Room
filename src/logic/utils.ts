import i18n from "../i18n";
import type { Amiibo } from "../context/AmiiboContext";
import { local } from "../storage";
import { STORAGE_KEYS } from "../storageKeys";

const API_URL = "https://amiiboapi.org/api/amiibo/?type=figure";
/** The list is small: past this, the server is not going to answer. */
const TIMEOUT_MS = 10_000;
const CACHE_TTL = 24 * 60 * 60 * 1000;

/** Unique figure id. `head` alone is shared by variants (e.g. Inkling / Inkling - Yellow). */
export const amiiboId = (a: Pick<Amiibo, "head" | "tail">) => a.head + a.tail;

export type ApiErrorCode = "network" | "server" | "timeout" | "unknown";

export class ApiError extends Error {
    code: ApiErrorCode;

    constructor(code: ApiErrorCode, message: string) {
        super(message);
        this.name = "ApiError";
        this.code = code;
    }
}

interface CatalogCache {
    savedAt: number;
    list: Amiibo[];
}

export const isAmiibo = (value: unknown): value is Amiibo => {
    if (typeof value !== "object" || value === null) return false;
    const a = value as Record<string, unknown>;
    return (
        typeof a.head === "string" &&
        typeof a.tail === "string" &&
        typeof a.name === "string" &&
        typeof a.image === "string" &&
        typeof a.gameSeries === "string"
    );
};

const isAmiiboList = (value: unknown): value is Amiibo[] =>
    Array.isArray(value) && value.every(isAmiibo);

/** Where the figures' images are, now and in collections saved before the API switch. */
const IMAGES = "https://raw.githubusercontent.com/8bitDream/AmiiboAPI/";
const KNOWN_IMAGES = [IMAGES, "https://raw.githubusercontent.com/N3evin/AmiiboAPI/"];

const isKnownImage = (address: unknown) => {
    if (typeof address !== "string" || !URL.canParse(address)) return false;
    // Resolved first, or "/../" could lead somewhere else
    const { href } = new URL(address);
    return KNOWN_IMAGES.some((known) => href.startsWith(known));
};

/** For figures that come in a file: whoever wrote it must not choose which servers the page calls. */
export const withKnownImages = (amiibo: Amiibo): Amiibo => {
    const { imgwebp, ...rest } = amiibo;
    const name = encodeURIComponent(`icon_${amiibo.head}-${amiibo.tail}.png`);
    return {
        ...rest,
        image: isKnownImage(amiibo.image) ? amiibo.image : `${IMAGES}master/images/${name}`,
        ...(isKnownImage(imgwebp) && { imgwebp }),
    };
};

/**
 * Returns the cached catalog if present and fresh, without touching the network.
 */
export const readCachedAmiiboList = (): Amiibo[] | null => {
    try {
        const raw = local.getItem(STORAGE_KEYS.catalog);
        if (!raw) return null;
        const cache = JSON.parse(raw) as CatalogCache;
        if (Date.now() - cache.savedAt > CACHE_TTL || !isAmiiboList(cache.list)) {
            return null;
        }
        return cache.list;
    } catch {
        return null;
    }
};

const isTimeout = (error: unknown) => error instanceof DOMException && error.name === "TimeoutError";

/**
 * Fetches the full figure catalog, using a 24h LocalStorage cache.
 * @throws {ApiError} with code "network" (offline / fetch failed), "timeout" (no answer) or "server" (bad status / unexpected payload).
 */
export const getFullAmiiboList = async (): Promise<Amiibo[]> => {
    const cached = readCachedAmiiboList();
    if (cached) return cached;

    let res: Response;
    try {
        res = await fetch(API_URL, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch (error) {
        throw new ApiError(isTimeout(error) ? "timeout" : "network", String(error));
    }

    if (!res.ok) {
        throw new ApiError("server", `HTTP ${res.status}`);
    }

    let json: unknown;
    try {
        json = await res.json();
    } catch (error) {
        // The limit also counts while the answer is arriving
        throw new ApiError(isTimeout(error) ? "timeout" : "server", `Invalid JSON: ${String(error)}`);
    }

    const list = (json as { amiibo?: unknown })?.amiibo;
    if (!isAmiiboList(list)) {
        throw new ApiError("server", "Unexpected response shape");
    }

    try {
        const cache: CatalogCache = { savedAt: Date.now(), list };
        local.setItem(STORAGE_KEYS.catalog, JSON.stringify(cache));
    } catch {
        // Cache is best-effort; quota errors must not break the unlock.
    }
    return list;
};

/**
 * Formats a duration in milliseconds as "HH:MM:SS".
 */
export const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${hours.toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
};

/**
 * Triggers a native browser notification if the user has granted permission.
 */
export const triggerBrowserNotification = () => {
    if ("Notification" in window && Notification.permission === "granted") {
        new Notification(i18n.t("common.appName"), {
            body: i18n.t("house.gift.notification"),
            lang: i18n.resolvedLanguage,
        });
    }
};
