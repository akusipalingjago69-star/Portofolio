import type * as React from 'react';
/**
 * Routes keys for a filterable menu's input, which holds real focus while the list is navigated
 * with `aria-activedescendant`. Keys reaching the input, and those an item that received real
 * focus from assistive technology hands back, go through here; the trigger relays only the
 * vertical arrows while the popup is open. Navigation runs the menu's own `useListNavigation`
 * handler directly.
 */
export declare function useMenuFilterKeyDown(hasValue: boolean): (event: React.KeyboardEvent<HTMLElement>) => void;