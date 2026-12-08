import { useState } from "react";
import { NavLink } from "react-router-dom";
import { FiActivity, FiArchive, FiBox, FiBriefcase, FiCreditCard, FiFileText, FiGrid, FiLayers, FiMenu, FiShoppingBag, FiTruck, FiUsers } from "react-icons/fi";

const links = [
  ["/", "Overview", FiGrid, true], ["/products", "Products", FiBox], ["/categories", "Categories", FiLayers],
  ["/suppliers", "Suppliers", FiTruck], ["/purchases", "Purchases", FiArchive], ["/sales", "Sales", FiShoppingBag],
  ["/customers", "Customers", FiUsers], ["/employees", "Employees", FiBriefcase], ["/warehouses", "Warehouses", FiLayers],
  ["/payments", "Payments", FiCreditCard], ["/stock-transactions", "Stock movement", FiActivity], ["/reports", "Reports", FiFileText],
];
function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  return <aside className={"sidebar " + (collapsed ? "collapsed" : "")}>
    <div className="sidebar-header"><NavLink to="/" className="brand" aria-label="Inventra home"><span className="brand-mark"><FiBox /></span>{!collapsed && <span>Inventra<small>SUPERMARKET INVENTORY</small></span>}</NavLink><button className="toggle-btn" onClick={() => setCollapsed(!collapsed)} aria-label="Toggle sidebar"><FiMenu /></button></div>
    <div className="nav-caption">{!collapsed && "WORKSPACE"}</div>
    <nav className="sidebar-nav" aria-label="Main navigation">{links.map(([to,label,Icon,end]) => <NavLink key={to} to={to} end={end} title={collapsed ? label : undefined} className={({isActive}) => "nav-link" + (isActive ? " active" : "")}><span className="nav-icon"><Icon /></span>{!collapsed && <span>{label}</span>}</NavLink>)}</nav>
    <div className="sidebar-bottom"><NavLink to="/account" title={collapsed ? "Account" : undefined} className={({isActive}) => "profile profile-link" + (isActive ? " active" : "")}><div className="profile-avatar">J</div>{!collapsed && <div className="profile-copy"><strong>Janhavi</strong><span>Store manager</span></div>}<span className="profile-chevron">›</span></NavLink></div>
  </aside>;
}
export default Sidebar;
