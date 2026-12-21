import * as React from 'react';
import type { OTPFieldRoot, OTPFieldRootState } from "./OTPFieldRoot.mjs";
export interface OTPFieldRootContext {
  activeIndex: number;
  autoComplete: string | undefined;
  form: string | undefined;
  focusInput: (index: number) => void;
  handleInputBlur: (event: React.FocusEvent<HTMLInputElement>) => void;
  handleInputFocus: (index: number, event: React.FocusEvent<HTMLInputElement>) => void;
  id: string | undefined;
  inputMode: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  inputAriaLabelledBy: string | undefined;
  invalid: boolean | undefined;
  mask: boolean;
  pattern: string | undefined;
  normalizeInput: (value: string, reason: OTPFieldRoot.InvalidEventReason, event: Event) => string;
  normalizeValue: ((value: string) => string) | undefined;
  setFocused: React.Dispatch<React.SetStateAction<boolean>>;
  setValue: (value: string, reason: OTPFieldRoot.ChangeEventReason, event: Event, focusIndex?: number) => string | null;
  state: OTPFieldRootState;
  validationType: OTPFieldRoot.ValidationType;
}
export declare const OTPFieldRootContext: React.Context<OTPFieldRootContext | undefined>;
export declare function useOTPFieldRootContext(): OTPFieldRootContext;