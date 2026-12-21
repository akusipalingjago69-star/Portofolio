import * as React from 'react';
export declare const ClosePartContext: React.Context<(() => () => void) | undefined>;
export declare function useClosePartCount(): {
  register: () => () => void;
  hasClosePart: boolean;
};
export declare function useClosePartRegistration(): void;