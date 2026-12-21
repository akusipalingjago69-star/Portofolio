import * as React from 'react';
/**
 * Registers the id of the group's label.
 */
export declare const ComboboxGroupContext: React.Context<React.Dispatch<React.SetStateAction<string | undefined>> | undefined>;
export declare function useComboboxGroupContext(): React.Dispatch<React.SetStateAction<string | undefined>>;