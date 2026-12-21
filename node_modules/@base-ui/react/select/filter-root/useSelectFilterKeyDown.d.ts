import type * as React from 'react';
/**
 * Routes keys for a filterable select's input, which holds real focus while the list is
 * navigated with `aria-activedescendant`. Keys reaching the input, and those an option that
 * received real focus from assistive technology hands back, go through here. Navigation runs the
 * select's own `useListNavigation` handler directly.
 */
export declare function useSelectFilterKeyDown(hasValue: boolean): (event: React.KeyboardEvent<HTMLElement>) => void;