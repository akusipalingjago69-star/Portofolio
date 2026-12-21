import { ReactStore } from '@base-ui/utils/store';
type SelectorFunction<State> = (state: State, ...args: any[]) => any;
/**
 * An inert popup `ReactStore` whose state and context are frozen and whose mutators (including
 * `setOpen`) are no-ops.
 *
 * Used as a fallback store while detached from the component root; context values may still hold
 * mutable refs or maps.
 */
export declare class NullStore<State extends object, Context = Record<string, never>, Selectors extends Record<string, SelectorFunction<State>> = Record<string, never>> extends ReactStore<State, Context, Selectors> {
  constructor(state: State, context: Context, selectors?: Selectors);
  setOpen(): void;
  setState(_newState: State): void;
  update<const Key extends keyof State>(_changes: Pick<State, Key>): void;
  set<Key extends keyof State>(_key: Key, _value: State[Key]): void;
  notifyAll(): void;
}
export {};