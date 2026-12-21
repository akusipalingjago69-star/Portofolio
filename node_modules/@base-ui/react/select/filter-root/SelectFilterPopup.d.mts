import * as React from 'react';
import type { SelectPopupProps } from "../popup/SelectPopup.mjs";
/**
 * A container for the filter input and the option list.
 * Renders a `<div>` element with a `dialog` role.
 */
export declare const SelectFilterPopup: React.ForwardRefExoticComponent<Omit<SelectPopupProps, "ref"> & React.RefAttributes<HTMLDivElement>>;