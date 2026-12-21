"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.NavigationMenuList = void 0;
var React = _interopRequireWildcard(require("react"));
var _empty = require("@base-ui/utils/empty");
var _shadowDom = require("@base-ui/utils/shadowDom");
var _useDismiss = require("../../utils/popups/interactions/useDismiss");
var _useHoverPopupInteraction = require("../../utils/popups/interactions/useHoverPopupInteraction");
var _CompositeRoot = require("../../internals/composite/root/CompositeRoot");
var _NavigationMenuRootContext = require("../root/NavigationMenuRootContext");
var _constants = require("../utils/constants");
var _NavigationMenuDismissContext = require("./NavigationMenuDismissContext");
var _getEmptyRootStore = require("../../utils/popups/floating-root/getEmptyRootStore");
var _useRenderElement = require("../../internals/useRenderElement");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * Contains a list of navigation menu items.
 * Renders a `<ul>` element.
 *
 * Documentation: [Base UI Navigation Menu](https://base-ui.com/react/components/navigation-menu)
 */const NavigationMenuList = exports.NavigationMenuList = /*#__PURE__*/React.forwardRef(function NavigationMenuList(componentProps, forwardedRef) {
  const {
    render,
    className,
    style,
    ...elementProps
  } = componentProps;
  const {
    orientation,
    open,
    floatingRootStore,
    positionerElement,
    value,
    closeDelay,
    viewportElement,
    nested
  } = (0, _NavigationMenuRootContext.useNavigationMenuRootContext)();
  const fallbackStore = React.useMemo(() => (0, _getEmptyRootStore.getEmptyRootStore)(), []);
  const store = floatingRootStore || fallbackStore;
  const interactionsEnabled = positionerElement != null || value == null;
  const hoverInteractionsEnabled = positionerElement != null || viewportElement != null || value == null;
  (0, _useHoverPopupInteraction.useHoverPopupInteraction)(store, {
    enabled: Boolean(floatingRootStore) && hoverInteractionsEnabled,
    closeDelay
  });
  const dismiss = (0, _useDismiss.useDismiss)(store, {
    enabled: interactionsEnabled,
    outsidePressEvent: 'intentional',
    outsidePress(event) {
      const target = (0, _shadowDom.getTarget)(event);
      return (0, _shadowDom.closest)(target, `[${_constants.NAVIGATION_MENU_TRIGGER_IDENTIFIER}]`) === null;
    }
  });
  const dismissProps = floatingRootStore ? dismiss : undefined;
  const state = {
    open
  };

  // `stopEventPropagation` won't stop the propagation if the end of the list is reached,
  // but we want to block it in this case.
  // When nested, skip this handler so arrow keys can reach the parent CompositeRoot.
  const defaultProps = nested ? _empty.EMPTY_OBJECT : {
    onKeyDown(event) {
      if (orientation === 'horizontal' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight') || orientation === 'vertical' && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
        event.stopPropagation();
      }
    }
  };
  const props = [dismissProps?.floating || _empty.EMPTY_OBJECT, defaultProps, elementProps];

  // When nested, skip the CompositeRoot wrapper so that triggers can participate
  // in the parent Content's composite navigation context. The key propagation
  // guard is already omitted through `defaultProps` above.
  const element = (0, _useRenderElement.useRenderElement)('ul', componentProps, {
    state,
    ref: forwardedRef,
    props,
    enabled: nested
  });
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_NavigationMenuDismissContext.NavigationMenuDismissContext.Provider, {
    value: dismissProps,
    children: nested ? element : /*#__PURE__*/(0, _jsxRuntime.jsx)(_CompositeRoot.CompositeRoot, {
      render: render,
      className: className,
      style: style,
      state: state,
      refs: [forwardedRef],
      props: props,
      loopFocus: false,
      orientation: orientation,
      tag: "ul"
    })
  });
});
if (process.env.NODE_ENV !== "production") NavigationMenuList.displayName = "NavigationMenuList";