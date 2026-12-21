import type * as React from 'react';
export declare function useLabel(params?: UseLabelParameters): UseLabelReturnValue;
export interface UseLabelParameters {
  id?: string | undefined;
  /**
   * The label's `render` prop. An id on the render element replaces `id`.
   */
  render?: unknown;
  /**
   * Control id used when no labelable context control id exists.
   */
  fallbackControlId?: string | undefined;
  /**
   * Whether the rendered element is a native `<label>`.
   * @default false
   */
  native?: boolean | undefined;
  /**
   * Additional callback to sync the current label id with local component state/store.
   */
  setLabelId?: React.Dispatch<React.SetStateAction<string | undefined>> | undefined;
  /**
   * Custom focus handler for non-native labels.
   * If omitted, focus behavior targets the resolved control id.
   */
  focusControl?: ((event: React.MouseEvent, controlId: string | undefined) => void) | undefined;
  /**
   * Whether the label also labels the control of an enclosing Field. Set to `false` for a
   * component that isn't a Field control, so its label doesn't replace the Field's.
   * @default true
   */
  labelsFieldControl?: boolean | undefined;
}
export type UseLabelReturnValue = React.HTMLAttributes<any> & React.LabelHTMLAttributes<any>;
export declare function getControlById(label: Element, id: string): HTMLElement | null;
export declare function focusElementWithVisible(element: HTMLElement): void;