import { useSelector } from "react-redux";

export default function UseStatusTransitionFlow(statusFlag, module) {
  const supplierStatusTransitionData = useSelector(
    (state) => state.commonState.supplierStatusTransitionFlow
  );

  const inventoryTransferStatusTransitionData = useSelector(
    (state) => state.commonState.inventoryTransferStatusTransitionFlow
  );

  const quotationStatusTransitionData = useSelector(
    (state) => state.commonState.quotationStatusTransitionFlow
  );

  if(module == "supplier-or-purchase-invoice") {
  if (!supplierStatusTransitionData?.data?.length) {
    return [];
  }
  
  const matchingStatus = supplierStatusTransitionData.data.find(
    (item) => item.status_flag === statusFlag
  );

  return matchingStatus ? matchingStatus.action_status_flag : [];
  }

  if(module == "inventory-transfer") {
    if (!inventoryTransferStatusTransitionData?.data?.length) {
      return [];
    }

    const matchingStatus = inventoryTransferStatusTransitionData.data.find(
      (item) => item.status_flag === statusFlag
    );

    return matchingStatus ? matchingStatus.action_status_flag : [];
  }


  if (module == "quotation") {
    if (!quotationStatusTransitionData?.data?.length) {
      return [];
    }

    const matchingStatus = quotationStatusTransitionData.data.find(
      (item) => item.status_flag === statusFlag
    );

    return matchingStatus ? matchingStatus.action_status_flag : [];
  }
}
