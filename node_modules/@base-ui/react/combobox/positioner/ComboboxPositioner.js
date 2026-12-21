"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ComboboxPositioner = void 0;
var React = _interopRequireWildcard(require("react"));
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _inertValue = require("@base-ui/utils/inertValue");
var _ComboboxRootContext = require("../root/ComboboxRootContext");
var _ComboboxPositionerContext = require("./ComboboxPositionerContext");
var _parts = require("../utils/parts");
var _ComboboxPortalContext = require("../portal/ComboboxPortalContext");
var _constants = require("../../internals/constants");
var _InternalBackdrop = require("../../utils/popups/InternalBackdrop");
var _popupPositioner = require("../../utils/popups/popupPositioner");
var _useAnchoredPopupScrollLock = require("../../utils/popups/useAnchoredPopupScrollLock");
var _jsxRuntime = require("react/jsx-runtime");
/**
 * Positions the popup against the trigger.
 * Renders a `<div>` element.
 *
 * Documentation: [Base UI Combobox](https://base-ui.com/react/components/combobox)
 */const ComboboxPositioner = exports.ComboboxPositioner = /*#__PURE__*/React.forwardRef(function ComboboxPositioner(componentProps, forwardedRef) {
  const store = (0, _ComboboxRootContext.useComboboxRootContext)();
  const keepMounted = (0, _ComboboxPortalContext.useComboboxPortalContext)();
  const modal = store.useState('modal');
  const openMethod = store.useState('openMethod');
  const positionerElement = store.useState('positionerElement');
  const triggerElement = store.useState('triggerElement');
  const inputElement = store.useState('inputElement');
  const inputGroupElement = store.useState('inputGroupElement');
  const inputInsidePopup = store.useState('inputInsidePopup');
  const empty = (0, _parts.useListEmpty)();
  const {
    element,
    positioning,
    open,
    mounted
  } = (0, _popupPositioner.usePopupPositioner)(store, componentProps, {
    forwardedRef,
    keepMounted,
    positioning: {
      anchor: componentProps.anchor ?? (inputInsidePopup ? triggerElement : inputGroupElement ?? inputElement),
      collisionAvoidance: componentProps.collisionAvoidance ?? _constants.DROPDOWN_COLLISION_AVOIDANCE,
      lazyFlip: true
    },
    state: {
      empty
    }
  });
  (0, _useAnchoredPopupScrollLock.useAnchoredPopupScrollLock)(open && modal, openMethod === 'touch', positionerElement, triggerElement);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    store.set('popupSide', positioning.side);
  }, [store, positioning.side]);
  return /*#__PURE__*/(0, _jsxRuntime.jsxs)(_ComboboxPositionerContext.ComboboxPositionerContext.Provider, {
    value: positioning,
    children: [mounted && modal && /*#__PURE__*/(0, _jsxRuntime.jsx)(_InternalBackdrop.InternalBackdrop, {
      inert: (0, _inertValue.inertValue)(!open),
      cutout: inputGroupElement ?? inputElement ?? triggerElement
    }), element]
  });
});
if (process.env.NODE_ENV !== "production") ComboboxPositioner.displayName = "ComboboxPositioner";