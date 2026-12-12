import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { DEFAULT_STORE_ID, getStore, getStoreData, saveStoreData } from "../services/localStore";
import { getCurrentUser } from "../utils/currentUser";
import { hasPermission, MODULE_PERMISSIONS } from "../utils/permissions";

const InventoryContext = createContext(null);
const idPrefixes = { products:"PRD", categories:"CAT", suppliers:"SUP", purchases:"PO", sales:"INV", customers:"CUS", employees:"EMP", warehouses:"WH", payments:"TXN", "stock-transactions":"ST" };
const currentStoreId = () => sessionStorage.getItem("inventra-active-store-id") || DEFAULT_STORE_ID;
const localDate=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;};
const collectionPermission=(collection,operation,values={})=>{
  if(collection==="attendance")return "manageAttendance";
  if(collection==="products"&&operation==="edit"&&values.quantity!==undefined)return "updateStock";
  const module=MODULE_PERMISSIONS[collection];if(!module)return null;
  return module[{add:1,edit:2,delete:3}[operation]]||module[0];
};

export function InventoryProvider({ children }) {
  const [storeId, setStoreId] = useState(currentStoreId);
  const [data, setData] = useState(() => getStoreData(currentStoreId()));
  useEffect(() => {
    const switchStore = () => {
      const nextStoreId = currentStoreId();
      setStoreId(nextStoreId);
      setData(getStoreData(nextStoreId));
    };
    window.addEventListener("inventra-active-store-change", switchStore);
    window.addEventListener("inventra-store-data-change", switchStore);
    return () => { window.removeEventListener("inventra-active-store-change", switchStore); window.removeEventListener("inventra-store-data-change", switchStore); };
  }, []);
  useEffect(() => { saveStoreData(storeId, data); }, [storeId, data]);

  const addRecord = useCallback((collection, values) => {
    const actor=getCurrentUser();if(!hasPermission(actor,collectionPermission(collection,"add",values)))return null;
    const suffix = Date.now().toString().slice(-6) + Math.floor(Math.random() * 90 + 10);
    const record = { id:(idPrefixes[collection] || "REC") + "-" + suffix, ...values, storeId };
    setData((current) => {
      const created={...current,[collection]:[record,...(current[collection]||[])]};
      created["activity-log"]=[{id:`ACT-${Date.now()}`,actor:actor.name,actorId:actor.id,action:`${collection.replaceAll("-"," ")} added`,record:values.name||values.id||record.id,module:collection,createdAt:new Date().toISOString(),storeId},...(current["activity-log"]||[])].slice(0,500);
      if(collection==="sales") created.notifications=[{id:`NTF-${Date.now()}`,title:"Sale recorded",detail:`${values.customer||"Customer"} · ₹${Number(values.amount||0).toLocaleString("en-IN")}`,createdAt:new Date().toISOString(),read:false,audience:"sales",storeId},...(current.notifications||[])].slice(0,200);
      if(collection==="attendance") created.notifications=[{id:`NTF-${Date.now()}`,title:values.status==="Leave"?"Employee marked on leave":values.checkOut?"Attendance checked out":"Attendance checked in",detail:`${values.employeeName||"Employee"} · ${values.date||"Today"}`,createdAt:new Date().toISOString(),read:false,audience:"attendance",storeId},...(current.notifications||[])].slice(0,200);
      return created;
    });
    return record;
  }, [storeId]);
  const updateRecord = useCallback((collection, id, values) => {
    const actor=getCurrentUser();if(!hasPermission(actor,collectionPermission(collection,"edit",values)))return false; const threshold=Number(getStore(storeId)?.lowStockThreshold??10);
    setData((current) => {const previous=(current[collection]||[]).find(row=>row.id===id);const next={ ...current, [collection]:(current[collection] || []).map((row) => row.id === id ? { ...row, ...values, id, storeId } : row), "activity-log":[{id:`ACT-${Date.now()}`,actor:actor.name,actorId:actor.id,action:`${collection.replaceAll("-"," ")} updated`,record:values.name||previous?.name||id,module:collection,createdAt:new Date().toISOString(),storeId},...(current["activity-log"]||[])].slice(0,500) };
      if(collection==="products"&&values.quantity!==undefined&&Number(values.quantity)!==Number(previous?.quantity)){const quantity=Number(values.quantity);const crossed=Number(previous?.quantity)>threshold&&quantity<=threshold;const out=Number(previous?.quantity)>0&&quantity===0;const title=out?"Product out of stock":crossed?"Low stock alert":"Stock quantity updated";next.notifications=[{id:`NTF-${Date.now()}`,title,detail:`${values.name||previous?.name||"Product"} · ${quantity} units remaining`,createdAt:new Date().toISOString(),read:false,audience:"inventory",storeId},...(current.notifications||[])].slice(0,200);}
      return next;});
  }, [storeId]);
  const deleteRecord = useCallback((collection, id) => {
    const actor=getCurrentUser();if(!hasPermission(actor,collectionPermission(collection,"delete")))return false; setData((current) => ({ ...current, [collection]:(current[collection] || []).filter((row) => row.id !== id), "activity-log":[{id:`ACT-${Date.now()}`,actor:actor.name,actorId:actor.id,action:`${collection.replaceAll("-"," ")} deleted`,record:id,module:collection,createdAt:new Date().toISOString(),storeId},...(current["activity-log"]||[])].slice(0,500) }));return true;
  }, [storeId]);

  const updateLocal = useCallback((updater) => setData((current) => updater(current)), []);
  const markNotification = useCallback((id, read=true) => updateLocal(current=>({...current,notifications:(current.notifications||[]).map(item=>item.id===id?{...item,read}:item)})),[updateLocal]);
  const markAllNotificationsRead = useCallback(() => updateLocal(current=>({...current,notifications:(current.notifications||[]).map(item=>({...item,read:true}))})),[updateLocal]);
  const clearNotifications = useCallback(() => updateLocal(current=>({...current,notifications:[]})),[updateLocal]);
  const checkIn = useCallback((employeeId, employeeName) => {
    const actor=getCurrentUser();if(!(actor.employeeId===employeeId&&hasPermission(actor,"viewAttendance"))&&!hasPermission(actor,"manageAttendance"))return {error:"You do not have permission to record attendance for this employee."};
    const date=localDate(); let result;
    setData(current=>{const existing=(current.attendance||[]).find(x=>x.employeeId===employeeId&&x.date===date&&!x.checkOut);if(existing){result={error:"This employee is already checked in."};return current;}
      result={id:`ATT-${Date.now()}`,employeeId,employeeName,date,checkIn:new Date().toISOString(),checkOut:"",status:"Incomplete",hours:null,correctionHistory:[],storeId};
      return {...current,attendance:[result,...(current.attendance||[])],notifications:[{id:`NTF-${Date.now()}`,title:"Employee checked in",detail:`${employeeName} checked in.`,createdAt:new Date().toISOString(),read:false,audience:"attendance",storeId},...(current.notifications||[])],"activity-log":[{id:`ACT-${Date.now()}`,actor:actor.name,actorId:actor.id,action:"Attendance checked in",record:employeeName,module:"attendance",createdAt:new Date().toISOString(),storeId},...(current["activity-log"]||[])]};}); return result;
  },[storeId]);
  const checkOut = useCallback((employeeId) => {const actor=getCurrentUser();if(!(actor.employeeId===employeeId&&hasPermission(actor,"viewAttendance"))&&!hasPermission(actor,"manageAttendance"))return {error:"You do not have permission to record attendance for this employee."};const now=new Date();let result;setData(current=>{const active=(current.attendance||[]).find(x=>x.employeeId===employeeId&&x.date===localDate()&&!x.checkOut);if(!active){result={error:"No active check-in was found for today."};return current;}const duration=Math.max(0,(now-new Date(active.checkIn))/3600000);result={...active,checkOut:now.toISOString(),hours:Math.round(duration*100)/100,status:"Present"};return {...current,attendance:current.attendance.map(x=>x.id===active.id?result:x),notifications:[{id:`NTF-${Date.now()}`,title:"Employee checked out",detail:`${active.employeeName} · ${result.hours} working hours`,createdAt:now.toISOString(),read:false,audience:"attendance",storeId},...(current.notifications||[])],"activity-log":[{id:`ACT-${Date.now()}`,actor:actor.name,actorId:actor.id,action:"Attendance checked out",record:active.employeeName,module:"attendance",createdAt:now.toISOString(),storeId},...(current["activity-log"]||[])]};});return result;},[storeId]);

  return <InventoryContext.Provider value={{ data, storeId, addRecord, updateRecord, deleteRecord, updateLocal, markNotification, markAllNotificationsRead, clearNotifications, checkIn, checkOut }}>{children}</InventoryContext.Provider>;
}

export function useInventory() {
  const context = useContext(InventoryContext);
  if (!context) throw new Error("useInventory must be used inside InventoryProvider");
  return context;
}
