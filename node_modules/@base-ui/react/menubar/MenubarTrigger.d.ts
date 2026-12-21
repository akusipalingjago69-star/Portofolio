import * as React from 'react';
import type { HTMLProps } from "../internals/types.js";
import type { MenuTrigger } from "../menu/trigger/MenuTrigger.js";
import type { PopupInteractionStore } from "../utils/popups/types.js";
interface MenubarTriggerProps extends Pick<MenuTrigger.Props, 'render' | 'className' | 'style'> {
  store: PopupInteractionStore;
  state: MenuTrigger.State;
  focusEnabled: boolean;
  refs: React.Ref<HTMLElement>[];
  getProps: (menubarProps: HTMLProps) => (HTMLProps | ((props: HTMLProps) => HTMLProps) | undefined)[];
}
export declare function MenubarTrigger(props: MenubarTriggerProps): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
export {};