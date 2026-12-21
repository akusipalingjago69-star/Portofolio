"use strict";
'use client';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useToastLabelPart = useToastLabelPart;
var _useId = require("@base-ui/utils/useId");
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _resolveRenderedId = require("../../internals/resolveRenderedId");
var _useRenderElement = require("../../internals/useRenderElement");
var _ToastRootContext = require("../root/ToastRootContext");
var _isRenderableNode = require("./isRenderableNode");
/**
 * Shared implementation of `Toast.Title` and `Toast.Description`, which only differ by the rendered
 * tag, the fallback content, and which id setter they register with.
 *
 * Mounts the evaluated label element only when it carries renderable content (so a `render` prop's
 * own children count, while a childless styling-only `render` stays conditional), registering the
 * generated id with the root while the part renders.
 */
function useToastLabelPart(componentProps, forwardedRef, tag) {
  const {
    render,
    className,
    style,
    id: idProp,
    children: childrenProp,
    ...elementProps
  } = componentProps;
  const {
    toast,
    setTitleId,
    setDescriptionId
  } = (0, _ToastRootContext.useToastRootContext)();
  const isTitle = tag === 'h2';
  const setId = isTitle ? setTitleId : setDescriptionId;
  const children = childrenProp ?? (isTitle ? toast.title : toast.description);
  const defaultId = (0, _useId.useId)(idProp);
  const id = (0, _resolveRenderedId.resolveRenderedId)(componentProps, defaultId) || undefined;
  const element = (0, _useRenderElement.useRenderElement)(tag, componentProps, {
    ref: forwardedRef,
    state: {
      type: toast.type
    },
    props: {
      ...elementProps,
      id,
      children
    }
  });
  const shouldRender = (0, _isRenderableNode.hasRenderableChildren)(element);
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    // An id-less part releases only its own id, in the cleanup of its previous id.
    if (!shouldRender || id === undefined) {
      return undefined;
    }
    setId(id);
    return () => {
      setId(currentId => currentId === id ? undefined : currentId);
    };
  }, [shouldRender, id, setId]);
  return shouldRender ? element : null;
}