"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
var _NumberFieldRootDataAttributes = require("../root/NumberFieldRootDataAttributes");
Object.keys(_NumberFieldRootDataAttributes).forEach(function (key) {
  if (key === "default" || key === "__esModule") return;
  if (key in exports && exports[key] === _NumberFieldRootDataAttributes[key]) return;
  Object.defineProperty(exports, key, {
    enumerable: true,
    get: function () {
      return _NumberFieldRootDataAttributes[key];
    }
  });
});