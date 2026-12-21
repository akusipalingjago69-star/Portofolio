import * as React from 'react';
import type { SelectFilterProviderOptions } from "../filter-provider/SelectFilterProviderOptions.mjs";
export interface SelectFilterDropdownProps extends SelectFilterProviderOptions {
  children?: React.ReactNode;
}
/**
 * Reads the select store, which is only available below the select root, and hands the filter
 * engine the list the select navigates and the command that moves its highlight. The query is
 * owned here; the select root keeps sole ownership of the open state and the selection.
 */
export declare function SelectFilterDropdown(props: SelectFilterDropdownProps): React.JSX.Element;