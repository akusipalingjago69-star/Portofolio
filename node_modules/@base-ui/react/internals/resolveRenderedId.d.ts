interface ResolveRenderedIdProps {
  id?: string | undefined;
  render?: unknown;
}
/**
 * Resolves an element's id using the same precedence as `useRenderElement`.
 * Returns `''` when the element renders with an explicitly empty id, which consumers must treat
 * as "no id" rather than falling back to the generated one, so ARIA relationships never reference
 * an id no element carries. Render callbacks are opaque and are expected to use the id passed to
 * them.
 */
export declare function resolveRenderedId(props: ResolveRenderedIdProps, fallbackId: string | undefined): string | undefined;
/**
 * Resolves the element's id and returns a ref that publishes it to the owner while mounted.
 * A generated fallback is never published as an override, so removing an explicit id lets the
 * element return to the generated one.
 */
export declare function useRenderedId(props: ResolveRenderedIdProps, defaultId: string | undefined, setId: ((id: string | undefined) => void) | undefined): readonly [string | undefined, (element: HTMLElement | null) => void | undefined];
export {};