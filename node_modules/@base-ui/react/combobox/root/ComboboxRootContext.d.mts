import * as React from 'react';
import type { ComboboxStore } from "../store.mjs";
export interface ComboboxDerivedItemsContext {
  hasItems: boolean;
  filteredItems: any[];
  /**
   * `filteredItems` flattened across groups and projected to selection values. Identical to the
   * items themselves unless `items` is a `createItems()` collection.
   */
  flatFilteredValues: any[];
}
export declare const ComboboxRootContext: React.Context<ComboboxStore | undefined>;
export declare const ComboboxDerivedItemsContext: React.Context<ComboboxDerivedItemsContext | undefined>;
export declare const ComboboxHasItemsContext: React.Context<boolean>;
export declare const ComboboxInputValueContext: React.Context<string | number | readonly string[] | undefined>;
export declare const ComboboxDisabledContext: React.Context<boolean>;
export declare function useComboboxRootContext(): ComboboxStore;
export declare function useComboboxDerivedItemsContext(): ComboboxDerivedItemsContext;
export declare function useComboboxInputValueContext(): string | number | readonly string[] | undefined;
export declare function useComboboxHasItemsContext(): boolean;
export declare function useComboboxDisabledContext(): boolean;