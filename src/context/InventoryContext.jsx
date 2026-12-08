import { createContext, useContext, useEffect, useState } from "react";
import { inventoryData } from "../data/products";

const InventoryContext = createContext(null);
const storageKey = "inventra-inventory-data-v1";
const idPrefixes = { products: "PRD", categories: "CAT", suppliers: "SUP", purchases: "PO", sales: "INV", customers: "CUS", employees: "EMP", warehouses: "WH", payments: "TXN", "stock-transactions": "ST" };

function readStoredData() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (!stored) return inventoryData;
    return Object.fromEntries(Object.entries(inventoryData).map(([key, seedRows]) => {
      const savedRows = Array.isArray(stored[key]) ? stored[key] : [];
      const savedIds = new Set(savedRows.map((row) => row.id));
      return [key, [...savedRows, ...seedRows.filter((row) => !savedIds.has(row.id))]];
    }));
  } catch {
    return inventoryData;
  }
}

export function InventoryProvider({ children }) {
  const [data, setData] = useState(readStoredData);
  useEffect(() => localStorage.setItem(storageKey, JSON.stringify(data)), [data]);

  const addRecord = (collection, values) => {
    const suffix = Date.now().toString().slice(-6) + Math.floor(Math.random() * 90 + 10);
    const record = { id: (idPrefixes[collection] || "REC") + "-" + suffix, ...values };
    setData((current) => ({ ...current, [collection]: [record, ...(current[collection] || [])] }));
    return record;
  };

  const updateRecord = (collection, id, values) => {
    setData((current) => ({ ...current, [collection]: (current[collection] || []).map((row) => row.id === id ? { ...row, ...values, id } : row) }));
  };

  const deleteRecord = (collection, id) => {
    setData((current) => ({ ...current, [collection]: (current[collection] || []).filter((row) => row.id !== id) }));
  };

  return <InventoryContext.Provider value={{ data, addRecord, updateRecord, deleteRecord }}>{children}</InventoryContext.Provider>;
}

export function useInventory() {
  const context = useContext(InventoryContext);
  if (!context) throw new Error("useInventory must be used inside InventoryProvider");
  return context;
}
