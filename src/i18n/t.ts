import { esCO } from "./messages/es-CO";

export type Locale = "es-CO";

const messagesByLocale = {
  "es-CO": esCO,
} as const satisfies Record<Locale, unknown>;

type Messages = (typeof messagesByLocale)["es-CO"];

type Join<K extends string, P extends string> = P extends "" ? K : `${K}.${P}`;

type MessageKey<T> = T extends string
  ? never
  : {
      [K in keyof T & string]: T[K] extends string ? K : Join<K, MessageKey<T[K]>>;
    }[keyof T & string];

export type I18nKey = MessageKey<Messages>;

export type I18nParams = Record<string, string | number>;

function getByPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc == null || typeof acc !== "object") return undefined;
    return (acc as Record<string, unknown>)[key];
  }, obj);
}

function interpolate(template: string, params?: I18nParams): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_match, key: string) => {
    const value = params[key];
    return value === undefined || value === null ? `{${key}}` : String(value);
  });
}

export function t(key: I18nKey, params?: I18nParams, locale: Locale = "es-CO"): string {
  const dict = messagesByLocale[locale];
  const value = getByPath(dict, key);

  if (typeof value !== "string") {
    // Visible failure mode (still type-safe) if runtime dict is out of sync.
    return `⟦${key}⟧`;
  }

  return interpolate(value, params);
}


