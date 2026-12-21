'use client';

import * as React from 'react';

// Share the parent metadata across the bar's menus. The trigger implementation
// stays separate because the metadata is part of the exported MenuParent type.

export const MenubarContext = /*#__PURE__*/React.createContext(null);
if (process.env.NODE_ENV !== "production") MenubarContext.displayName = "MenubarContext";