"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.MenubarTrigger = MenubarTrigger;
var React = _interopRequireWildcard(require("react"));
var _owner = require("@base-ui/utils/owner");
var _useCompositeItem = require("../internals/composite/item/useCompositeItem");
var _useRenderElement = require("../internals/useRenderElement");
var _useFocus = require("../utils/popups/interactions/useFocus");
var _popupStateMapping = require("../utils/popups/popupStateMapping");
function MenubarTrigger(props) {
  const {
    store,
    focusEnabled,
    state,
    refs,
    getProps
  } = props;
  const {
    compositeProps,
    compositeRef
  } = (0, _useCompositeItem.useCompositeItem)();
  const focusProps = (0, _useFocus.useFocus)(store, {
    enabled: focusEnabled
  });
  const ignoreClickRef = React.useRef(false);

  // Menubar opens a menu on mousedown and closes it on click. Ignore the click
  // from the opening press even if the menu has already rendered as open.
  const triggerProps = getProps({
    role: 'menuitem',
    onMouseDown(event) {
      if (!state.open) {
        ignoreClickRef.current = true;
        (0, _owner.ownerDocument)(event.currentTarget).addEventListener('click', () => {
          ignoreClickRef.current = false;
        }, {
          once: true
        });
      }
    },
    onClick(event) {
      if (ignoreClickRef.current) {
        ignoreClickRef.current = false;
        event.preventBaseUIHandler();
      }
    }
  });
  return (0, _useRenderElement.useRenderElement)('button', props, {
    state,
    ref: [compositeRef, ...refs],
    props: [compositeProps, focusProps.reference, ...triggerProps],
    stateAttributesMapping: _popupStateMapping.pressableTriggerOpenStateMapping
  });
}