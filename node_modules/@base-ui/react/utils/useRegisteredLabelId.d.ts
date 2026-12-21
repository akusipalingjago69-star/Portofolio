import type * as React from 'react';
export declare function useRegisteredLabelId(props: {
  id?: string | undefined;
  render?: unknown;
}, setLabelId: React.Dispatch<React.SetStateAction<string | undefined>>): string | undefined;