import * as React from 'react';
import type { UseRenderElementParameters } from "../../internals/useRenderElement.mjs";
import type { FieldControl, FieldControlState } from "./FieldControl.mjs";
/**
 * The behavior of `Field.Control`: its id, value, dirty, filled, focused and touched state, and
 * validation. Components whose value is a plain text input, such as `PasswordField.Input`, render
 * their own element with these props so they can add their own state.
 *
 * Rendered as another control's render element, it passes the owner's props through and calls
 * its own `onValueChange`, so the Field sees one control. The owner's `value` and
 * `onValueChange` drive the Field, so set them on the owner.
 */
export declare function useFieldControl(componentProps: FieldControl.Props): UseFieldControlReturnValue;
export interface UseFieldControlReturnValue {
  /**
   * The control's state, to extend with the component's own state.
   */
  state: FieldControlState;
  /**
   * The ref to apply to the rendered element.
   */
  ref: React.RefObject<HTMLElement | null>;
  /**
   * The props to merge onto the rendered element, in order, before any that must override them.
   */
  props: Extract<UseRenderElementParameters<FieldControlState, HTMLElement, 'input', undefined>['props'], readonly unknown[]>;
}