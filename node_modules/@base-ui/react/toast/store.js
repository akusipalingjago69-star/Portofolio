"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.selectors = exports.ToastStore = void 0;
var _store = require("@base-ui/utils/store");
var _generateId = require("@base-ui/utils/generateId");
var _owner = require("@base-ui/utils/owner");
var _useTimeout = require("@base-ui/utils/useTimeout");
var _shadowDom = require("@base-ui/utils/shadowDom");
var _resolvePromiseOptions = require("./utils/resolvePromiseOptions");
var _focusVisible = require("./utils/focusVisible");
function returnFocusTo(element) {
  const doc = (0, _owner.ownerDocument)(element);
  // `body` can't be focused, so return focus to it by blurring whatever has it.
  if (element === doc.body) {
    (0, _shadowDom.activeElement)(doc)?.blur();
  } else {
    element?.focus({
      preventScroll: true
    });
  }
}

/**
 * A toast once it lives in the store. `addToast` is the only way in and it always
 * assigns `updateKey`, so unlike the public `ToastObject` it is never missing.
 */

function createToastMetadata(toasts) {
  const metadata = new Map();
  let visibleIndex = 0;
  let offsetY = 0;
  toasts.forEach((toast, toastIndex) => {
    const isEnding = toast.transitionStatus === 'ending';
    metadata.set(toast.id, {
      value: toast,
      domIndex: toastIndex,
      visibleIndex: isEnding ? -1 : visibleIndex,
      offsetY
    });
    offsetY += toast.height || 0;
    if (!isEnding) {
      visibleIndex += 1;
    }
  });
  return metadata;
}

// Marks the active (non-ending) toasts beyond `limit` as limited. Callers pass
// toasts in newest-first order, so the newest `limit` toasts stay visible and
// the rest are flagged. Returns the same toast reference when its `limited`
// flag is unchanged to avoid unnecessary re-renders.
function applyLimited(toasts, limit) {
  let activeIndex = 0;
  return toasts.map(toast => {
    if (toast.transitionStatus === 'ending') {
      return toast;
    }
    const limited = activeIndex >= limit;
    activeIndex += 1;
    return toast.limited === limited ? toast : {
      ...toast,
      limited
    };
  });
}
const selectors = exports.selectors = {
  toasts: state => state.toasts,
  toast: (state, id) => state.toastMetadata.get(id)?.value,
  toastIndex: (state, id) => state.toastMetadata.get(id)?.domIndex ?? -1,
  toastOffsetY: (state, id) => state.toastMetadata.get(id)?.offsetY ?? 0,
  toastVisibleIndex: (state, id) => state.toastMetadata.get(id)?.visibleIndex ?? -1,
  focused: state => state.focused,
  expanded: state => state.hovering || state.focused,
  expandedOrOutOfFocus: state => state.hovering || state.focused || !state.isWindowFocused,
  prevFocusElement: state => state.prevFocusElement
};
class ToastStore extends _store.ReactStore {
  timers = new Map();
  areTimersPaused = false;

  /**
   * Whether the provider's effects are torn down, e.g. while it's inside a hidden `<Activity>`.
   * Timers don't run while suspended, independently of the hover/focus pause in `areTimersPaused`.
   */
  areTimersSuspended = false;

