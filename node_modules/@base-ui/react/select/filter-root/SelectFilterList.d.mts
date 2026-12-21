import * as React from 'react';
import type { SelectListProps } from "../list/SelectList.mjs";
/**
 * The option list of a filterable select: a listbox inside the popup dialog that holds the
 * input. Keys that land on an option are handed back to the input. A screen reader can focus the
 * list itself, which then navigates in place.
 */
export declare const SelectFilterList: React.ForwardRefExoticComponent<Omit<SelectListProps, "ref"> & React.RefAttributes<HTMLDivElement>>;