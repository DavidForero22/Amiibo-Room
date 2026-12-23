import type { ParseKeys } from "i18next";

/** A key of the translation files. A key that does not exist is a compile error. */
export type TextKey = ParseKeys;

export type TextParams = Record<string, string | number>;
