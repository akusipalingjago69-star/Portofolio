"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.createInlineMiddleware = createInlineMiddleware;
exports.getInlineRectTriggerProps = getInlineRectTriggerProps;
exports.updateInlineRectCoords = updateInlineRectCoords;
var _dom = require("@floating-ui/utils/dom");
// Floating UI ships an `inline()` middleware. This local version mirrors its line-rect
// selection while adding trigger identity checks, delayed-open hit-line reuse, and
// improved left/right edge grouping for Preview Card's reusable trigger model.

function createRect(left, top, right, bottom) {
  return {
    left,
    top,
    right,
    bottom,
    x: left,
    y: top,
    width: right - left,
    height: bottom - top
  };
}
function getLineRects(rects) {
  const lines = [];
  let previousRect;
  for (const rect of Array.from(rects).sort((a, b) => a.top - b.top)) {
    if (!previousRect || rect.top - previousRect.top > previousRect.height / 2) {
      lines.push({
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom
      });
    } else {
      const line = lines[lines.length - 1];
      line.left = Math.min(line.left, rect.left);
      line.right = Math.max(line.right, rect.right);
      line.bottom = Math.max(line.bottom, rect.bottom);
    }
    previousRect = rect;
  }
  return lines;
}
function findLineIndex(lines, x, y) {
  return lines.findIndex(lineRect => x > lineRect.left - 2 && x < lineRect.right + 2 && y > lineRect.top - 2 && y < lineRect.bottom + 2);
}
function getInlineReferenceRect(reference, placement, coords) {
  const lines = getLineRects(reference.getClientRects());
  if (lines.length < 2) {
    return null;
  }
  const line = coords && (lines[coords.lineIndex ?? -1] || lines[findLineIndex(lines, coords.x, coords.y)]);
  if (line) {
    return createRect(line.left, line.top, line.right, line.bottom);
  }
  const firstRect = lines[0];
  const lastRect = lines[lines.length - 1];
  if (coords && lines.length === 2 && firstRect.left > lastRect.right) {
    return createRect(lastRect.left, firstRect.top, firstRect.right, Math.max(firstRect.bottom, lastRect.bottom));
  }
  const side = placement[0];
  if (side === 't' || side === 'b') {
    const targetRect = side === 't' ? firstRect : lastRect;
    return createRect(targetRect.left, firstRect.top, targetRect.right, lastRect.bottom);
  }
  const isLeft = side === 'l';
  let left = firstRect.left;
  let right = firstRect.right;
  let edge = isLeft ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
  let targetFirstRect = firstRect;
  let targetLastRect = firstRect;
  for (const rect of lines) {
    left = Math.min(left, rect.left);
    right = Math.max(right, rect.right);
    const nextEdge = isLeft ? rect.left : rect.right;
    if (isLeft && nextEdge < edge || !isLeft && nextEdge > edge) {
      edge = nextEdge;
      targetFirstRect = rect;
      targetLastRect = rect;
    } else if (nextEdge === edge) {
      targetLastRect = rect;
    }
  }
  return createRect(left, targetFirstRect.top, right, targetLastRect.bottom);
}
function getContextElement(reference) {
  if ('contextElement' in reference && reference.contextElement) {
    return reference.contextElement;
  }
  return (0, _dom.isElement)(reference) ? reference : undefined;
}
function getInlineRectTriggerProps(coordsRef, isOpen) {
  function updateCoordsIfClosed(event) {
    if (!isOpen) {
      updateInlineRectCoords(coordsRef, event.currentTarget, event.clientX, event.clientY);
    }
  }
  return {
    onFocus() {
      coordsRef.current = undefined;
    },
    onMouseEnter: updateCoordsIfClosed,
    onMouseMove: updateCoordsIfClosed
  };
}
function updateInlineRectCoords(coordsRef, element, clientX, clientY) {
  const lines = getLineRects(element.getClientRects());
  const lineIndex = findLineIndex(lines, clientX, clientY);
  coordsRef.current = lines.length < 2 ? undefined : {
    x: clientX,
    y: clientY,
    lineIndex: lineIndex === -1 ? undefined : lineIndex,
    element
  };
}
function createInlineMiddleware(coordsRef) {
  return {
    name: 'inline',
    async fn(state) {
      const reference = state.elements.reference;
      if (typeof reference?.getClientRects !== 'function') {
        return {};
      }
      const contextElement = getContextElement(reference);
      const coords = coordsRef.current;
      const currentCoords = coords?.element === reference || coords?.element === contextElement ? coords : undefined;
      const rect = getInlineReferenceRect(reference, state.placement, currentCoords);
      if (!rect || typeof state.platform.getElementRects !== 'function') {
        return {};
      }
      const resetRects = await state.platform.getElementRects({
        reference: {
          contextElement,
          getBoundingClientRect() {
            return rect;
          }
        },
        floating: state.elements.floating,
        strategy: state.strategy
      });
      if (state.rects.reference.x === resetRects.reference.x && state.rects.reference.y === resetRects.reference.y && state.rects.reference.width === resetRects.reference.width && state.rects.reference.height === resetRects.reference.height) {
        return {};
      }
      return {
        reset: {
          rects: resetRects
        }
      };
    }
  };
}