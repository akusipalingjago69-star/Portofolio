import type * as React from 'react';
import type { CompositeListContextValue } from "./CompositeListContext.mjs";
import type { CompositeListModelParameters } from "./CompositeListModel.mjs";
export type { CompositeMetadata } from "./CompositeListModel.mjs";
/**
 * Tracks the items registered through the returned context and keeps `elementsRef` and
 * `labelsRef` ordered by index. Render the value with `CompositeListContext.Provider`.
 */
export declare function useCompositeList<Metadata>(params: UseCompositeListParameters<Metadata>): CompositeListContextValue<Metadata>;
/**
 * Provides context for a list of items in a composite component.
 */
export declare function CompositeList<Metadata>(props: CompositeList.Props<Metadata>): React.JSX.Element;
export interface CompositeListState {}
export interface UseCompositeListParameters<Metadata> extends Omit<CompositeListModelParameters<Metadata>, 'requestFlush'> {}
export interface CompositeListProps<Metadata> extends UseCompositeListParameters<Metadata> {
  children: React.ReactNode;
}
export declare namespace CompositeList {
  type State = CompositeListState;
  type Props<Metadata> = CompositeListProps<Metadata>;
}