  /**
   * The element that held focus before a pointer press moved it into the viewport.
   * Kept out of `State` because `prevFocusElement` renders the F6 focus guards.
   */
  pointerFocusOrigin = null;
  constructor(initialState) {
    super({
      ...initialState,
      toastMetadata: createToastMetadata(initialState.toasts)
    }, {}, selectors);
  }
  setViewport = viewport => {
    this.set('viewport', viewport);
  };
  syncProviderProps(timeout, limit) {
    const updates = {
      timeout,
      limit
    };
    if (this.state.limit !== limit) {
      const newToasts = applyLimited(this.state.toasts, limit);
      updates.toasts = newToasts;
      updates.toastMetadata = createToastMetadata(newToasts);
    }
    this.update(updates);
  }
  disposeEffect = () => {
    // The cleanup also runs while a hidden `<Activity>` keeps the store alive, so when the effect
    // runs again, resume the timers with their remaining time unless an interaction pauses them.
    if (this.areTimersSuspended) {
      this.areTimersSuspended = false;
      if (!this.areTimersPaused) {
        this.startTimers();
      }
    }
    return () => {
      this.areTimersSuspended = true;
      this.stopTimers();
    };
  };
  removeToast(toastId, skipOnRemove = false) {
    const index = selectors.toastIndex(this.state, toastId);
    if (index === -1) {
      return;
    }
    if (!skipOnRemove) {
      this.state.toasts[index].onRemove?.();
    }
    this.setToasts(this.state.toasts.filter((_, toastIndex) => toastIndex !== index));
  }
  addToast = toast => {
    const {
      timeout,
      limit
    } = this.state;
    const id = toast.id || (0, _generateId.generateId)('toast');
    const existingToast = toast.id ? selectors.toast(this.state, id) : undefined;
    if (existingToast) {
      if (existingToast.transitionStatus !== 'ending') {
        const {
          id: ignoredId,
          transitionStatus: ignoredTransitionStatus,
          ...updates
        } = toast;
        this.updateToastInternal(id, updates, true, true);
        return id;
      }
      this.removeToast(id, true);
    }
    const toastToAdd = {
      ...toast,
      id,
      updateKey: 0,
      transitionStatus: 'starting'
    };
    this.setToasts(applyLimited([toastToAdd, ...this.state.toasts], limit));
    const duration = toastToAdd.timeout ?? timeout;
    if (toastToAdd.type !== 'loading' && duration > 0) {
      this.scheduleTimer(id, duration);
    }
    if (selectors.expandedOrOutOfFocus(this.state)) {
      this.pauseTimers();
    }
    return id;
  };
  updateToast = (id, updates) => {
    const prevToast = selectors.toast(this.state, id);
    // Never run the updater for an update the store is going to ignore.
    if (!prevToast || prevToast.transitionStatus === 'ending') {
      return;
    }

    // The updater may have called back into the store, so the internal update
    // reads the current state again.
    this.updateToastInternal(id, typeof updates === 'function' ? updates(prevToast) : updates, false, true);
  };
  updateToastInternal = (id, updates, resetTimer = false, markUpdated = false) => {
    const {
      timeout,
      toasts
    } = this.state;
    const prevToast = selectors.toast(this.state, id);
    // Ignore updates for toasts that are already closing.
    // This prevents races where async updates (e.g. promise success/error)
    // can block a dismissal from completing.
    if (!prevToast || prevToast.transitionStatus === 'ending') {
      return;
    }
    const nextToast = {
      ...prevToast,
      ...updates,
      ...(markUpdated && {
        updateKey: prevToast.updateKey + 1
      })
    };
    this.setToasts(toasts.map(toast => toast.id === id ? nextToast : toast));
    const nextTimeout = nextToast.timeout ?? timeout;
    const shouldHaveTimer = nextToast.transitionStatus !== 'ending' && nextToast.type !== 'loading' && nextTimeout > 0;
    const hasTimer = this.timers.has(id);
    if (!shouldHaveTimer && hasTimer) {
      this.clearTimer(id);
      return;
    }

    // Schedule or reschedule timer if needed. The timeout can only differ from the
    // previous one when the update carries its own `timeout`.
    if (shouldHaveTimer && (!hasTimer || Object.hasOwn(updates, 'timeout') || prevToast.type === 'loading' || resetTimer)) {
      this.clearTimer(id);
      this.scheduleTimer(id, nextTimeout);
      if (selectors.expandedOrOutOfFocus(this.state)) {
        this.pauseTimers();
      }
    }
  };
  closeToast = toastId => {
    const {
      limit,
      toasts
    } = this.state;
    const isClosing = toast => toastId === undefined || toast.id === toastId;
    if (toastId === undefined) {
      this.clearTimers();
    } else if (selectors.toast(this.state, toastId)) {
      this.clearTimer(toastId);
    } else {
      return;
    }
    const newToasts = applyLimited(toasts.map(toast => isClosing(toast) ? {
      ...toast,
      transitionStatus: 'ending',
      height: 0
    } : toast), limit);
    this.setToasts(newToasts, !newToasts.some(toast => toast.transitionStatus !== 'ending'));
    toasts.forEach(toast => {
      if (isClosing(toast) && toast.transitionStatus !== 'ending') {
        toast.onClose?.();
      }
    });
    this.handleFocusManagement(toastId);
  };
  promiseToast = (promiseValue, options) => {
    // Create a loading toast (which does not auto-dismiss).
    const loadingOptions = (0, _resolvePromiseOptions.resolvePromiseOptions)(options.loading);
    const id = this.addToast({
      ...loadingOptions,
      type: 'loading'
    });
    const settle = (type, value) => {
      const settledOptions = (0, _resolvePromiseOptions.resolvePromiseOptions)(options[type], value);
      this.updateToast(id, {
        ...settledOptions,
        type,
        timeout: settledOptions.timeout
      });
    };
    const handledPromise = promiseValue.then(result => {
      settle('success', result);
      return result;
    }).catch(error => {
      settle('error', error);
      return Promise.reject(error);
    });

    // Private API used exclusively by `Manager` to handoff the promise
    // back to the manager after it's handled here.
    if (Object.hasOwn(options, 'setPromise')) {
      options.setPromise(handledPromise);
    }
    return handledPromise;
  };
  pauseTimers() {
    if (this.areTimersPaused) {
      return;
    }
    this.areTimersPaused = true;
    this.stopTimers();
  }
  resumeTimers() {
    if (!this.areTimersPaused) {
      return;
    }
    this.areTimersPaused = false;
    if (!this.areTimersSuspended) {
      this.startTimers();
    }
  }
  stopTimers() {
    this.timers.forEach(timer => {
      // Timers added while stopped never ran, and stopped timers already
      // recorded their remaining time, so leave both alone.
      if (timer.timeout.isStarted()) {
        timer.timeout.clear();
        // `start` is stamped on every resume, so subtracting from `remaining`
        // (rather than from the original delay) keeps repeated pause/resume
        // cycles from handing the toast extra time.
        timer.remaining = Math.max(timer.remaining - (Date.now() - timer.start), 0);
      }
    });
  }
  startTimer = (timer, id) => {
    timer.remaining = timer.remaining > 0 ? timer.remaining : timer.delay;
    timer.timeout.start(timer.remaining, () => {
      this.clearTimer(id);
      this.closeToast(id);
    });
    timer.start = Date.now();
  };
  startTimers() {
    this.timers.forEach(this.startTimer);
  }
  restoreFocusToPrevElement() {
    returnFocusTo(this.state.prevFocusElement);
    const restored = !(0, _shadowDom.contains)(this.state.viewport, (0, _shadowDom.activeElement)((0, _owner.ownerDocument)(this.state.viewport)));
    // Clear the F6 origin so later visits don't restore stale focus. Keep it if focus couldn't
    // leave: clearing it unmounts the focus guards, and a focused guard would drop focus without
    // a blur, leaving the viewport `focused`.
    if (restored) {
      this.set('prevFocusElement', null);
    }
    return restored;
  }

