'use client';

import * as React from 'react';
import { NOOP } from '@base-ui/utils/empty';
// Items can render without a list, for example combobox items in a virtualized list, so the
// defaults keep them inert: registrations are dropped and guesses stay unresolved.
export const CompositeListContext = /*#__PURE__*/React.createContext({
  register: NOOP,
  unregister: NOOP,
  subscribeMapChange: () => NOOP,
  guessIndex: () => -1
});
if (process.env.NODE_ENV !== "production") CompositeListContext.displayName = "CompositeListContext";
export function useCompositeListContext() {
  return React.useContext(CompositeListContext);
}