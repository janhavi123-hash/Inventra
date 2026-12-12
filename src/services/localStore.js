import { inventoryData } from "../data/products";
import { ADMIN_PERMISSIONS } from "../utils/permissions";
export const DEFAULT_STORE_ID="STORE001";
const STORES_KEY="inventra-stores-v1", USERS_KEY="inventra-users-v1", DATA_KEY="inventra-store-data-v1";
const copy=(v)=>JSON.parse(JSON.stringify(v));
const extraCollections={attendance:[],notifications:[],"activity-log":[]};
const emptyData=()=>({...Object.fromEntries(Object.keys(inventoryData).map((k)=>[k,[]])),...copy(extraCollections)});
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||"null")??fallback;}catch{return fallback;}};
const write=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
const normalizeEmail=(email)=>String(email||"").trim().toLowerCase();
export function createStoreSeedData(storeId) {
  const seed={...copy(inventoryData),...copy(extraCollections)};
  Object.values(seed).forEach(rows=>rows.forEach(row=>{row.storeId=storeId;}));
  return seed;
}
function seedDefaultData() {
  const seed=createStoreSeedData(DEFAULT_STORE_ID);
  try { const old=JSON.parse(localStorage.getItem("inventra-inventory-data-v1")||"null"); if(old) for(const [collection,rows] of Object.entries(seed)){const saved=Array.isArray(old[collection])?old[collection]:[]; const ids=new Set(saved.map(r=>r.id)); seed[collection]=[...saved,...rows.filter(r=>!ids.has(r.id))];} } catch {}
  return seed;
}
export function initializeLocalStores() {
  let stores=read(STORES_KEY,null), users=read(USERS_KEY,null), allData=read(DATA_KEY,null);
  if(!Array.isArray(stores)||!stores.length) stores=[{id:DEFAULT_STORE_ID,name:"Inventra Supermarket Inventory",contact:"",ownerName:"Janhavi",lowStockThreshold:10,createdAt:new Date().toISOString()}];
  if(!Array.isArray(users)||!users.length) users=[{id:"USER-OWNER-001",name:"Janhavi",email:"admin@inventra.local",password:"admin123",role:"Admin",storeId:DEFAULT_STORE_ID,active:true,permissions:ADMIN_PERMISSIONS,createdAt:new Date().toISOString()}];
  users=users.map(user=>user.role==="Admin"?{...user,permissions:ADMIN_PERMISSIONS}:user.canUpdateStock&&!user.permissions?.length?{...user,permissions:["viewDashboard","viewProducts","updateStock"]}:user);
  if(!allData||typeof allData!=="object") allData={};
  stores.forEach(store=>{
    let existing=allData[store.id];
    if(!store.seedVersion) {
      const seed=store.id===DEFAULT_STORE_ID?seedDefaultData():createStoreSeedData(store.id);
      if(existing) for(const [key,rows] of Object.entries(existing)) if(Array.isArray(rows)&&rows.length) seed[key]=rows;
      existing=seed;
      store.seedVersion=1;
    }
    if(!existing)existing=createStoreSeedData(store.id);
    allData[store.id]={...emptyData(),...existing};
    Object.entries(allData[store.id]).forEach(([key,rows])=>{if(Array.isArray(rows)) allData[store.id][key]=rows.map(row=>({...row,storeId:store.id}));});
  });
  write(STORES_KEY,stores);write(USERS_KEY,users);write(DATA_KEY,allData);
  return {stores,users,data:allData};
}
initializeLocalStores();
export function getStores(){return read(STORES_KEY,[]);}
export function getStore(storeId){return getStores().find(store=>store.id===storeId)||null;}
export function saveStore(store){const stores=getStores(); const next=stores.some(x=>x.id===store.id)?stores.map(x=>x.id===store.id?{...x,...store}:x):[...stores,store];write(STORES_KEY,next);window.dispatchEvent(new Event("inventra-store-settings-change"));return store;}
export function getUsers(){return read(USERS_KEY,[]);}
export function getUserById(id){return getUsers().find(user=>user.id===id)||null;}
export function getUsersForStore(id){return getUsers().filter(user=>user.storeId===id);}
export function authenticateUser(email,password){const user=getUsers().find(x=>normalizeEmail(x.email)===normalizeEmail(email)&&x.password===password);return !user||!user.active?null:{...user};}
function nextStoreId(){const used=new Set(getStores().map(x=>x.id));let n=1;while(used.has(`STORE${String(n).padStart(3,"0")}`))n++;return `STORE${String(n).padStart(3,"0")}`;}
function nextUserId(){return `USER-${Date.now()}-${Math.floor(Math.random()*900+100)}`;}
export function createStoreOwner({name,email,password,storeName,contact,lowStockThreshold}){
  const normalized=normalizeEmail(email);if(getUsers().some(x=>normalizeEmail(x.email)===normalized))throw new Error("An account with this email already exists. Log in instead.");
  const id=nextStoreId(),store={id,name:storeName.trim(),contact:contact.trim(),ownerName:name.trim(),lowStockThreshold:Math.max(0,Math.floor(Number(lowStockThreshold)||0)),seedVersion:1,createdAt:new Date().toISOString()};
  saveStore(store);const allData=read(DATA_KEY,{});allData[id]=createStoreSeedData(id);write(DATA_KEY,allData);
  const user={id:nextUserId(),name:name.trim(),email:normalized,password,role:"Admin",storeId:id,active:true,permissions:ADMIN_PERMISSIONS,createdAt:new Date().toISOString()};write(USERS_KEY,[...getUsers(),user]);
  appendActivity(id,user,"Store created",store.name,"settings");return {user,store};
}
export function createStaffAccount(storeId,{name,email,password,permissions=[],employeeId=""}){
  const normalized=normalizeEmail(email);if(getUsers().some(x=>normalizeEmail(x.email)===normalized))throw new Error("An account with this email already exists.");
  if(employeeId&&getUsersForStore(storeId).some(x=>x.employeeId===employeeId))throw new Error("This employee already has a login account.");
  const user={id:nextUserId(),name:name.trim(),email:normalized,password,role:"Staff",storeId,active:true,permissions:[...new Set(permissions)],employeeId,createdAt:new Date().toISOString()};write(USERS_KEY,[...getUsers(),user]);window.dispatchEvent(new Event("inventra-users-change"));
  appendActivity(storeId,getCurrentActor(),"Staff account created",user.name,"staff");pushNotification(storeId,{title:"Staff account created",detail:`${user.name} can now access the workspace.`,audience:"admin"});return user;
}
function getCurrentActor(){return {id:sessionStorage.getItem("inventra-session-user-id")||"",name:sessionStorage.getItem("inventra-display-name")||"Store owner"};}
export function updateStaffAccount(userId,updates,storeId){const users=getUsers();const target=users.find(x=>x.id===userId&&x.storeId===storeId&&x.role==="Staff");if(!target)return;write(USERS_KEY,users.map(x=>x.id===userId&&x.storeId===storeId&&x.role==="Staff"?{...x,...updates,id:x.id,storeId:x.storeId}:x));window.dispatchEvent(new Event("inventra-users-change"));appendActivity(storeId,getCurrentActor(),updates.active!==undefined?`Staff account ${updates.active?"activated":"deactivated"}`:updates.password?"Staff password reset":"Staff permissions updated",target.name,"staff");pushNotification(storeId,{title:updates.active===false?"Staff account deactivated":"Staff account updated",detail:`${target.name}'s access was updated.`,audience:"admin"});}
export function removeStaffAccount(id,storeId){const target=getUsers().find(x=>x.id===id&&x.storeId===storeId&&x.role==="Staff");write(USERS_KEY,getUsers().filter(x=>!(x.id===id&&x.storeId===storeId&&x.role==="Staff")));window.dispatchEvent(new Event("inventra-users-change"));if(target)appendActivity(storeId,getCurrentActor(),"Staff account removed",target.name,"staff");}
export function getStoreData(storeId){const all=read(DATA_KEY,{});const source=all[storeId]||createStoreSeedData(storeId);return Object.fromEntries(Object.entries({...emptyData(),...source}).map(([key,rows])=>[key,(Array.isArray(rows)?rows:[]).map(row=>({...row,storeId}))]));}
export function saveStoreData(storeId,data){const all=read(DATA_KEY,{});all[storeId]=Object.fromEntries(Object.entries(data).map(([key,rows])=>[key,(rows||[]).map(row=>({...row,storeId}))]));write(DATA_KEY,all);}
export function appendActivity(storeId,actor,action,record,module){const all=read(DATA_KEY,{});const scoped=all[storeId]||createStoreSeedData(storeId);scoped["activity-log"]=[{id:`ACT-${Date.now()}-${Math.random().toString(36).slice(2,6)}`,actor:actor?.name||"Store owner",actorId:actor?.id||"",action,record,module,createdAt:new Date().toISOString(),storeId},...(scoped["activity-log"]||[])].slice(0,500);all[storeId]=scoped;write(DATA_KEY,all);window.dispatchEvent(new Event("inventra-store-data-change"));}
export function pushNotification(storeId,item){const all=read(DATA_KEY,{});const scoped=all[storeId]||createStoreSeedData(storeId);const duplicate=(scoped.notifications||[]).some(x=>x.title===item.title&&x.detail===item.detail&&Date.now()-new Date(x.createdAt).getTime()<60000);if(!duplicate)scoped.notifications=[{id:`NTF-${Date.now()}-${Math.random().toString(36).slice(2,6)}`,read:false,createdAt:new Date().toISOString(),...item,storeId},...(scoped.notifications||[])].slice(0,200);all[storeId]=scoped;write(DATA_KEY,all);window.dispatchEvent(new Event("inventra-store-data-change"));}
