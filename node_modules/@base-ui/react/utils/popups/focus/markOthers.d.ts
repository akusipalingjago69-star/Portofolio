type Undo = () => void;
interface MarkOthersOptions {
  ariaHidden?: boolean | undefined;
  mark?: boolean | undefined;
}
export declare function markOthers(uncorrectedAvoidElements: Element[], options?: MarkOthersOptions): Undo;
export {};