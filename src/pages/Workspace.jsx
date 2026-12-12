import { useEffect, useMemo, useState } from "react";
import { FiArrowUpRight, FiChevronLeft, FiChevronRight, FiDownload, FiEdit2, FiTrash2, FiPlus, FiSearch } from "react-icons/fi";
import { useParams, useSearchParams } from "react-router-dom";
import { useInventory } from "../context/InventoryContext";
import { useReorderLimit } from "../hooks/useReorderLimit";
import { getCurrentUser } from "../utils/currentUser";
import { hasPermission, MODULE_PERMISSIONS } from "../utils/permissions";
import { getUsersForStore } from "../services/localStore";

const pages = {
  products: { title:"Products", description:"Keep track of every item on your shelves.", data:"products", action:"Add product", columns:[["id","SKU"],["name","Product"],["category","Category"],["supplier","Supplier"],["price","Unit price","money"],["quantity","Quantity"],["status","Status","status"]], fields:[["name","Product name","text",true],["category","Category","select",true,"categories"],["supplier","Supplier","select",true,"suppliers"],["price","Selling price (INR)","number",true],["quantity","Quantity","number",true]] },
  categories: { title:"Categories", description:"Organize products and tax details.", data:"categories", action:"Add category", columns:[["id","Category ID"],["name","Category"],["code","Code"],["aisle","Aisle"],["gst","GST rate"],["products","Products"],["status","Status","status"]], fields:[["name","Category name","text",true],["code","Category code","text",true],["aisle","Aisle number","number",false],["gst","GST rate (%)","number",false],["products","Product count","number",false]] },
  suppliers: { title:"Suppliers", description:"Your supplier directory and delivery partners.", data:"suppliers", action:"Add supplier", columns:[["id","Supplier ID"],["name","Supplier"],["contact","Contact person"],["phone","Phone"],["city","City"],["products","Products"],["status","Status","status"]], fields:[["name","Supplier name","text",true],["contact","Contact person","text",false],["phone","Phone","tel",false],["city","City","text",false],["products","Product count","number",false]] },
  purchases: { title:"Purchases", description:"Follow incoming stock and supplier orders.", data:"purchases", action:"New purchase", columns:[["id","Purchase ID"],["supplier","Supplier"],["date","Date"],["items","Items"],["amount","Order total","money"],["status","Status","status"]], fields:[["supplier","Supplier","select",true,"suppliers"],["date","Purchase date","date",true],["items","Number of items","number",true],["amount","Total amount (INR)","number",true],["status","Status","select",true,["Pending","In transit","Received"]]] },
  sales: { title:"Sales", description:"Recent sales and customer invoices.", data:"sales", action:"New sale", columns:[["id","Invoice"],["customer","Customer"],["employee","Employee"],["date","Date"],["amount","Total","money"],["status","Status","status"]], fields:[["customer","Customer","select",true,"customers"],["employee","Employee","select",true,"employees"],["date","Sale date","date",true],["amount","Total amount (INR)","number",true],["status","Status","select",true,["Completed","Pending"]]] },
  customers: { title:"Customers", description:"Customer details and purchasing activity.", data:"customers", action:"Add customer", columns:[["id","Customer ID"],["name","Customer"],["type","Type"],["email","Email"],["city","City"],["orders","Orders"],["status","Status","status"]], fields:[["name","Customer name","text",true],["type","Customer type","select",true,["Regular","Wholesale"]],["email","Email","email",false],["city","City","text",true],["orders","Orders","number",false]] },
  employees: { title:"Employees", description:"Team members who keep your store running.", data:"employees", action:"Add employee", columns:[["id","Employee ID"],["name","Employee"],["role","Designation"],["phone","Phone"],["email","Email"],["joined","Joining date"],["status","Status","status"]], fields:[["name","Full name","text",true],["role","Designation","text",true],["phone","Phone","tel",true],["email","Email","email",true],["joined","Joining date","date",true]] },
  warehouses: { title:"Warehouses", description:"Storage locations and current capacity.", data:"warehouses", action:"Add warehouse", columns:[["id","Warehouse ID"],["name","Warehouse"],["location","Location"],["manager","Manager"],["capacity","Capacity"],["status","Status","status"]], fields:[["name","Warehouse name","text",true],["location","Location","text",true],["manager","Manager","text",true],["capacity","Capacity used (%)","number",true]] },
  payments: { title:"Payments", description:"Payment methods, transactions, and status.", data:"payments", action:"Record payment", columns:[["id","Transaction ID"],["customer","Customer"],["date","Payment date"],["method","Method"],["amount","Amount","money"],["status","Status","status"]], fields:[["customer","Customer","select",true,"customers"],["date","Payment date","date",true],["method","Payment method","select",true,["Cash","UPI","Debit card","Credit card","Bank transfer"]],["amount","Amount (INR)","number",true],["status","Status","select",true,["Paid","Pending","Partial"]]] },
  "stock-transactions": { title:"Stock movement", description:"A history of products moving in and out.", data:"stock-transactions", action:"Record movement", columns:[["id","Transaction ID"],["product","Product"],["warehouse","Warehouse"],["type","Movement"],["quantity","Quantity"],["date","Date"],["note","Remarks"]], fields:[["product","Product","select",true,"products"],["warehouse","Warehouse","select",true,"warehouses"],["type","Movement type","select",true,["Stock in","Stock out"]],["quantity","Quantity","number",true],["date","Transaction date","date",true],["note","Remarks","text",false]] },
};
const currency = (value) => typeof value === "number" ? new Intl.NumberFormat("en-IN", { style:"currency", currency:"INR", maximumFractionDigits:0 }).format(value) : value;
const today = () => new Date().toISOString().slice(0, 10);
const downloadCsv = (rows, filename) => {
  if (!rows.length) return;
  const columns = Object.keys(rows[0]);
  const quote = (value) => '"' + String(value ?? "").replaceAll('"', '""') + '"';
  const csv = "\uFEFF" + [columns.map(quote).join(","), ...rows.map((row) => columns.map((column) => quote(row[column])).join(","))].join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type:"text/csv;charset=utf-8" }));
  const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename + ".csv"; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

