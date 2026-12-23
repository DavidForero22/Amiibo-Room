import type { BuiltRoomId } from "../rooms";

const FILES = import.meta.glob<string>("./rooms/*.webp", { eager: true, query: "?url", import: "default" });

/** Picture of an empty room, for the map: `rooms/<room>.webp`, 480 pixels wide. */
export const photoOf = (room: BuiltRoomId): string | undefined => FILES[`./rooms/${room}.webp`];
