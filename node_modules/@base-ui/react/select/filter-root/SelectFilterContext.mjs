'use client';

import _formatErrorMessage from "@base-ui/utils/formatErrorMessage";
import * as React from 'react';
import { EMPTY_OBJECT } from '@base-ui/utils/empty';
import { SelectRootContext } from "../root/SelectRootContext.mjs";

/**
 * The filter implementation that the filterable root hands to the parts below it. Only the root
 * that `Select.FilterProvider` renders imports it, so a plain select never bundles it.
 */

/** Static below a filter root: the implementation never changes, so subscribers never re-render. */
export const SelectFilterImplContext = /*#__PURE__*/React.createContext(null);

/** The filter implementation when the select is filterable, otherwise `null`. */
if (process.env.NODE_ENV !== "production") SelectFilterImplContext.displayName = "SelectFilterImplContext";
export function useSelectFilterImpl() {
  const impl = React.useContext(SelectFilterImplContext);
  // A plain select nested inside a filterable one keeps its own parts.
  return React.useContext(SelectRootContext)?.context.filterable ? impl : null;
}

/** Throws when a filter part renders in a select that isn't wrapped in `Select.FilterProvider`. */
export function useSelectFilterPart(part) {
  if (useSelectFilterImpl() === null) {
    throw new Error(process.env.NODE_ENV !== "production" ? _formatErrorMessage(105, part, "<Select.%s> must be placed in a select wrapped in <Select.FilterProvider>. It reads the filter query and the matching items from the provider, which a plain select does not have. Wrap the <Select.Root> it belongs to in <Select.FilterProvider>. See https://base-ui.com/react/components/select#filtering") : _formatErrorMessage(105, part));
  }
}

/** The hook a plain select's trigger calls in place of the injected one. */
export function useUnfilteredTriggerProps() {
  return EMPTY_OBJECT;
}
// The engine's own context check fires first when a part renders outside the provider.
export const SelectFilterNavigationContext = /*#__PURE__*/React.createContext({
  virtualPressRef: {
    current: false
  }
});
if (process.env.NODE_ENV !== "production") SelectFilterNavigationContext.displayName = "SelectFilterNavigationContext";
export function useSelectFilterNavigationContext() {
  return React.useContext(SelectFilterNavigationContext);
}