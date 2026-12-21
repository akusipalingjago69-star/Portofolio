/**
 * An item remembered across changes to the list. Its value identifies it, so it's found again
 * after items are added or removed around it. Its position is where it was last seen, which is
 * checked first to avoid searching the list while the item hasn't moved.
 */
export interface ItemReference {
  index: number;
  value: any;
}
/** Reads the items a reference points into. */
export interface ItemReferenceSource {
  getValueAt: (index: number) => any;
  indexOfValue: (value: any) => number;
}
export declare function createItemReference(source: ItemReferenceSource, index: number): ItemReference;
/** Where a referenced item is now, or `-1` when it's gone. */
export declare function resolveItemReference(source: ItemReferenceSource, reference: ItemReference): number;