import { useState } from "react";
import { NavLink } from "react-router-dom";
import { FiActivity, FiArchive, FiBox, FiBriefcase, FiCreditCard, FiFileText, FiGrid, FiLayers, FiMenu, FiShoppingBag, FiTruck, FiUsers, FiUserPlus, FiClock } from "react-icons/fi";
import { getCurrentUser } from "../utils/currentUser";
import { hasPermission, MODULE_PERMISSIONS } from "../utils/permissions";

const links = [
  ["/dashboard", "Overview", FiGrid, true], ["/dashboard/products", "Products", FiBox], ["/dashboard/categories", "Categories", FiLayers],
  ["/dashboard/suppliers", "Suppliers", FiTruck], ["/dashboard/purchases", "Purchases", FiArchive], ["/dashboard/sales", "Sales", FiShoppingBag],
  ["/dashboard/customers", "Customers", FiUsers], ["/dashboard/employees", "Employees", FiBriefcase], ["/dashboard/warehouses", "Warehouses", FiLayers],
  ["/dashboard/payments", "Payments", FiCreditCard], ["/dashboard/stock-transactions", "Stock movement", FiActivity], ["/dashboard/attendance", "Attendance", FiClock], ["/dashboard/reports", "Reports", FiFileText], ["/dashboard/activity", "Activity log", FiActivity], ["/dashboard/staff", "Staff management", FiUserPlus],
];
function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const user = getCurrentUser();
  const initial = user.name.trim().charAt(0).toUpperCase() || "U";
  return <aside className={"sidebar " + (collapsed ? "collapsed" : "")}>
    <div className="sidebar-header"><NavLink to="/dashboard" className="brand" aria-label="Inventra dashboard"><span className="brand-mark"><FiBox /></span>{!collapsed && <span>Inventra<small>SUPERMARKET INVENTORY</small></span>}</NavLink><button className="toggle-btn" onClick={() => setCollapsed(!collapsed)} aria-label="Toggle sidebar"><FiMenu /></button></div>
    <div className="nav-caption">{!collapsed && "WORKSPACE"}</div>
    <nav className="sidebar-nav" aria-label="Main navigation">{links.filter(([to])=>{if(user.role==="Admin")return true;if(to==="/dashboard")return hasPermission(user,"viewDashboard");if(to==="/dashboard/account")return true;if(to==="/dashboard/staff")return false;if(to==="/dashboard/attendance")return hasPermission(user,"viewAttendance");if(to==="/dashboard/reports")return hasPermission(user,"viewReports");if(to==="/dashboard/activity")return hasPermission(user,"viewActivity");const section=to.split("/").pop();const permission=MODULE_PERMISSIONS[section]?.[0];return permission?hasPermission(user,permission):false;}).map(([to,label,Icon,end]) => <NavLink key={to} to={to} end={end} title={collapsed ? label : undefined} className={({isActive}) => "nav-link" + (isActive ? " active" : "")}><span className="nav-icon"><Icon /></span>{!collapsed && <span>{label}</span>}</NavLink>)}</nav>
    <div className="sidebar-bottom"><NavLink to="/dashboard/account" title={collapsed ? "Account" : undefined} className={({isActive}) => "profile profile-link" + (isActive ? " active" : "")}><div className="profile-avatar">{initial}</div>{!collapsed && <div className="profile-copy"><strong>{user.name}</strong><span>{user.role}</span></div>}<span className="profile-chevron">›</span></NavLink></div>
  </aside>;
}
export default Sidebar;
