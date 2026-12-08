import { useEffect, useMemo, useRef, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { FiBell, FiSearch, FiX } from "react-icons/fi";
import Sidebar from "./Sidebar";
import { useInventory } from "../context/InventoryContext";
import { useCurrentDate } from "../hooks/useCurrentDate";

function Layout() {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [readNotifications, setReadNotifications] = useState([]);
  const [clearedNotifications, setClearedNotifications] = useState(false);
  const notificationRef = useRef(null);
  const [searchText, setSearchText] = useState("");
  const { data } = useInventory();
  const navigate = useNavigate();
  const now = useCurrentDate();
  const dateText = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" }).format(now);
  const notifications = useMemo(() => {
    const lowStock = data.products.filter((product) => Number(product.quantity) <= 10).map((product) => ({ title: Number(product.quantity) === 0 ? "Product out of stock" : "Low stock alert", detail: product.name + " - " + product.quantity + " units remaining", tone: Number(product.quantity) === 0 ? "red" : "amber" }));
    const pending = data.payments.filter((payment) => payment.status === "Pending").map((payment) => ({ title: "Payment pending", detail: payment.customer + " - INR " + Number(payment.amount).toLocaleString("en-IN"), tone: "blue" }));
    return [...lowStock, ...pending];
  }, [data]);
  useEffect(() => {
    const closeOutside = (event) => { if (notificationRef.current && !notificationRef.current.contains(event.target)) setNotificationsOpen(false); };
    const closeEscape = (event) => { if (event.key === "Escape") setNotificationsOpen(false); };
    document.addEventListener("mousedown", closeOutside); document.addEventListener("keydown", closeEscape);
    return () => { document.removeEventListener("mousedown", closeOutside); document.removeEventListener("keydown", closeEscape); };
  }, []);
  const handleSearch = (event) => {
    event.preventDefault();
    const query = searchText.trim().toLowerCase();
    if (!query) return;
    const match = Object.entries(data).find(([, rows]) => rows.some((row) => Object.values(row).join(" ").toLowerCase().includes(query)));
    if (match) navigate("/" + match[0] + "?q=" + encodeURIComponent(searchText.trim()));
  };
  return <div className="app-layout"><Sidebar /><div className="content-shell">
    <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>Inventra</strong></div><div className="topbar-actions">
      <form className="search-box" onSubmit={handleSearch}><FiSearch /><input aria-label="Search records" value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search records..." /><button className="search-submit" aria-label="Submit search"><span>↵</span></button></form>
      <div className="notification-wrap" ref={notificationRef}><button className="icon-button notification-trigger" aria-label="Notifications" aria-expanded={notificationsOpen} aria-haspopup="dialog" onClick={() => {setNotificationsOpen(!notificationsOpen);setClearedNotifications(false);}}><FiBell />{notifications.length > readNotifications.length && !clearedNotifications && <i>{notifications.length-readNotifications.length}</i>}</button>
        {notificationsOpen && <section className="notifications-popover" role="dialog" aria-label="Notifications"><div className="notifications-heading"><div><strong>Notifications</strong><span>{clearedNotifications ? "0" : notifications.length-readNotifications.length} unread</span></div><button className="close-notifications" onClick={() => setNotificationsOpen(false)} aria-label="Close notifications"><FiX /></button></div>
          <div className="notification-actions"><button onClick={() => setReadNotifications(notifications.map((_,i)=>i))}>Mark all as read</button><button onClick={() => {setClearedNotifications(true);setReadNotifications(notifications.map((_,i)=>i));}}>Clear all</button></div>
          {!clearedNotifications && notifications.length ? <ul>{notifications.map((item,index)=><li key={item.title+item.detail} className={readNotifications.includes(index)?"is-read":""}><span className={"notification-dot "+item.tone}/><div><strong>{item.title}</strong><p>{item.detail}</p></div><small>{index===0?"Now":"Today"}</small></li>)}</ul> : <p className="empty-notifications">You are all caught up.</p>}
        </section>}
      </div><div className="topbar-date">{dateText}</div>
    </div></header><main className="main-content"><Outlet /></main>
  </div></div>;
}
export default Layout;
