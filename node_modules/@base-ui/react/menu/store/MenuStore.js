"use strict";
'use client';

var _interopRequireWildcard = require("@babel/runtime/helpers/interopRequireWildcard").default;
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.MenuStore = void 0;
exports.createNullMenuStore = createNullMenuStore;
var React = _interopRequireWildcard(require("react"));
var _empty = require("@base-ui/utils/empty");
var _platform = require("@base-ui/utils/platform");
var _useTimeout = require("@base-ui/utils/useTimeout");
var _PopupTreeRegistry = require("../../utils/popups/tree/PopupTreeRegistry");
var _NullStore = require("../../utils/popups/NullStore");
var _reasons = require("../../internals/reasons");
var _store = require("../../utils/popups/store");
var _isKeyboardOpen = require("../../utils/isKeyboardOpen");
/**
 * The open state a `Menu.Root` last committed.
 */

const selectors = {
  ..._store.popupStoreSelectors,
  disabled: state => state.parent.type === 'menubar' ? state.parent.context.disabled || state.disabled : state.disabled,
  modal: state => (state.parent.type === undefined || state.parent.type === 'context-menu') && (state.modal ?? true),
  openMethod: state => state.openMethod,
  keyboardOpen: state => state.keyboardOpen,
  allowMouseEnter: state => state.allowMouseEnter,
  highlightItemOnHover: state => state.highlightItemOnHover,
  parent: state => state.parent,
  rootId: state => {
    if (state.parent.type === 'menu') {
      return state.parent.store.select('rootId');
    }
    return state.parent.type !== undefined ? state.parent.context.rootId : state.rootId;
  },
  activeIndex: state => state.activeIndex,
  listElement: state => state.listElement,
  /** The trigger's `aria-controls`: the list when one holds the `menu` role, else the popup. */
  triggerControlsId: (state, triggerId) => {
    const popupId = _store.popupStoreSelectors.triggerPopupId(state, triggerId);
    return popupId ? state.listElement?.id || popupId : undefined;
  },
  filterTriggerProps: state => state.filterTriggerProps,
  inputProps: state => state.inputProps,
  // `aria-selected` is invalid on `menuitem`, but Safari VoiceOver needs it for arrow-key
  // navigation. Limit it to WebKit while the input has focus so normal VoiceOver navigation
  // does not encounter the invalid attribute.
  webkitAriaSelected: (state, highlighted) => _platform.platform.engine.webkit && state.inputFocused && highlighted ? true : undefined,
  highlightedItemId: state => state.highlightedItem?.id || undefined,
  isActive: (state, itemIndex) => state.activeIndex === itemIndex,
  highlightedWhileOpen: (state, highlighted) => highlighted && _store.popupStoreSelectors.open(state),
  hoverEnabled: state => state.hoverEnabled,
  // `trigger-change` describes a popup moving between triggers, which only has
  // meaning while it is open. Dropping it once closed keeps a late or stale
  // restoration from marking a closing popup instant and skipping its exit
  // transition, including on close paths that never reach `setOpen` — a
  // controlled consumer committing `open={false}` goes straight through the prop.
  instantType: state => state.instantType === 'trigger-change' && !_store.popupStoreSelectors.open(state) ? undefined : state.instantType,
  lastOpenChangeReason: state => state.openChangeReason,
  popupTree: state => {
    if (state.parent.type === 'menu') {
      return state.parent.store.select('popupTree');
    }
    return state.activeTriggerElement && state.triggerTree || state.ownTree;
  },
  popupParentNodeId: state => state.activeTriggerElement && state.triggerParentNodeId !== undefined ? state.triggerParentNodeId : state.popupParentNodeId,
  itemProps: state => state.itemProps,
  closeDelay: state => state.closeDelay,
  adaptiveOrigin: state => state.adaptiveOrigin,
  keyboardEventRelay: state => {
    if (state.keyboardEventRelay) {
      return state.keyboardEventRelay;
    }
    if (state.parent.type === 'menu') {
      return state.parent.store.select('keyboardEventRelay');
    }
    return undefined;
  }
};

/**
 * The store view that detached handle-backed triggers read from. Both the real `MenuStore` and the
 * inert fallback store satisfy it, so a trigger can read from whichever store the handle currently
 * exposes. Narrowed to the members a trigger actually uses — the trigger-data members plus `setOpen`
 * (called by the focus guards) — so the exposed surface can't bypass the open-change pipeline; on
 * the detached fallback store every one of these mutations is a no-op.
 */

