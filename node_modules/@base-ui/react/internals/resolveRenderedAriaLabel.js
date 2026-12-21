"use strict";

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.resolveRenderedAriaLabel = resolveRenderedAriaLabel;
var React = _interopRequireWildcard(require("react"));
var _useRenderElement = require("./useRenderElement");
/**
 * Resolves an element's `aria-label` using the same precedence as `useRenderElement`, where a
 * render element's own props win over the component's. Render callbacks are opaque and are
 * expected to keep the `aria-labelledby` passed to them in sync with any `aria-label` they add.
 *
 * @internal
 */
function resolveRenderedAriaLabel(props) {
  const render = (0, _useRenderElement.unwrapLazyRenderProp)(props.render);
  if (/*#__PURE__*/React.isValidElement(render)) {
    const renderProps = render.props;
    if (Object.hasOwn(renderProps, 'aria-label')) {
      return renderProps['aria-label'];
    }
  }
  return props['aria-label'];
}