function Workspace() {
  const { section } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data, addRecord, updateRecord, deleteRecord } = useInventory();
  const user = getCurrentUser();
  const isAdmin = user.role === "Admin";
  const permissions=MODULE_PERMISSIONS[section]||[];
  const canAddRecords=hasPermission(user,permissions[1]||permissions[0]);
  const canEditRecords=hasPermission(user,permissions[2]||permissions[0]);
  const canDeleteRecords=hasPermission(user,permissions[3]||permissions[0]);
  const [reorderLimit] = useReorderLimit();
  const page = pages[section] || pages.products;
  const sourceRows = data[page.data] || [];
  const rows = page.data === "products" ? sourceRows.map((row) => ({ ...row, status:Number(row.quantity)===0?"Out of stock":Number(row.quantity)<=reorderLimit?"Low stock":"In stock" })) : sourceRows;
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [filter, setFilter] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const [formOpen, setFormOpen] = useState(false);
  const [formClosing, setFormClosing] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [formError, setFormError] = useState("");
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [detailsClosing, setDetailsClosing] = useState(false);
  const [toast, setToast] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const closeForm = () => { setFormClosing(true); window.setTimeout(() => { setFormOpen(false); setEditingRecord(null); setFormClosing(false); }, 170); };
  const closeDetails = () => { setDetailsClosing(true); window.setTimeout(() => { setSelectedRecord(null); setDetailsClosing(false); }, 170); };

  useEffect(() => {
    setQuery(searchParams.get("q") || "");
    if (searchParams.get("create") === "1") {
      setFormOpen(true);
      const next = new URLSearchParams(searchParams); next.delete("create");
      setSearchParams(next, { replace:true });
    }
  }, [searchParams, setSearchParams]);

  const statusField = rows.some((row) => row.status) ? "status" : "type";
  const filterOptions = [...new Set(rows.map((row) => row[statusField]).filter(Boolean))];
  const visibleRows = useMemo(() => {
    const matched = rows.filter((row) => {
    const matchesQuery = !query || Object.values(row).join(" ").toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (filter === "All" || row[statusField] === filter);
    });
    if (sortBy === "default") return matched;
    const [key, direction] = sortBy.split(":");
    return matched.sort((a,b) => String(a[key] ?? "").localeCompare(String(b[key] ?? ""), undefined, { numeric:true, sensitivity:"base" }) * (direction === "desc" ? -1 : 1));
  }, [rows, query, filter, statusField, sortBy]);

  const pageCount = Math.max(1, Math.ceil(visibleRows.length / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const currentRows = visibleRows.slice(startIndex, startIndex + pageSize);
  useEffect(() => setCurrentPage(1), [query, filter, section]);

  const fieldOptions = (field) => {
    if (field[4] === "categories") return data.categories.map((row) => row.name);
    if (field[4] === "suppliers") return data.suppliers.map((row) => row.name);
    if (field[4] === "customers") return data.customers.map((row) => row.name);
    if (field[4] === "employees") return data.employees.map((row) => row.name);
    if (field[4] === "products") return data.products.map((row) => row.name);
    if (field[4] === "warehouses") return data.warehouses.map((row) => row.name);
    return Array.isArray(field[4]) ? field[4] : [];
  };

  const handleCreate = (event) => {
    event.preventDefault();
    if(editingRecord?!canEditRecords:!canAddRecords)return;
    const formData = new FormData(event.currentTarget);
    const values = {};
    page.fields.forEach(([key, label, type]) => {
      const value = formData.get(key);
      values[key] = type === "number" ? Number(value || 0) : value;
    });
    if (page.data === "categories" && values.code) {
      const duplicate = rows.some((row) => row.id !== editingRecord?.id && String(row.code).toLowerCase() === String(values.code).toLowerCase());
      if (duplicate) { setFormError("This category code is already in use."); return; }
    }
    if (["suppliers", "employees"].includes(page.data) && values.phone && !/^\+?[0-9()\s-]{7,20}$/.test(values.phone)) { setFormError("Enter a valid phone number using digits, spaces, +, parentheses or hyphens."); return; }
    if (["customers", "employees"].includes(page.data) && values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) { setFormError("Enter a valid email address."); return; }
    if (page.data === "products") values.status = values.quantity === 0 ? "Out of stock" : values.quantity <= reorderLimit ? "Low stock" : "In stock";
    if (page.data === "categories") values.gst += "%";
    if (["categories", "suppliers", "customers", "employees", "warehouses"].includes(page.data)) values.status = "Active";
    if (page.data === "warehouses") values.capacity += "% used";
    if (page.data === "stock-transactions") {
      const movementDelta = Math.abs(Number(values.quantity)) * (values.type === "Stock out" ? -1 : 1);
      const nextProduct = data.products.find((product) => product.name === values.product);
      const previousProduct = editingRecord ? data.products.find((product) => product.name === editingRecord.product) : null;
      if (!nextProduct) { setFormError("Select a product for this stock movement."); return; }
      const baseQuantity = Number(nextProduct.quantity) - (previousProduct?.id === nextProduct.id ? Number(editingRecord?.quantity||0) : 0);
      const nextQuantity = baseQuantity + movementDelta;
      if (nextQuantity < 0) { setFormError(`Only ${baseQuantity} units are available for ${nextProduct.name}.`); return; }
      if (previousProduct && previousProduct.id !== nextProduct.id) updateRecord("products",previousProduct.id,{quantity:Number(previousProduct.quantity)-Number(editingRecord.quantity||0)});
      updateRecord("products",nextProduct.id,{quantity:nextQuantity,status:nextQuantity===0?"Out of stock":nextQuantity<=reorderLimit?"Low stock":"In stock"});
      values.quantity = `${movementDelta < 0 ? "-" : "+"}${Math.abs(movementDelta)}`;
    }
    if (page.data === "employees") values.joined = new Date(values.joined + "T00:00:00").toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" });
    if (page.data === "sales" || page.data === "purchases" || page.data === "payments" || page.data === "stock-transactions") {
      values.date = new Date(values.date + "T00:00:00").toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" });
    }
    if (editingRecord) updateRecord(page.data, editingRecord.id, values); else addRecord(page.data, values);
    setCurrentPage(1);
    closeForm(); setFormError("");
    setToast(page.title + (editingRecord ? " record updated successfully" : " record saved successfully"));
    window.setTimeout(() => setToast(""), 2800);
  };

  return <div className="page workspace-page">
    <div className="page-heading"><div><p className="eyebrow">STORE MANAGEMENT</p><h1>{page.title}</h1><p className="page-subtitle">{page.description}</p></div>{canAddRecords&&<button className="primary-button" onClick={() => setFormOpen(true)}><FiPlus /> {page.action}</button>}</div>
    {toast && <div className="success-toast" role="status">{toast}</div>}
    <section className="panel data-panel"><div className="data-toolbar"><div className="record-count"><strong>{visibleRows.length}</strong> records </div><div className="toolbar-actions"><label className="table-search"><FiSearch /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={"Search " + page.title.toLowerCase() + "..."} /></label><select className="outline-button filter-select" value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter records"><option value="All">All statuses</option>{filterOptions.map((option) => <option key={option} value={option}>{option}</option>)}</select><select className="outline-button filter-select" value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort records"><option value="default">Default order</option>{page.columns.filter(([key]) => key !== "id").map(([key,label]) => <option key={key} value={`${key}:asc`}>Sort by {label} (A–Z)</option>)}</select>{hasPermission(user,"exportCsv")&&<button className="outline-button export-button" onClick={() => downloadCsv(visibleRows, page.title.toLowerCase().replaceAll(" ", "-"))}><FiDownload /> Export CSV</button>}</div></div>
      <div className="table-wrap"><table><thead><tr>{page.columns.map(([, label]) => <th key={label}>{label.toUpperCase()}</th>)}<th>DETAILS</th></tr></thead><tbody>{currentRows.map((row) => <tr key={row.id}>{page.columns.map(([field, label, type]) => <td key={field}>{type === "status" ? <span className={"status-pill " + (String(row[field]).toLowerCase().includes("low") || String(row[field]).toLowerCase().includes("pending") || String(row[field]).toLowerCase().includes("transit") ? "amber" : String(row[field]).toLowerCase().includes("out") ? "red" : "green")}>{row[field]}</span> : type === "money" ? currency(row[field]) : row[field]}</td>)}<td className="row-actions"><button className="text-action" onClick={() => setSelectedRecord(row)} aria-label={"View " + row.id}><FiArrowUpRight /> View</button>{canEditRecords&&<button className="text-action" onClick={() => {setEditingRecord(row);setFormError("");setFormOpen(true);}} aria-label={"Edit " + row.id}><FiEdit2/> Edit</button>}{canDeleteRecords&&<button className="text-action danger-action" onClick={() => {if(!canDeleteRecords)return;const linked=page.data==="employees"&&getUsersForStore(user.storeId).some(account=>account.employeeId===row.id);if(linked){window.alert("This employee is linked to a staff login. Unlink or remove that login before deleting the employee record.");return;}if(window.confirm(`Delete ${row.name || row.id}? This cannot be undone.`)) deleteRecord(page.data,row.id);}} aria-label={"Delete " + row.id}><FiTrash2/> Delete</button>}</td></tr>)}</tbody></table>{visibleRows.length === 0 && <p className="empty-table">No records match your search.</p>}</div>
      <div className="table-footer"><span>Showing {visibleRows.length === 0 ? 0 : startIndex + 1}-{Math.min(startIndex + pageSize, visibleRows.length)} of {visibleRows.length} records</span>{visibleRows.length > pageSize && <div className="pagination-controls"><button className="pagination-button" disabled={currentPage === 1} onClick={() => setCurrentPage((page) => page - 1)} aria-label="Previous page"><FiChevronLeft /></button><span>Page {currentPage} of {pageCount}</span><button className="pagination-button" disabled={currentPage >= pageCount} onClick={() => setCurrentPage((page) => page + 1)} aria-label="Next page"><FiChevronRight /></button></div>}</div>
    </section>

    {formOpen && (editingRecord?canEditRecords:canAddRecords) && <div className={`modal-backdrop ${formClosing?"is-closing":""}`} onMouseDown={(event) => event.target === event.currentTarget && closeForm()}><section className={`form-modal ${formClosing?"is-closing":""}`} role="dialog" aria-modal="true" aria-labelledby="form-title"><div className="modal-heading"><div><p className="eyebrow">{editingRecord?"EDIT RECORD":"NEW RECORD"}</p><h2 id="form-title">{editingRecord?"Edit "+page.title:page.action}</h2></div><button type="button" className="close-modal" onClick={closeForm} aria-label="Close form">×</button></div>
      <form key={editingRecord?.id||"new"} onSubmit={handleCreate}><div className="form-grid">{page.fields.map(([key, label, type, required, optionSource]) => { const field = [key, label, type, required, optionSource]; let initial=editingRecord?.[key]??(type==="date"?today():""); if(type==="date"&&editingRecord) {const d=new Date(initial); if(!Number.isNaN(d.getTime())) initial=d.toISOString().slice(0,10);} if(type==="number"&&typeof initial==="string") initial=Number(initial.replace(/[^0-9.]/g,"")); return <label className="form-field" key={key}><span>{label}{required && <b> *</b>}</span>{type === "select" ? <select name={key} required={required} defaultValue={initial}> <option value="" disabled>Select {label.toLowerCase()}</option>{fieldOptions(field).map((option) => <option key={option} value={option}>{option}</option>)}</select> : <input name={key} type={type} min={type === "number" ? "0" : undefined} step={type === "number" ? "any" : undefined} required={required} defaultValue={initial} placeholder={type === "number" ? "0" : "Enter " + label.toLowerCase()} />}</label>; })}</div>{formError&&<p className="form-error" role="alert">{formError}</p>}<div className="modal-actions"><button type="button" className="outline-button" onClick={closeForm}>Cancel</button><button type="submit" className="primary-button"><FiPlus /> {editingRecord?"Save changes":"Save record"}</button></div></form>
    </section></div>}
    {selectedRecord && <div className={`modal-backdrop ${detailsClosing?"is-closing":""}`} onMouseDown={(event) => event.target === event.currentTarget && closeDetails()}><section className={`form-modal detail-modal ${detailsClosing?"is-closing":""}`} role="dialog" aria-modal="true" aria-labelledby="details-title"><div className="modal-heading"><div><p className="eyebrow">{page.data==="employees"?"EMPLOYEE PROFILE":"RECORD DETAILS"}</p><h2 id="details-title">{selectedRecord.name || selectedRecord.id}</h2></div><button className="close-modal" onClick={closeDetails} aria-label="Close details">×</button></div>{page.data==="employees"?<><dl className="details-list">{Object.entries(selectedRecord).filter(([key])=>key!=="storeId").map(([key,value])=><div key={key}><dt>{key.replaceAll("_"," ")}</dt><dd>{String(value||"—")}</dd></div>)}</dl><h3>Attendance summary</h3>{(()=>{const rows=(data.attendance||[]).filter(item=>item.employeeId===selectedRecord.id);const hoursTotal=rows.reduce((n,item)=>n+Number(item.hours||0),0);const login=getUsersForStore(user.storeId).find(item=>item.employeeId===selectedRecord.id);return <><p>{rows.length} attendance records · {hoursTotal.toFixed(2)} recorded hours · {login?`Login linked (${login.active?"active":"inactive"})`:"No login account"}</p><div className="table-wrap"><table><thead><tr><th>DATE</th><th>CHECK IN</th><th>CHECK OUT</th><th>HOURS</th><th>STATUS</th></tr></thead><tbody>{rows.map(item=><tr key={item.id}><td>{item.date}</td><td>{item.checkIn?new Date(item.checkIn).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"}):"—"}</td><td>{item.checkOut?new Date(item.checkOut).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"}):"—"}</td><td>{item.hours??"Incomplete"}</td><td>{item.status}</td></tr>)}</tbody></table>{!rows.length&&<p className="empty-table">No previous attendance recorded.</p>}</div></>;})()}</>:<dl className="details-list">{Object.entries(selectedRecord).filter(([key])=>key!=="storeId").map(([key,value])=><div key={key}><dt>{key.replaceAll("_"," ")}</dt><dd>{String(value)}</dd></div>)}</dl>}</section></div>}
  </div>;
}
export default Workspace;




