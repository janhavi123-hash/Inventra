# Inventra

Inventra is a React frontend demonstration for managing supermarket inventory, sales, staff, and attendance. It currently has **no backend**. All demo records and login data live in browser `localStorage`.

## User journey

1. **Landing page (`/`)** explains the Inventra product and links to login and store setup.
2. **Store setup (`/signup`)** creates a store owner, a unique store ID, store settings, and an independent starter dataset.
3. **Login (`/login`)** checks the demo credentials stored in the browser and loads the associated store and role.
4. **Dashboard (`/dashboard`)** summarizes inventory, low stock, sales, payments, categories, and recent activity from that store's records.
5. **Workspace modules** provide searchable, filterable, sortable and paginated tables with forms, actions, and CSV export when the user's permissions allow it.

## Features

- Maintains the Inventra landing page, purple accent details, and dark premium workspace theme.
- Every new store starts with independent copies of the ten sample products and associated demo categories, suppliers, purchases, sales, customers, employees, warehouses, payments, and stock movements.
- Existing saved non-empty data is retained. A one-time seed version prevents dashboard reloads from duplicating starter records.
- Store-specific low-stock threshold controls dashboard and product status calculations; an authorized administrator can change it in **Account → Workspace settings**.
- Employee records are separate from staff login accounts. A staff account may optionally link to an existing employee without creating a duplicate.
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

## Current demo behavior

- The landing page keeps the existing Inventra identity and sends visitors to either the demo login or store setup. Store setup creates the first Admin account for that store; the login form does not let a user choose or promote their role.
- Admins can use the full workspace for their own store. Staff permissions are selected by an Admin and are checked in the sidebar, route guards, and data actions. Giving a staff account `Manage attendance` also allows it to view attendance records and correct them.
- A linked employee can check in and check out for the current day. An Admin or authorized attendance manager can record attendance for employees without logins, mark leave, and correct timestamps. A correction keeps the previous and updated timestamps with the correcting user's name and time.
- Low-stock means a product quantity is at or below the current store's threshold. Stock changes can create persistent stock notifications; creating a sale and attendance or staff changes can also create relevant notifications.
- On the first load after this version is introduced, an older store with empty collections receives its starter data once. Populated collections are retained, and a store seed version prevents sample records from being added again on later page loads.

If an existing workspace was open while the code was updated, refresh the page once to run the one-time seed migration and load the new routes.

## Demo account

The initial sample store uses:

- Email: `admin@inventra.local`
- Password: `admin123`
- Store ID: `STORE001`

Use **Get started** on the landing page to create another demo store. The owner becomes its administrator. An admin can create staff accounts from **Staff management**.

## Run locally

```bash
npm install
npm run dev
```

Vite prints the development URL, usually `http://localhost:5173`.

## Important demo limitations

- Passwords, accounts, permissions, and business records are stored in the browser and can be inspected or changed by the person using that browser. This is not secure authentication.
- Store isolation and authorization are client-side demonstrations. They are not protection against a malicious user editing browser storage or JavaScript.
- Data belongs to the current browser profile. It does not sync between users, devices, or browsers, and clearing site storage removes it.
- Attendance and working hours are local records; they do not connect to payroll, biometric devices, GPS, or a time clock.
- A production version needs server-side authentication, tenant-scoped database records, permission enforcement, audit storage, and validated APIs.

## Local data architecture

- `src/services/localStore.js` owns the versioned LocalStorage keys for stores, users, and store-scoped datasets. It creates a starter dataset once for each store and attaches the store ID to each record.
- `src/context/InventoryContext.jsx` exposes inventory CRUD, activity entries, notification state, attendance check-in/out, and automatic hour calculation to React pages.
- `src/utils/permissions.js` defines the permission catalogue and authorization helper used by navigation, routes, and module actions.
- `src/utils/currentUser.js` reads the logged-in demo account and its store, linked employee, role, and permissions from the current browser session.
- `src/data/products.js` contains the ten-record sample datasets used for store initialization.

The separated store service/context boundaries are intended to make a later API-backed implementation easier, but no API or backend adapter is included today.

The main LocalStorage keys are `inventra-stores-v1`, `inventra-users-v1`, and `inventra-store-data-v1`. Active login/session fields use SessionStorage. In a backend version, these should map to authenticated store and user records, tenant-scoped business tables, permission records, attendance entries, notification records, and an append-only audit/activity table. The server must enforce store ownership and permissions on every read and write; the browser checks are only for this demo.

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

## UI component attribution

The pointer-following SpotlightCard interaction is adapted from [React Bits](https://github.com/DavidHDev/react-bits). See [REACTBITS-NOTICE.md](./REACTBITS-NOTICE.md) for attribution and license terms.