class MenuStore extends _store.BasePopupStore {
  constructor(initialState, defaultPopupId) {
    const state = createInitialState(defaultPopupId, initialState);
    super(state, createInitialContext(), selectors);

    // Share the mouse-up trigger ref of the parent menu, if any. This observes the store's own
    // state, so the subscription lives exactly as long as the store and needs no cleanup.
    void this.observe('parent', parent => {
      if (parent.type === 'menu') {
        this.context.allowMouseUpTriggerRef = parent.store.context.allowMouseUpTriggerRef;
      } else if (parent.type !== undefined) {
        this.context.allowMouseUpTriggerRef = parent.context.allowMouseUpTriggerRef;
      }
    });
  }

  /**
   * Registers the menu's node in the popup tree its location names, and moves the same node
   * whenever the location changes, so its snapshot follows it.
   * @returns A function that removes the node and stops following the location.
   */
  registerTreeNode(id) {
    const node = {
      id,
      parentId: null
    };
    let tree = null;
    const sync = () => {
      node.parentId = this.select('popupParentNodeId');
      const nextTree = this.select('popupTree');
      if (nextTree !== tree) {
        tree?.removeNode(node);
        nextTree.addNode(node);
        tree = nextTree;
      }
    };
    sync();
    const unsubscribe = this.subscribe(sync);
    return () => {
      unsubscribe();
      tree?.removeNode(node);
    };
  }

  /**
   * Propagates changes of the parent menu's shared tree state to this store's subscribers.
   * The owning `Menu.Root` calls it from an effect so the parent store subscription is released
   * when the submenu unmounts.
   * @returns A function that removes the parent store subscription.
   */
  subscribeToParentMenu() {
    const parent = this.state.parent;
    if (parent.type !== 'menu') {
      return undefined;
    }
    let rootId = parent.store.select('rootId');
    let floatingTreeRoot = parent.store.select('popupTree');
    let keyboardEventRelay = parent.store.select('keyboardEventRelay');
    return parent.store.subscribe(() => {
      const nextRootId = parent.store.select('rootId');
      const nextFloatingTreeRoot = parent.store.select('popupTree');
      const nextKeyboardEventRelay = parent.store.select('keyboardEventRelay');
      if (rootId === nextRootId && floatingTreeRoot === nextFloatingTreeRoot && keyboardEventRelay === nextKeyboardEventRelay) {
        return;
      }
      rootId = nextRootId;
      floatingTreeRoot = nextFloatingTreeRoot;
      keyboardEventRelay = nextKeyboardEventRelay;
      this.notifyAll();
    });
  }
  isOpenChangeIgnored(nextOpen, eventDetails) {
    const getCommittedOpenState = this.context.getCommittedOpenState;
    if (!getCommittedOpenState) {
      return true;
    }

    // Some mobile browsers fire `focus` and then a delayed `click` for one tap. Without this guard,
    // a menu that opened on focus would close on the click right away.
    const nativeEvent = eventDetails.event;
    if (!nextOpen && eventDetails.reason !== _reasons.REASONS.itemPress && nativeEvent?.type === 'click' && nativeEvent.pointerType === 'touch' && !this.context.allowTouchToClose) {
      return true;
    }

    // Repeated requests are compared against what the Root last committed.
    const committed = getCommittedOpenState();
    return committed.open === nextOpen && eventDetails.trigger === committed.activeTriggerElement && committed.openChangeReason === eventDetails.reason;
  }
  getCloseTrigger() {
    // Reports the trigger the Root last rendered, which repeated requests are compared against.
    // The store can already hold a newer trigger from a request that hasn't rendered yet.
    return this.context.getCommittedOpenState().activeTriggerElement;
  }
  isCommittedSynchronously() {
    return false;
  }
  prepareOpenChange(nextOpen, eventDetails) {
    const reason = eventDetails.reason;
    const nativeEvent = eventDetails.event;
    if (nextOpen && reason === _reasons.REASONS.triggerFocus) {
      this.context.allowTouchToClose = false;
      this.context.allowTouchToCloseTimeout.start(300, () => {
        this.context.allowTouchToClose = true;
      });
    } else {
      this.context.allowTouchToClose = true;
      this.context.allowTouchToCloseTimeout.clear();
    }
    this.context.lastOpenChangeEvent = eventDetails.event;
    let instantType;
    if (this.state.parent.type === 'menubar' && (reason === _reasons.REASONS.triggerFocus || reason === _reasons.REASONS.focusOut || reason === _reasons.REASONS.triggerHover || reason === _reasons.REASONS.listNavigation || reason === _reasons.REASONS.siblingOpen)) {
      instantType = 'group';
    } else {
      instantType = (0, _store.getPressPopupInstantType)(nextOpen, reason, nativeEvent);
    }

    // `instantType` lands in the same update that mounts the popup subtree: in React 17 legacy
    // mode the update can flush synchronously, and a separate `instantType` write after it would
    // come too late for an initially open submenu seeding its own store from this one.
    return {
      keyboardOpen: nextOpen && (0, _isKeyboardOpen.isKeyboardOpen)(reason, nativeEvent),
      instantType
    };
  }
  prepareOpenPropChange() {
    return {
      instantType: undefined
    };
  }
  prepareUnmount() {
    return {
      allowMouseEnter: false
    };
  }
  setActiveIndex(activeIndex, reason, event) {
    // Only a write that changes the index is reported. Tagging a no-op, or a write back to the
    // reported item before the change commits, would let a later registry-driven re-emit report
    // this reason instead of `none`.
    if (this.state.activeIndex !== activeIndex) {
      const item = activeIndex === null ? undefined : this.context.itemDomElements.current[activeIndex];
      const isWriteBack = item === this.context.reportedItem;
      this.context.highlightReason = isWriteBack ? 'none' : reason;
      this.context.highlightEvent = isWriteBack ? undefined : event;
    }
    this.set('activeIndex', activeIndex);
  }
  highlightItem(element, reason, event) {
    const index = this.context.itemDomElements.current.indexOf(element);
    if (index > -1) {
      this.setActiveIndex(index, reason, event);
    }
  }
}

