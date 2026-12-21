import { createNullMenuStore } from "./MenuStore.mjs";
import { BasePopupHandle } from "../../utils/popups/popupHandle.mjs";

/**
 * Controls a Menu imperatively and associates detached `Menu.Trigger` components with a `Menu.Root`.
 * Create one with `Menu.createHandle()` and pass it to the `handle` prop of the root and of any
 * triggers rendered outside of it.
 *
 * The imperative methods take effect only while a root using this handle is mounted; calls made
 * before a root attaches (or after it unmounts) are ignored.
 */
export class MenuHandle extends BasePopupHandle {
  constructor() {
    super(createNullMenuStore(), 'Menu');
  }
}

/**
 * Creates a new handle to connect a Menu.Root with detached Menu.Trigger components.
 */
export function createMenuHandle() {
  return new MenuHandle();
}