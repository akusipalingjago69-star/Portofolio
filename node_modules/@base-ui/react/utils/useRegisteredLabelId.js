"use strict";
'use client';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useRegisteredLabelId = useRegisteredLabelId;
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _useBaseUiId = require("../internals/useBaseUiId");
var _resolveRenderedId = require("../internals/resolveRenderedId");
function useRegisteredLabelId(props, setLabelId) {
  const defaultId = (0, _useBaseUiId.useBaseUiId)(props.id);
  const id = (0, _resolveRenderedId.resolveRenderedId)(props, defaultId) || undefined;
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    // An id-less label releases only its own id, in the cleanup of its previous id.
    if (id === undefined) {
      return undefined;
    }
    setLabelId(id);
    return () => {
      setLabelId(currentId => currentId === id ? undefined : currentId);
    };
  }, [id, setLabelId]);
  return id;
}