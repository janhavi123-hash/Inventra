import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Outlet, useNavigate } from "react-router-dom";
import { FiBell, FiLogOut, FiSearch, FiX } from "react-icons/fi";
import Sidebar from "./Sidebar";
import { useInventory } from "../context/InventoryContext";
import { useCurrentDate } from "../hooks/useCurrentDate";
import { getCurrentUser } from "../utils/currentUser";
import { getStore } from "../services/localStore";
import { hasPermission } from "../utils/permissions";

function Layout({ onLogout }) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationRef = useRef(null);
  const notificationPopoverRef = useRef(null);
  const notificationButtonRef = useRef(null);
  const [notificationPosition, setNotificationPosition] = useState({ top: 72, right: 16, maxHeight: 420 });
  const [searchText, setSearchText] = useState("");
  const { data, markNotification, markAllNotificationsRead, clearNotifications } = useInventory();
  const navigate = useNavigate();
  const now = useCurrentDate();
  const user = getCurrentUser();
  const store = getStore(user.storeId);
  const userInitial = user.name.trim().charAt(0).toUpperCase() || "U";
  const dateText = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" }).format(now);
  const notifications = useMemo(() => (data.notifications||[]).filter(item=>{
    if(item.audience==="admin")return user.role==="Admin";
    if(item.audience==="attendance")return hasPermission(user,"viewAttendance");
    if(item.audience==="sales")return hasPermission(user,"viewSales");
    if(item.audience==="inventory")return hasPermission(user,"viewProducts");
    return hasPermission(user,"viewNotifications");
  }), [data.notifications,user]);
  const unreadCount=notifications.filter(item=>!item.read).length;
  useEffect(() => {
    const closeOutside = (event) => { if (!notificationRef.current?.contains(event.target) && !notificationPopoverRef.current?.contains(event.target)) setNotificationsOpen(false); };
    const closeEscape = (event) => { if (event.key === "Escape") setNotificationsOpen(false); };
    document.addEventListener("mousedown", closeOutside); document.addEventListener("keydown", closeEscape);
    return () => { document.removeEventListener("mousedown", closeOutside); document.removeEventListener("keydown", closeEscape); };
  }, []);
  const handleSearch = (event) => {
    event.preventDefault();
    const query = searchText.trim().toLowerCase();
    if (!query) return;
    const match = Object.entries(data).find(([, rows]) => rows.some((row) => Object.values(row).join(" ").toLowerCase().includes(query)));
    if (match) navigate("/dashboard/" + match[0] + "?q=" + encodeURIComponent(searchText.trim()));
  };
  const toggleNotifications = () => {
    if (notificationsOpen) { setNotificationsOpen(false); return; }
    const rect = notificationButtonRef.current?.getBoundingClientRect();
    if (rect) {
      const top = Math.max(12, Math.min(rect.bottom + 8, window.innerHeight - 180));
      setNotificationPosition({ top, right: Math.max(12, window.innerWidth - rect.right), maxHeight: Math.max(160, window.innerHeight - top - 12) });
    }
    setNotificationsOpen(true);
  };
  return <div className="app-layout"><Sidebar /><div className="content-shell">
    <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>{store?.name||"Inventra"}</strong></div><div className="topbar-actions">
      <form className="search-box" onSubmit={handleSearch}><FiSearch /><input aria-label="Search records" value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search records..." /><button className="search-submit" aria-label="Submit search"><span>↵</span></button></form>
      <div className="notification-wrap" ref={notificationRef}><button ref={notificationButtonRef} className="icon-button notification-trigger" aria-label="Notifications" aria-expanded={notificationsOpen} aria-haspopup="dialog" onClick={toggleNotifications}><FiBell />{unreadCount>0&&<i>{unreadCount}</i>}</button>
        {notificationsOpen && createPortal(<section ref={notificationPopoverRef} className="notifications-popover" style={{ position:"fixed", top:notificationPosition.top, right:notificationPosition.right, maxHeight:notificationPosition.maxHeight, overflowY:"auto", zIndex:2147483000 }} role="dialog" aria-label="Notifications"><div className="notifications-heading"><div><strong>Notifications</strong><span>{unreadCount} unread</span></div><button className="close-notifications" onClick={() => setNotificationsOpen(false)} aria-label="Close notifications"><FiX /></button></div>
          <div className="notification-actions"><button onClick={markAllNotificationsRead}>Mark all as read</button><button onClick={clearNotifications}>Clear all</button></div>
          {notifications.length ? <ul>{notifications.map((item)=><li key={item.id} className={item.read?"is-read":""} onClick={()=>markNotification(item.id)}><span className={"notification-dot "+(item.title.toLowerCase().includes("out of stock")?"red":item.title.toLowerCase().includes("low stock")?"amber":"blue")}/><div><strong>{item.title}</strong><p>{item.detail}</p></div><small>{new Date(item.createdAt).toLocaleString("en-IN",{dateStyle:"short",timeStyle:"short"})}</small></li>)}</ul> : <p className="empty-notifications">You are all caught up.</p>}
        </section>, document.body)}
      </div><div className="topbar-date">{dateText}</div><button type="button" className="topbar-profile-button" onClick={() => navigate("/dashboard/account")} aria-label={`Open account for ${user.name}`} title="Open account">{userInitial}</button><button className="logout-button" onClick={onLogout}><FiLogOut/> <span>Log out</span></button>
    </div></header><main className="main-content"><Outlet context={{ onLogout }} /></main>
  </div></div>;
}
export default Layout;
