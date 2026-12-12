import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Workspace from "./pages/Workspace";
import Account from "./pages/Account";
import Reports from "./pages/Reports";
import Login from "./pages/Login";
import Landing from "./pages/Landing";
import IntroSplash from "./components/IntroSplash";
import StoreSetup from "./pages/StoreSetup";
import StaffManagement from "./pages/StaffManagement";
import Attendance from "./pages/Attendance";
import ActivityLog from "./pages/ActivityLog";
import { getUserById } from "./services/localStore";
import { getCurrentUser } from "./utils/currentUser";
import { hasPermission, MODULE_PERMISSIONS } from "./utils/permissions";
import "./App.css";
import "./interactive.css";
import "./improvements.css";
import "./landing.css";
import "./premium.css";
import "./final-polish.css";
import "./final-ui.css";
import "./landing-cinematic.css";
import "./application-cinematic.css";
import "./landing-spacing.css";
import "./cohesive-signed-in.css";
import "./interaction-finish.css";
import "./ux-refinement.css";

function LoginRoute({ onLogin }) {
  const navigate = useNavigate();
  return <Login onLogin={(user) => { onLogin(user); navigate("/dashboard", { replace: true }); }} />;
}

function SetupRoute({ onCreated }) {
  const navigate = useNavigate();
  return <StoreSetup onCreated={(user) => { onCreated(user); navigate("/dashboard", { replace:true }); }} />;
}

function SectionRoute() {
  const { section } = useParams();
  const user = getCurrentUser();
  const permission=MODULE_PERMISSIONS[section]?.[0];
  if(user.role==="Staff"&&(!permission||!hasPermission(user,permission)))return <Navigate to="/dashboard/account" replace/>;
  return <Workspace />;
}

function AdminOnly({ children }) {
  return getCurrentUser().role==="Admin" ? children : <Navigate to="/dashboard/account" replace />;
}
function PermissionOnly({permission,children}){return hasPermission(getCurrentUser(),permission)?children:<Navigate to="/dashboard/account" replace/>;}

function App() {
  const [authenticated, setAuthenticated] = useState(() => { const id=sessionStorage.getItem("inventra-session-user-id"); const user=id&&getUserById(id); return Boolean(user?.active&&sessionStorage.getItem("inventra-demo-session")==="active"); });
  const [showIntro, setShowIntro] = useState(() => sessionStorage.getItem("inventra-intro-seen") !== "yes" && sessionStorage.getItem("inventra-demo-session") !== "active");
  const [introLeaving, setIntroLeaving] = useState(false);
  useEffect(() => {
    if (!showIntro) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sessionStorage.setItem("inventra-intro-seen", "yes");
      setShowIntro(false);
      return undefined;
    }
    const leaveTimer = window.setTimeout(() => setIntroLeaving(true), 1550);
    const finishTimer = window.setTimeout(() => {
      sessionStorage.setItem("inventra-intro-seen", "yes");
      setShowIntro(false);
    }, 1950);
    return () => { window.clearTimeout(leaveTimer); window.clearTimeout(finishTimer); };
  }, [showIntro]);
  useEffect(()=>{const syncUser=()=>{const id=sessionStorage.getItem("inventra-session-user-id");if(!id)return;const account=getUserById(id);if(!account?.active){sessionStorage.removeItem("inventra-demo-session");setAuthenticated(false);return;}sessionStorage.setItem("inventra-user-permissions",JSON.stringify(account.permissions||[]));sessionStorage.setItem("inventra-employee-id",account.employeeId||"");};syncUser();window.addEventListener("inventra-users-change",syncUser);return()=>window.removeEventListener("inventra-users-change",syncUser);},[]);
  const signIn = (user) => { sessionStorage.setItem("inventra-demo-session", "active"); sessionStorage.setItem("inventra-session-user-id",user.id);sessionStorage.setItem("inventra-user-email",user.email);sessionStorage.setItem("inventra-display-name",user.name);sessionStorage.setItem("inventra-user-role",user.role);sessionStorage.setItem("inventra-active-store-id",user.storeId);sessionStorage.setItem("inventra-can-update-stock",String(Boolean(user.canUpdateStock)));sessionStorage.setItem("inventra-user-permissions",JSON.stringify(user.permissions||[]));sessionStorage.setItem("inventra-employee-id",user.employeeId||"");window.dispatchEvent(new Event("inventra-active-store-change"));setAuthenticated(true); };
  const signOut = () => { ["inventra-demo-session","inventra-session-user-id","inventra-user-email","inventra-display-name","inventra-user-role","inventra-active-store-id","inventra-can-update-stock","inventra-user-permissions","inventra-employee-id"].forEach((key)=>sessionStorage.removeItem(key)); setAuthenticated(false); };
  if (showIntro) return <IntroSplash leaving={introLeaving} />;
  return <Routes>
    <Route path="/" element={authenticated ? <Navigate to="/dashboard" replace /> : <Landing />} />
    <Route path="/login" element={authenticated ? <Navigate to="/dashboard" replace /> : <LoginRoute onLogin={signIn} />} />
    <Route path="/signup" element={authenticated ? <Navigate to="/dashboard" replace /> : <SetupRoute onCreated={signIn} />} />
    <Route path="/dashboard" element={authenticated ? <Layout onLogout={signOut} /> : <Navigate to="/login" replace />}>
      <Route index element={<PermissionOnly permission="viewDashboard"><Dashboard /></PermissionOnly>} />
      <Route path="reports" element={<PermissionOnly permission="viewReports"><Reports /></PermissionOnly>} />
      <Route path="account" element={<Account />} />
      <Route path="staff" element={<AdminOnly><StaffManagement /></AdminOnly>} />
      <Route path="attendance" element={<PermissionOnly permission="viewAttendance"><Attendance /></PermissionOnly>} />
      <Route path="activity" element={<PermissionOnly permission="viewActivity"><ActivityLog /></PermissionOnly>} />
      <Route path=":section" element={<SectionRoute />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
export default App;
