/**
 * Whether a popup opens from the keyboard, which lands focus in the popup. Arrow keys report
 * `list-navigation`; Enter and Space dispatch a click carrying no pointer detail.
 */
export declare function isKeyboardOpen(reason: string | null, event: Event | undefined): boolean;