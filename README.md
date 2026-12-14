# Inventra

Inventra is a React frontend demonstration for managing supermarket inventory, sales, staff, and attendance.All demo records and login data live in browser `localStorage`.

## User journey

1. **Landing page (`/`)** explains the Inventra product and links to login and store setup.
2. **Store setup (`/signup`)** creates a store owner, a unique store ID, store settings, and an independent starter dataset.
3. **Login (`/login`)** checks the demo credentials stored in the browser and loads the associated store and role.
4. **Dashboard (`/dashboard`)** summarizes inventory, low stock, sales, payments, categories, and recent activity from that store's records.
5. **Workspace modules** provide searchable, filterable, sortable and paginated tables with forms, actions, and CSV export when the user's permissions allow it.

## Features

- Every new store starts with independent copies of the ten sample products and associated demo categories, suppliers, purchases, sales, customers, employees, warehouses, payments, and stock movements.
- Existing saved non-empty data is retained. A one-time seed version prevents dashboard reloads from duplicating starter records.
- Store-specific low-stock threshold controls dashboard and product status calculations; an authorized administrator can change it in **Account → Workspace settings**.
- Admins create and manage staff accounts, link employees, set temporary demo passwords, activate/deactivate accounts, reset passwords, and choose individual permissions.
- Staff navigation, routes, exports, and create/edit/delete actions are checked against their saved permissions. Admins have full access to their own store.
- Attendance supports employee self-service check-in/check-out for linked logins and admin/attendance-manager tracking for any employee, including employees without logins.
- Check-in and check-out timestamps are recorded automatically. Duration is calculated from timestamps; incomplete shifts do not have working-hour totals. Authorized corrections keep before/after values, editor, and timestamp.
- Attendance overview includes present/absent/on-leave/incomplete/late counts, daily and monthly hours, and date, employee, and status filters.
- Employee profile details include employment information, attendance history, hours, and linked-account status.
- Notifications persist per store, have read/unread state, support mark-all-read and clear-all, and are filtered by relevant permissions.
- Activity log records important inventory, sales, employee, attendance, staff, and settings changes with the acting user, timestamp, module, and affected record.
- Store IDs isolate local records and staff accounts. Logging in with an account selects its assigned store.
- CSV export, pagination (10 rows per page), responsive layouts, readable status indicators, and subtle motion remain available.
 from **Staff management**.

## Run locally

```bash
npm install
npm run dev
```

Vite prints the development URL, usually `http://localhost:5173`.

## Main routes

| Screen | Route |
|---|---|
| Landing | `/` |
| Login | `/login` |
| Store setup | `/signup` |
| Dashboard | `/dashboard` |
| Account and store settings | `/dashboard/account` |
| Staff management | `/dashboard/staff` |
| Attendance | `/dashboard/attendance` |
| Activity log | `/dashboard/activity` |
| Reports | `/dashboard/reports` |
| Products | `/dashboard/products` |
| Categories | `/dashboard/categories` |
| Suppliers | `/dashboard/suppliers` |
| Purchases | `/dashboard/purchases` |
| Sales | `/dashboard/sales` |
| Customers | `/dashboard/customers` |
| Employees | `/dashboard/employees` |
| Warehouses | `/dashboard/warehouses` |
| Payments | `/dashboard/payments` |
| Stock movement | `/dashboard/stock-transactions` |

## Technology

- React 19 and Vite 8
- React Router
- React Icons
- CSS and SVG charts
- Browser `localStorage` and `sessionStorage` for demo persistence and login session