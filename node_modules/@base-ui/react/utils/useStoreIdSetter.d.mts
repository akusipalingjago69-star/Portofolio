import type * as React from 'react';
import type { Store } from '@base-ui/utils/store';
type OptionalIdKey<State> = { [Key in keyof State]: State[Key] extends string | undefined ? undefined extends State[Key] ? Key : never : never }[keyof State];
/**
 * Returns a stable setter for an optional id in a store, which also accepts an updater function.
 */
export declare function useStoreIdSetter<State, Key extends OptionalIdKey<State>>(store: Store<State>, key: Key): React.Dispatch<React.SetStateAction<string | undefined>>;
export {};