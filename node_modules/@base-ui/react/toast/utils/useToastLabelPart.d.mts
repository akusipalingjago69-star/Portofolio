import type * as React from 'react';
import type { ToastTitleProps } from "../title/ToastTitle.mjs";
import type { ToastDescriptionProps } from "../description/ToastDescription.mjs";
/**
 * Shared implementation of `Toast.Title` and `Toast.Description`, which only differ by the rendered
 * tag, the fallback content, and which id setter they register with.
 *
 * Mounts the evaluated label element only when it carries renderable content (so a `render` prop's
 * own children count, while a childless styling-only `render` stays conditional), registering the
 * generated id with the root while the part renders.
 */
export declare function useToastLabelPart<RenderedElement extends HTMLElement>(componentProps: ToastTitleProps | ToastDescriptionProps, forwardedRef: React.ForwardedRef<RenderedElement>, tag: 'h2' | 'p'): React.ReactElement | null;