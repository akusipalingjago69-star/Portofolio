import * as React from 'react';
import type { UseCollapsibleRootReturnValue } from "./useCollapsibleRoot.mjs";
export type CollapsibleRootContext = UseCollapsibleRootReturnValue;
export declare const CollapsibleRootContext: React.Context<UseCollapsibleRootReturnValue | undefined>;
export declare function useCollapsibleRootContext(): UseCollapsibleRootReturnValue;