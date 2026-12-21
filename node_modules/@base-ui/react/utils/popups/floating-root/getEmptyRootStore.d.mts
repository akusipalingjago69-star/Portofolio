import { FloatingRootStore } from "./FloatingRootStore.mjs";
/**
 * Creates a closed `FloatingRootStore` with no anchor or elements, for parts that need a store
 * before the real one exists, such as a Navigation Menu positioner whose item hasn't opened yet.
 */
export declare function getEmptyRootStore(): FloatingRootStore;