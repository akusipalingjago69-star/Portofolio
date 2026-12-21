import * as React from 'react';
import type { Orientation } from "../../internals/types.mjs";
/**
 * Interaction props for a filterable popup, whose input keeps real focus while the pointer and
 * nested popups move around it.
 *
 * @param component The public namespace, named in the missing-input warning.
 */
export declare function useFilterDropdownPopup(orientation: Orientation, component: 'Menu' | 'Select'): React.HTMLAttributes<HTMLDivElement>;