"use strict";
'use client';

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useFieldMessageId = useFieldMessageId;
var _useIsoLayoutEffect = require("@base-ui/utils/useIsoLayoutEffect");
var _LabelableContext = require("../../internals/labelable-provider/LabelableContext");
/**
 * Registers `id` as a message that describes the field control while it is defined.
 */
function useFieldMessageId(id) {
  const {
    setMessageIds
  } = (0, _LabelableContext.useLabelableContext)();
  (0, _useIsoLayoutEffect.useIsoLayoutEffect)(() => {
    if (!id) {
      return undefined;
    }
    setMessageIds(v => v.concat(id));
    return () => {
      setMessageIds(v => v.filter(item => item !== id));
    };
  }, [id, setMessageIds]);
}