/**
 * Creates the inert fallback store used by detached handle-backed triggers while no `Menu.Root` is
 * attached. It preserves a menu-specific trigger registry in context so detached triggers can
 * register before migrating to the live root store. `NullStore` supplies the no-op `setOpen`
 * alongside inert reads/writes, so a trigger can hand the store to focus-guard helpers that expect
 * `setOpen` without it ever taking effect while detached.
 */
exports.MenuStore = MenuStore;
function createNullMenuStore() {
  return new _NullStore.NullStore(createInitialState(), createInitialContext(), selectors);
}
function createInitialContext() {
  return {
    ...(0, _store.createPopupStoreContext)(),
    positionerRef: /*#__PURE__*/React.createRef(),
    typingRef: {
      current: false
    },
    itemDomElements: {
      current: []
    },
    itemLabels: {
      current: []
    },
    highlightReason: 'none',
    highlightEvent: undefined,
    reportedItem: undefined,
    allowMouseUpTriggerRef: {
      current: false
    },
    virtualFocusRef: undefined,
    triggerFocusTargetRef: /*#__PURE__*/React.createRef(),
    beforeTriggerFocusGuardRef: /*#__PURE__*/React.createRef(),
    beforeContentFocusGuardRef: /*#__PURE__*/React.createRef(),
    lastOpenChangeEvent: undefined,
    allowTouchToClose: true,
    allowTouchToCloseTimeout: new _useTimeout.Timeout(),
    getCommittedOpenState: undefined
  };
}
function createInitialState(defaultPopupId, initialState) {
  return {
    ...(0, _store.createInitialPopupStoreState)(defaultPopupId),
    disabled: false,
    modal: true,
    openMethod: null,
    keyboardOpen: false,
    allowMouseEnter: false,
    highlightItemOnHover: true,
    parent: {
      type: undefined
    },
    rootId: undefined,
    activeIndex: null,
    listElement: null,
    filterTriggerProps: _empty.EMPTY_OBJECT,
    inputProps: _empty.EMPTY_OBJECT,
    inputFocused: false,
    highlightedItem: undefined,
    hoverEnabled: true,
    instantType: undefined,
    openChangeReason: null,
    ownTree: new _PopupTreeRegistry.PopupTreeRegistry(),
    triggerTree: undefined,
    triggerParentNodeId: undefined,
    itemProps: _empty.EMPTY_OBJECT,
    keyboardEventRelay: undefined,
    closeDelay: 0,
    adaptiveOrigin: undefined,
    ...initialState
  };
}