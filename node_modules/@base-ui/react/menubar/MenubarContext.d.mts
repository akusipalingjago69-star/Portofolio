import * as React from 'react';
import type { MenuRoot } from "../menu/root/MenuRoot.mjs";
import type { MenubarTrigger } from "./MenubarTrigger.mjs";
export interface MenubarContext {
  modal: boolean;
  disabled: boolean;
  contentElement: HTMLElement | null;
  setContentElement: (element: HTMLElement | null) => void;
  hasSubmenuOpen: boolean;
  setHasSubmenuOpen: (open: boolean) => void;
  orientation: MenuRoot.Orientation;
  allowMouseUpTriggerRef: React.RefObject<boolean>;
  rootId: string | undefined;
}
export interface MenubarProviderValue {
  Trigger: typeof MenubarTrigger;
  parent: {
    type: 'menubar';
    context: MenubarContext;
  };
}
export declare const MenubarContext: React.Context<MenubarProviderValue | null>;