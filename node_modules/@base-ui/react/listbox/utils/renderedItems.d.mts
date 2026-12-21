/** What a rendered item tells the list about itself. */
export interface RenderedItem {
  value: any;
  /** The item's own disabled state, without the root's. */
  disabled: boolean;
  /** The item's `label` prop. Without one, the item is matched by its text when the user types. */
  label: string | undefined;
}
/**
 * The rendered items of a list that has no data for them, by position. A position has no item
 * while its item is still registering.
 */
export declare class RenderedItems {
  private items;
  get size(): number;
  has(index: number): boolean;
  valueAt(index: number): any;
  indexOf(value: unknown): number;
  /** The position of the first item whose value passes a test, or `-1`. */
  findIndex(test: (value: any, index: number) => boolean): number;
  getLabel(index: number): string | undefined;
  isDisabled(index: number): boolean;
  /** Records the item at a position again after its props changed. */
  set(index: number, item: RenderedItem): void;
  /** Replaces every item when items are added, removed or reordered. */
  replaceAll(items: Iterable<RenderedItem & {
    index: number;
  }>): void;
  /** Check the completed batch so items can swap values without a temporary duplicate. */
  reportDuplicates(): void;
}