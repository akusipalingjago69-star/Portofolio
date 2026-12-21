'use client';

import * as React from 'react';

/**
 * What `Select.FilterProvider` hands to the root directly inside it: the filterable root
 * implementation (the provider is its only importer) and the filter props.
 */

/** Non-null only directly below a provider. The root that consumes it resets it. */
export const SelectFilterProviderContext = /*#__PURE__*/React.createContext(null);
if (process.env.NODE_ENV !== "production") SelectFilterProviderContext.displayName = "SelectFilterProviderContext";