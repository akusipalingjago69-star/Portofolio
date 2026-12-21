import * as React from 'react';
import type { ListboxStore } from "../store.js";
export declare const ListboxRootContext: React.Context<ListboxStore | undefined>;
export declare function useListboxRootContext(): ListboxStore;