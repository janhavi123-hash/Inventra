import { useCallback, useEffect, useState } from "react";
import { DEFAULT_STORE_ID, getStore, saveStore } from "../services/localStore";

export const DEFAULT_REORDER_LIMIT = 10;
const activeStoreId = () => sessionStorage.getItem("inventra-active-store-id") || DEFAULT_STORE_ID;
const readLimit = () => Number(getStore(activeStoreId())?.lowStockThreshold ?? DEFAULT_REORDER_LIMIT);

export function useReorderLimit() {
  const [limit, setLimit] = useState(readLimit);
  useEffect(() => {
    const sync = () => setLimit(readLimit());
    window.addEventListener("inventra-store-settings-change", sync);
    window.addEventListener("inventra-active-store-change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("inventra-store-settings-change", sync);
      window.removeEventListener("inventra-active-store-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const updateLimit = useCallback((nextValue) => {
    const nextLimit = Math.max(0, Math.floor(Number(nextValue) || 0));
    const store = getStore(activeStoreId());
    if (store) saveStore({ ...store, lowStockThreshold:nextLimit });
    setLimit(nextLimit);
  }, []);
  return [limit, updateLimit];
}
