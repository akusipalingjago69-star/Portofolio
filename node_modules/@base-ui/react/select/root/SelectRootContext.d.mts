import * as React from 'react';
import type { SelectStore } from "../store.mjs";
export declare const SelectRootContext: React.Context<SelectStore | undefined>;
export declare const SelectSelectionContext: React.Context<{
  value: any;
  multiple: boolean;
} | null>;
export declare const SelectDisabledContext: React.Context<boolean>;
export declare function useSelectRootContext(): SelectStore;
export declare function useSelectSelectionContext(): {
  value: any;
  multiple: boolean;
};
export declare function useSelectDisabledContext(): boolean;