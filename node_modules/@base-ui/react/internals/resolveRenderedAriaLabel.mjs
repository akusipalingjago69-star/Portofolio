import * as React from 'react';
import { unwrapLazyRenderProp } from "./useRenderElement.mjs";
/**
 * Resolves an element's `aria-label` using the same precedence as `useRenderElement`, where a
 * render element's own props win over the component's. Render callbacks are opaque and are
 * expected to keep the `aria-labelledby` passed to them in sync with any `aria-label` they add.
 *
 * @internal
 */
export function resolveRenderedAriaLabel(props) {
  const render = unwrapLazyRenderProp(props.render);
  if (/*#__PURE__*/React.isValidElement(render)) {
    const renderProps = render.props;
    if (Object.hasOwn(renderProps, 'aria-label')) {
      return renderProps['aria-label'];
    }
  }
  return props['aria-label'];
}