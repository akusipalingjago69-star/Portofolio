"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.arrow = void 0;
var _utils = require("@floating-ui/utils");
/**
 * Based on Floating UI's arrow middleware. The floating element is always the
 * offset parent, and the padding is the same on both ends of the axis.
 * @see https://floating-ui.com/docs/arrow
 */
const arrow = (arrowRef, padding) => ({
  name: 'arrow',
  options: padding,
  async fn(state) {
    const {
      placement,
      rects,
      platform,
      elements,
      middlewareData
    } = state;
    const element = arrowRef.current;
    const axis = (0, _utils.getAlignmentAxis)(placement);
    const length = (0, _utils.getAxisLength)(axis);

    // Transform origin still needs the arrow position when no arrow is rendered.
    // A zero-sized arrow without padding cannot displace a narrow anchor.
    const dimensions = await (element && platform.getDimensions(element));
    const arrowSize = dimensions?.[length] ?? 0;
    const endDiff = rects.reference[length] + rects.reference[axis] - state[axis] - rects.floating[length];
    const startDiff = state[axis] - rects.reference[axis];
    const clientSize = elements.floating[axis === 'y' ? 'clientHeight' : 'clientWidth'] || rects.floating[length];
    const centerToReference = endDiff / 2 - startDiff / 2;

    // Limit the padding so the arrow can still be centered.
    const half = clientSize / 2 - arrowSize / 2;
    const min = Math.min(element ? padding : 0, half - 1);
    const center = half + centerToReference;
    const offset = (0, _utils.clamp)(min, center, clientSize - arrowSize - min);

    // On an aligned placement, shift the popup if the arrow would miss a
    // narrow anchor. Reset once so shift() can still constrain the popup.
    const shouldAddOffset = !middlewareData.arrow && (0, _utils.getAlignment)(placement) != null && center !== offset && rects.reference[length] / 2 - min - arrowSize / 2 < 0;
    const alignmentOffset = shouldAddOffset ? center - offset : 0;
    return {
      [axis]: state[axis] + alignmentOffset,
      data: {
        [axis]: offset,
        centerOffset: center - offset - alignmentOffset,
        ...(shouldAddOffset && {
          alignmentOffset
        })
      },
      reset: shouldAddOffset
    };
  }
});
exports.arrow = arrow;