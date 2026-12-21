"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.getStateAttributesProps = getStateAttributesProps;
function getStateAttributesProps(state, customMapping) {
  const props = {};

  /* eslint-disable-next-line guard-for-in */
  for (const key in state) {
    const value = state[key];
    if (customMapping?.hasOwnProperty(key)) {
      const customProps = customMapping[key](value);
      if (customProps != null) {
        Object.assign(props, customProps);
      }
      continue;
    }
    if (value) {
      props[`data-${key.toLowerCase()}`] = value === true ? '' : value.toString();
    }
  }
  return props;
}