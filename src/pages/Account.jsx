import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { FiUser, FiMail, FiBriefcase, FiShield, FiSliders, FiLogOut, FiSave, FiHash } from "react-icons/fi";
import { getCurrentUser } from "../utils/currentUser";
import { useReorderLimit } from "../hooks/useReorderLimit";
import { appendActivity, getStore, saveStore, pushNotification } from "../services/localStore";
import { hasPermission } from "../utils/permissions";

function Account() {
  const user = getCurrentUser();
  const { onLogout } = useOutletContext();
  const [reorderLimit, setReorderLimit] = useReorderLimit();
  const [draftLimit, setDraftLimit] = useState(String(reorderLimit));
  const [store, setStore] = useState(() => getStore(user.storeId));
  const [storeName, setStoreName] = useState(() => getStore(user.storeId)?.name || "");
  const [storeContact, setStoreContact] = useState(() => getStore(user.storeId)?.contact || "");
  const [saved, setSaved] = useState(false);
  const isAdmin = hasPermission(user,"manageSettings");
  const initial = user.name.trim().charAt(0).toUpperCase() || "U";
  const saveLimit = (event) => {
    event.preventDefault();
    const value = Number(draftLimit);
    if (!Number.isFinite(value) || value < 0) return;
    const updatedStore = { ...store, name:storeName.trim(), contact:storeContact.trim(), lowStockThreshold:Math.floor(value) };
    saveStore(updatedStore);
    appendActivity(user.storeId,user,"Store settings updated",`${updatedStore.name} · low-stock below ${updatedStore.lowStockThreshold} units`,"settings");
    pushNotification(user.storeId,{title:"Store settings updated",detail:`${user.name} changed the low-stock threshold to ${updatedStore.lowStockThreshold} units.`,audience:"admin"});
    setStore(updatedStore);
    setReorderLimit(value);
    setDraftLimit(String(Math.floor(value)));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  return <div className="page account-page">
    <div className="page-heading"><div><p className="eyebrow">YOUR WORKSPACE</p><h1>Account</h1><p className="page-subtitle">Your profile and workspace settings.</p></div></div>
    <section className="panel account-panel"><div className="account-hero"><div className="account-avatar">{initial}</div><div><h2>{user.name}</h2><p>{user.role}</p></div></div>
      <div className="account-details">
        <div className="account-detail"><span className="detail-icon"><FiUser /></span><div><small>Display name</small><strong>{user.name}</strong></div></div>
        <div className="account-detail"><span className="detail-icon"><FiBriefcase /></span><div><small>Role</small><strong>{user.role}</strong></div></div>
        <div className="account-detail"><span className="detail-icon"><FiMail /></span><div><small>Email</small><strong>{user.email}</strong></div></div>
        <div className="account-detail"><span className="detail-icon"><FiShield /></span><div><small>Workspace</small><strong>{store?.name}</strong></div></div>
        <div className="account-detail"><span className="detail-icon"><FiHash /></span><div><small>Store ID</small><strong>{store?.id}</strong></div></div>
      </div>
      <p className="account-note">Account information for your Inventra workspace.</p>
      <section className="reorder-settings" aria-labelledby="reorder-heading">
        <div className="reorder-settings-heading"><span className="detail-icon"><FiSliders/></span><div><h2 id="reorder-heading">Workspace settings</h2><p>Store details and the low-stock rule shared with your staff.</p></div></div>
        {isAdmin ? <form className="reorder-settings-form" onSubmit={saveLimit}><div className="account-setting-fields"><label htmlFor="store-name">Store name</label><input id="store-name" type="text" value={storeName} onChange={(event)=>setStoreName(event.target.value)} required minLength="2" /><label htmlFor="store-contact">Contact details</label><input id="store-contact" type="text" value={storeContact} onChange={(event)=>setStoreContact(event.target.value)} placeholder="Phone or email"/><label htmlFor="reorder-limit">Low-stock threshold</label><input id="reorder-limit" type="number" min="0" step="1" value={draftLimit} onChange={(event)=>setDraftLimit(event.target.value)} required/><span>units</span><button className="primary-button" type="submit"><FiSave/> Save settings</button></div>{saved&&<p className="reorder-saved" role="status">Workspace settings saved.</p>}</form> : <p className="admin-settings-note">Only an administrator can change workspace settings. Current low-stock threshold: <strong>{reorderLimit} units</strong>.</p>}
      </section>
      <div className="account-actions"><button type="button" className="account-logout-button" onClick={onLogout}><FiLogOut/> Log out</button></div>
    </section>
  </div>;
}
export default Account;
