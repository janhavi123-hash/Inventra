const FALLBACK_USER = { id:"", name:"Janhavi", role:"Admin", email:"admin@inventra.local", storeId:"STORE001", canUpdateStock:true, permissions:[] };
export function getCurrentUser() {
  if (typeof window === "undefined") return FALLBACK_USER;
  let permissions=[]; try { permissions=JSON.parse(sessionStorage.getItem("inventra-user-permissions")||"[]"); } catch {}
  return { id:sessionStorage.getItem("inventra-session-user-id")||FALLBACK_USER.id, name:sessionStorage.getItem("inventra-display-name")||FALLBACK_USER.name,
    role:sessionStorage.getItem("inventra-user-role")||FALLBACK_USER.role, email:sessionStorage.getItem("inventra-user-email")||FALLBACK_USER.email,
    storeId:sessionStorage.getItem("inventra-active-store-id")||FALLBACK_USER.storeId, employeeId:sessionStorage.getItem("inventra-employee-id")||"",
    canUpdateStock:sessionStorage.getItem("inventra-can-update-stock")==="true", permissions };
}
export function displayNameFromEmail(email) { const localPart=String(email||"").split("@")[0].replace(/[._-]+/g," ").trim(); if(!localPart||/^manager$/i.test(localPart))return FALLBACK_USER.name; return localPart.replace(/\b\w/g,(letter)=>letter.toUpperCase()); }
