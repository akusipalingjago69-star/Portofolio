import * as React from 'react';
import type { SelectFilterRoot } from "../filter-root/SelectFilterRoot.mjs";
import type { SelectFilterProviderOptions } from "./SelectFilterProviderOptions.mjs";
/**
 * What `Select.FilterProvider` hands to the root directly inside it: the filterable root
 * implementation (the provider is its only importer) and the filter props.
 */
export interface SelectFilterProviderContext {
  Root: typeof SelectFilterRoot;
  options: SelectFilterProviderOptions;
}
/** Non-null only directly below a provider. The root that consumes it resets it. */
export declare const SelectFilterProviderContext: React.Context<SelectFilterProviderContext | null>;