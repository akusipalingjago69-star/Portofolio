import * as React from 'react';
import type { BaseUIChangeEventDetails, BaseUIGenericEventDetails } from "../../internals/createBaseUIEventDetails.mjs";
import type { REASONS } from "../../internals/reasons.mjs";
/**
 * Groups all parts of the listbox.
 * Doesn't render its own HTML element.
 *
 * Documentation: [Base UI Listbox](https://base-ui.com/react/components/listbox)
 */
export declare function ListboxRoot<Value, Multiple extends boolean | 'opt-in' | undefined = false>(props: ListboxRoot.Props<Value, Multiple>): React.JSX.Element;
type ListboxInputValue<Value, Multiple extends boolean | 'opt-in' | undefined> = Multiple extends true | 'opt-in' ? readonly Value[] : Value;
type ListboxOutputValue<Value, Multiple extends boolean | 'opt-in' | undefined> = Multiple extends true | 'opt-in' ? Value[] : Value;
type ListboxItemValue<Value, Multiple> = Multiple extends true | 'opt-in' ? Value : Value | null;
export interface ListboxRootProps<Value, Multiple extends boolean | 'opt-in' | undefined = false> {
  children?: React.ReactNode;
  /**
   * Whether the component should ignore user interaction.
   * @default false
   */
  disabled?: boolean | undefined;
  /**
   * Whether multiple items can be selected, and how selecting an item affects the current selection.
   * Space and Enter act like a click. During typeahead, Space continues the search.
   * - `false`: only one item can be selected.
   * - `true`: each item is toggled independently.
   * - `'opt-in'`: clicking or tapping an item replaces the selection. Hold a modifier key
   *   to select more than one item.
   * @default false
   */
  multiple?: Multiple | undefined;
  /**
   * Whether moving focus with the arrow keys, Home, End, or typeahead selects the focused item.
   * Moving focus to a disabled item clears the selection.
   * In both multiple selection modes, moving to an enabled item replaces other enabled selections.
   * @default false
   */
  activateOnFocus?: boolean | undefined;
  /**
   * The orientation of the listbox for keyboard navigation.
   * @default 'vertical'
   */
  orientation?: 'vertical' | 'horizontal' | undefined;
  /**
   * The uncontrolled value of the listbox when it's initially rendered.
   *
   * To render a controlled listbox, use the `value` prop instead.
   */
  defaultValue?: ListboxInputValue<Value, Multiple> | null | undefined;
  /**
   * The value of the listbox. Use when controlled.
   */
  value?: ListboxInputValue<Value, Multiple> | null | undefined;
  /**
   * Event handler called when the value of the listbox changes.
   */
  onValueChange?: ((value: ListboxOutputValue<Value, Multiple> | (Multiple extends true | 'opt-in' ? never : null), eventDetails: ListboxRootChangeEventDetails) => void) | undefined;
  /**
   * Callback fired when an item is highlighted or unhighlighted.
   * Receives the highlighted item's value, which can be `null` in single selection mode,
   * or `undefined` if no item is highlighted. The event details describe why the highlight changed.
   * The `reason` can be:
   * - `'keyboard'`: the highlight changed due to keyboard navigation or typeahead.
   * - `'none'`: the highlight changed for another reason, such as an item receiving or losing focus.
   *
   * `eventDetails.index` is `-1` when no item is highlighted.
   */
  onItemHighlighted?: ((highlightedValue: ListboxItemValue<Value, Multiple> | undefined, eventDetails: ListboxRootHighlightEventDetails) => void) | undefined;
}
export interface ListboxRootState {}
export type ListboxRootChangeEventReason = typeof REASONS.itemPress | typeof REASONS.listNavigation;
export type ListboxRootChangeEventDetails = BaseUIChangeEventDetails<ListboxRootChangeEventReason>;
export type ListboxRootHighlightEventReason = typeof REASONS.keyboard | typeof REASONS.none;
export type ListboxRootHighlightEventDetails = BaseUIGenericEventDetails<ListboxRootHighlightEventReason, {
  /**
   * The index of the highlighted item in the list, or `-1` when no item is highlighted.
   */
  index: number;
}>;
export declare namespace ListboxRoot {
  type Props<Value, Multiple extends boolean | 'opt-in' | undefined = false> = ListboxRootProps<Value, Multiple>;
  type State = ListboxRootState;
  type ChangeEventReason = ListboxRootChangeEventReason;
  type ChangeEventDetails = ListboxRootChangeEventDetails;
  type HighlightEventReason = ListboxRootHighlightEventReason;
  type HighlightEventDetails = ListboxRootHighlightEventDetails;
}
export {};