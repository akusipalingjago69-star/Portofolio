"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.AccordionTrigger = void 0;
var React = _interopRequireWildcard(require("react"));
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _collapsibleOpenStateMapping = require("../../utils/collapsibleOpenStateMapping");
var _useButton = require("../../internals/use-button");
var _CollapsibleRootContext = require("../../collapsible/root/CollapsibleRootContext");
var _AccordionItemContext = require("../item/AccordionItemContext");
var _stateAttributesMapping = require("../item/stateAttributesMapping");
var _useRenderElement = require("../../internals/useRenderElement");
var _resolveRenderedId = require("../../internals/resolveRenderedId");
const stateAttributesMapping = {
  ..._stateAttributesMapping.accordionStateAttributesMapping,
  ..._collapsibleOpenStateMapping.triggerOpenStateMapping
};

/**
 * A button that opens and closes the corresponding panel.
 * Renders a `<button>` element.
 *
 * Documentation: [Base UI Accordion](https://base-ui.com/react/components/accordion)
 */

const AccordionTrigger = exports.AccordionTrigger = /*#__PURE__*/React.forwardRef(function AccordionTrigger(componentProps, forwardedRef) {
  const {
    disabled: disabledProp,
    className,
    id: idProp,
    render,
    nativeButton = true,
    style,
    ...elementProps
  } = componentProps;
  const {
    panelId,
    open,
    handleTrigger,
    disabled: contextDisabled
  } = (0, _CollapsibleRootContext.useCollapsibleRootContext)();
  const disabled = disabledProp || contextDisabled;
  const {
    getButtonProps,
    buttonRef
  } = (0, _useButton.useButton)({
    disabled,
    native: nativeButton
  });
  const {
    defaultTriggerId,
    state,
    setTriggerId
  } = (0, _AccordionItemContext.useAccordionItemContext)();
  const id = (0, _resolveRenderedId.resolveRenderedId)({
    id: idProp || undefined,
    render
  }, defaultTriggerId) || undefined;
  // `null` tells the panel that the rendered element has no id.
  const registeredId = id === defaultTriggerId ? undefined : id ?? null;
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    setTriggerId(currentId => {
      if (registeredId !== undefined) {
        return registeredId;
      }
      return currentId === null ? undefined : currentId;
    });
    return () => {
      setTriggerId(currentId => currentId === registeredId ? null : currentId);
    };
  }, [registeredId, setTriggerId]);
  const props = {
    'aria-controls': open ? panelId : undefined,
    'aria-expanded': open,
    id,
    onClick: handleTrigger
  };
  const element = (0, _useRenderElement.useRenderElement)('button', componentProps, {
    state: {
      ...state,
      disabled
    },
    ref: [forwardedRef, buttonRef],
    props: [props, elementProps, getButtonProps],
    stateAttributesMapping
  });
  return element;
});
if (process.env.NODE_ENV !== "production") AccordionTrigger.displayName = "AccordionTrigger";