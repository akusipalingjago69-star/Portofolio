import type * as React from 'react';
import type { CompositeListContextValue } from "./CompositeListContext.mjs";
export type CompositeMetadata<CustomMetadata> = {
  index: number;
} & CustomMetadata;
export interface CompositeListModelParameters<Metadata> {
  /**
   * A ref to the list of HTML elements, ordered by their index.
   * Explicit indexes can leave empty slots in the array.
   * `useListNavigation`'s `listRef` prop.
   */
  elementsRef: React.RefObject<Array<HTMLElement | null>>;
  /**
   * A ref to the list of element labels, ordered by their index.
   * `usePopupTypeahead`'s `listRef` prop.
   */
  labelsRef?: React.RefObject<Array<string | null>> | undefined;
  onMapChange?: ((newMap: Map<Element, CompositeMetadata<Metadata>>) => void) | undefined;
  /**
   * Schedules a commit of the list's owner, which then calls `flush` from a layout effect.
   * Called once per batch of registrations made while the list is clean.
   */
  requestFlush: () => void;
}
/** The items of one composite list, kept ordered by index in `elementsRef` and `labelsRef`. */
export declare class CompositeListModel<Metadata> {
  #private;
  elementsRef: React.RefObject<Array<HTMLElement | null>>;
  labelsRef: React.RefObject<Array<string | null>> | undefined;
  onMapChange: CompositeListModelParameters<Metadata>['onMapChange'];
  private readonly requestFlush;
  /** Starts dirty so the mount commit flushes the registrations collected while mounting. */
  dirty: boolean;
  constructor(params: CompositeListModelParameters<Metadata>);
  /** The value items register through. Created on first access, as many lists never hold one. */
  get context(): CompositeListContextValue<Metadata>;
  /** Moves the items to new refs on the next flush, emptying the previous ones. */
  setRefs(elementsRef: CompositeListModel<Metadata>['elementsRef'], labelsRef: CompositeListModel<Metadata>['labelsRef']): void;
  /** Resolves pending registrations. Call it from the owner's layout effect. */
  flush(): void;
  /**
   * Disconnects the observer and empties the refs. The registrations are kept and the list marked
   * dirty: React 18 Strict Mode replays effects without replaying callback refs, so a replayed
   * mount rebuilds the refs and observation from them. The snapshot is dropped so the replayed
   * flush publishes the map again to owners that emptied what they derived from it.
   */
  dispose(): void;
}