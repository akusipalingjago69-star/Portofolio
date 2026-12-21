import * as React from 'react';
export interface ListboxGroupContext {
  setLabelId: React.Dispatch<React.SetStateAction<string | undefined>>;
}
export declare const ListboxGroupContext: React.Context<ListboxGroupContext | undefined>;
export declare function useListboxGroupContext(): ListboxGroupContext;