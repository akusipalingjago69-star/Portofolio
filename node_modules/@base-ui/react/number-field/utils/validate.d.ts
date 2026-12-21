type NumberFormatOptionsWithRounding = Intl.NumberFormatOptions & {
  roundingIncrement?: number | undefined;
  roundingMode?: string | undefined;
  roundingPriority?: string | undefined;
};
export declare function hasNumberFormatRoundingOptions(format?: NumberFormatOptionsWithRounding): format is NumberFormatOptionsWithRounding;
export declare function removeFloatingPointErrors(value: number, format?: NumberFormatOptionsWithRounding): number;
export declare function toValidatedNumber(value: number | null, step: number | undefined, minWithDefault: number, maxWithDefault: number, base: number | undefined, format: NumberFormatOptionsWithRounding | undefined, small: boolean, shouldClamp: boolean, steps?: number): number | null;
export {};