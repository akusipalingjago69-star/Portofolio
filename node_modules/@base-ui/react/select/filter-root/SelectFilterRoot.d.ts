import type { SelectRoot } from "../root/SelectRoot.js";
import type { SelectFilterProviderOptions } from "../filter-provider/SelectFilterProviderOptions.js";
export interface SelectFilterRootProps<Value, Multiple extends boolean | undefined = false> extends SelectRoot.Props<Value, Multiple> {
  /** The props of `Select.FilterProvider`, kept apart since the query's `value` would clash. */
  filterOptions: SelectFilterProviderOptions;
}
export declare namespace SelectFilterRoot {
  type Props<Value, Multiple extends boolean | undefined = false> = SelectFilterRootProps<Value, Multiple>;
}