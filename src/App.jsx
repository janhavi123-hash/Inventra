import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Workspace from "./pages/Workspace";
import Account from "./pages/Account";
import Reports from "./pages/Reports";
import "./App.css";
import "./interactive.css";
import "./improvements.css";

function App() {
  return <Routes><Route path="/" element={<Layout/>}><Route index element={<Dashboard/>}/><Route path="reports" element={<Reports/>}/><Route path="account" element={<Account/>}/><Route path=":section" element={<Workspace/>}/></Route><Route path="*" element={<Navigate to="/" replace/>}/></Routes>;
}
export default App;