  /**
   * Remembers where focus was before a pointer press inside the viewport, so closing the toast
   * that took focus can put it back. Call it before the browser moves focus (on `pointerdown`).
   */
  recordPointerFocusOrigin() {
    const viewport = this.state.viewport;
    const activeEl = (0, _shadowDom.activeElement)((0, _owner.ownerDocument)(viewport));
    if (!(0, _shadowDom.contains)(viewport, activeEl)) {
      this.pointerFocusOrigin = activeEl;
    } else if ((0, _focusVisible.isFocusVisible)(activeEl)) {
      // Focus is already inside through the keyboard, so an earlier pointer origin is stale.
      this.pointerFocusOrigin = null;
    }
  }
  handleDocumentPointerDown = event => {
    if (event.pointerType !== 'touch') {
      return;
    }
    const target = (0, _shadowDom.getTarget)(event);
    if ((0, _shadowDom.contains)(this.state.viewport, target)) {
      return;
    }

    // This is explicit touch activity outside the viewport, so the paused
    // interaction state should end even if the window focus state is unchanged.
    this.resumeTimers();
    this.update({
      hovering: false,
      focused: false
    });
  };
  scheduleTimer(id, delay) {
    const timer = {
      timeout: _useTimeout.Timeout.create(),
      start: 0,
      delay,
      remaining: delay
    };
    this.timers.set(id, timer);
    if (!this.areTimersSuspended && !selectors.expandedOrOutOfFocus(this.state)) {
      this.startTimer(timer, id);
    }
  }
  clearTimers() {
    this.timers.forEach(timer => {
      timer.timeout.clear();
    });
    this.timers.clear();
    this.areTimersPaused = false;
  }
  clearTimer(id) {
    this.timers.get(id)?.timeout.clear();
    this.timers.delete(id);
    if (this.timers.size === 0) {
      // No timers remain to keep paused; clear the flag so a fresh toast's
      // running timer can be paused again on hover/focus.
      this.areTimersPaused = false;
    }
  }
  setToasts(newToasts, clearInteraction = newToasts.length === 0) {
    const updates = {
      toasts: newToasts,
      toastMetadata: createToastMetadata(newToasts)
    };
    if (clearInteraction) {
      updates.hovering = false;
      updates.focused = false;
    }
    this.update(updates);
  }
  handleFocusManagement(toastId) {
    const {
      toasts,
      viewport
    } = this.state;
    const activeEl = (0, _shadowDom.activeElement)((0, _owner.ownerDocument)(viewport));
    // `contains` is `false` without a viewport.
    if (!(0, _shadowDom.contains)(viewport, activeEl)) {
      return;
    }
    if (!(0, _focusVisible.isFocusVisible)(activeEl)) {
      // A pointer press focused a toast (or one of its buttons). When that toast is the one
      // closing, return focus to where it was before the press instead of letting it fall to
      // `<body>` on unmount. Closing another toast leaves it where it is.
      const closingElement = toastId === undefined ? this.state.viewport : selectors.toast(this.state, toastId)?.ref?.current;
      if ((0, _shadowDom.contains)(closingElement, activeEl)) {
        const origin = this.pointerFocusOrigin;
        this.pointerFocusOrigin = null;
        if (origin) {
          returnFocusTo(origin);
        } else {
          // The toast was reached with F6 first, so the F6 origin is the place to return to.
          this.restoreFocusToPrevElement();
        }
      }
      return;
    }
    if (toastId === undefined) {
      this.restoreFocusToPrevElement();
      return;
    }
    const currentIndex = selectors.toastIndex(this.state, toastId);

    // A toast that was `limited` stays `inert` until React commits, so it can't take focus yet.
    const scan = (from, step) => {
      for (let index = from; index >= 0 && index < toasts.length; index += step) {
        const element = toasts[index].ref?.current;
        if (toasts[index].transitionStatus !== 'ending' && element && !element.inert) {
          return element;
        }
      }
      return null;
    };

    // Try to find the next toast that can hold focus, then fall back to the previous one.
    const nextElement = scan(currentIndex + 1, 1) ?? scan(currentIndex - 1, -1);
    if (nextElement) {
      nextElement.focus();
    } else {
      this.restoreFocusToPrevElement();
    }
  }
}
exports.ToastStore = ToastStore;