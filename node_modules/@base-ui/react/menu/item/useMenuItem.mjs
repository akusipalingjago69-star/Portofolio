'use client';

import * as React from 'react';
import { useMergedRefs } from '@base-ui/utils/useMergedRefs';
import { useButton } from "../../internals/use-button/index.mjs";
import { mergeProps } from "../../merge-props/index.mjs";
import { useMenuItemCommonProps } from "./useMenuItemCommonProps.mjs";
import { useMenuRootContext } from "../root/MenuRootContext.mjs";
import { useBaseUiId } from "../../internals/useBaseUiId.mjs";
import { useCompositeListItem } from "../../internals/composite/list/useCompositeListItem.mjs";
export function useMenuItem(params) {
  const {
    closeOnClick,
    disabled,
    highlighted,
    id,
    nativeButton,
    isSubmenuTrigger
  } = params;
  const itemRef = React.useRef(null);
  const {
    getButtonProps,
    buttonRef
  } = useButton({
    disabled,
    focusableWhenDisabled: true,
    native: nativeButton,
    composite: true
  });
  const commonProps = useMenuItemCommonProps({
    closeOnClick,
    highlighted,
    id,
    itemRef,
    isSubmenuTrigger
  });
  function getItemProps(externalProps) {
    return mergeProps(commonProps, externalProps, getButtonProps);
  }
  return {
    getItemProps,
    itemRef: useMergedRefs(itemRef, buttonRef)
  };
}

/**
 * `useMenuItem` for an item of the nearest menu, with the list registration and store state every
 * such item needs.
 */
export function useRegularMenuItem(params, forwardedRef) {
  const {
    store
  } = useMenuRootContext();
  const listItem = useCompositeListItem({
    guess: true,
    label: params.label
  });
  const id = useBaseUiId(params.id);
  const rootDisabled = store.useState('disabled');
  const highlighted = store.useState('isActive', listItem.index);
  const itemProps = store.useState('itemProps');
  const disabled = params.disabled || rootDisabled;
  const {
    getItemProps,
    itemRef
  } = useMenuItem({
    closeOnClick: params.closeOnClick,
    disabled,
    highlighted,
    id,
    nativeButton: params.nativeButton
  });
  return {
    disabled,
    highlighted,
    itemProps,
    getItemProps,
    ref: [itemRef, forwardedRef, listItem.ref]
  };
}