import { SelectFilterPopup } from "./SelectFilterPopup.mjs";
import { SelectFilterList } from "./SelectFilterList.mjs";
import { SelectFilterGroup } from "./SelectFilterGroup.mjs";
import { SelectFilterItem } from "./SelectFilterItem.mjs";
import { useSelectFilterTriggerProps } from "./useSelectFilterTriggerProps.mjs";
export const SELECT_FILTER_IMPL = {
  Popup: SelectFilterPopup,
  List: SelectFilterList,
  Group: SelectFilterGroup,
  Item: SelectFilterItem,
  useTriggerProps: useSelectFilterTriggerProps
};