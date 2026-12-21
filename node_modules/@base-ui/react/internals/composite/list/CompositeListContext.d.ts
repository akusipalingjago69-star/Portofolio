import * as React from 'react';
export interface CompositeListRegistration<Metadata> {
  metadata: Metadata | null;
  /** The explicit index, or `null` to index the item by its document position. */
  index: number | null;
  label: string | null | undefined;
  textRef: React.RefObject<HTMLElement | null> | undefined;
  /** Receives the document-position index resolved for an item without an explicit `index`. */
  setIndex: (index: number) => void;
}
export interface CompositeListContextValue<Metadata> {
  register: (node: Element, registration: CompositeListRegistration<Metadata>) => void;
  unregister: (node: Element) => void;
  /** Called with each published map, before the list's own `onMapChange`. */
  subscribeMapChange: (fn: (map: Map<Element, Metadata>) => void) => () => void;
  /** Reserves the next render-order index for an item rendering before the list resolves it. */
  guessIndex: () => number;
}
export declare const CompositeListContext: React.Context<CompositeListContextValue<any>>;
export declare function useCompositeListContext(): CompositeListContextValue<any>;