'use client';

import * as React from 'react';
import { ownerDocument } from '@base-ui/utils/owner';
import { useCompositeItem } from "../internals/composite/item/useCompositeItem.mjs";
import { useRenderElement } from "../internals/useRenderElement.mjs";
import { useFocus } from "../utils/popups/interactions/useFocus.mjs";
import { pressableTriggerOpenStateMapping } from "../utils/popups/popupStateMapping.mjs";
export function MenubarTrigger(props) {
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
  } = useCompositeItem();
  const focusProps = useFocus(store, {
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
        ownerDocument(event.currentTarget).addEventListener('click', () => {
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
  return useRenderElement('button', props, {
    state,
    ref: [compositeRef, ...refs],
    props: [compositeProps, focusProps.reference, ...triggerProps],
    stateAttributesMapping: pressableTriggerOpenStateMapping
  });
}