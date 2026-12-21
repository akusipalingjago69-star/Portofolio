declare function useFormatLocaleModern(locale: Intl.LocalesArgument | undefined): string | Intl.Locale | readonly (string | Intl.Locale)[] | undefined;
/**
 * The server can't know the visitor's locale, so format with a fixed one until hydration finishes.
 * The server markup then matches the hydration render, and the visitor's locale is applied after.
 * React 17 can't tell hydration from a client-only mount, so it keeps the runtime locale.
 */
export declare const useFormatLocale: typeof useFormatLocaleModern;
export {};