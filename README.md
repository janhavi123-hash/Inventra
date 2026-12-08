# Inventra

Inventra is for a supermarket inventory management system. It provides a single workspace for reviewing stock, sales, suppliers, purchases, customers, staff, warehouses, payments, and stock movements.

## Features

- **Overview dashboard** with product, stock, sales, and pending payment summaries.
- **Sales trend chart** with selectable date ranges and a category distribution chart.
- **Inventory workspaces** for Products, Categories, Suppliers, Purchases, Sales, Customers, Employees, Warehouses, Payments, and Stock Movement.
- **Record management** with search, status filters, sorting, pagination (10 rows per page), record details, add/edit forms, delete confirmation, and CSV export.
- **Form validation** for required values, nonnegative numeric values, phone numbers, email addresses, and duplicate category codes.
- **Notifications** for low/out-of-stock products and pending payments, with unread state controls.
- **Reports** for inventory, categories, sales, and annual sales, including previews and CSV downloads.
- **Account page** for the current demo manager profile.
- Responsive green-and-white interface with lightweight chart animation.

## Technology

- React 19
- Vite 8
- React Router
- React Icons
- Oxlint
- Plain CSS and SVG charts (no charting library required)

## Requirements

- Node.js compatible with the Vite version in `package.json`
- npm

## Run locally

```bash
npm install
npm run dev
```

Vite prints the local development URL in the terminal (usually `http://localhost:5173`).

## Available commands

```bash
npm run dev      # Start the Vite development server
npm run build    # Create a production build in dist/
npm run preview  # Preview the production build locally
npm run lint     # Run Oxlint
```

## Navigation

| Page | Route | Purpose |
| --- | --- | --- |
| Overview | `/` | Current inventory and sales summary |
| Products | `/products` | Product catalog and quantities |
| Categories | `/categories` | Product category organization |
| Suppliers | `/suppliers` | Supplier directory |
| Purchases | `/purchases` | Incoming orders and purchase records |
| Sales | `/sales` | Sales and invoice records |
| Customers | `/customers` | Customer records |
| Employees | `/employees` | Store employee records |
| Warehouses | `/warehouses` | Storage locations and capacity |
| Payments | `/payments` | Payment records and status |
| Stock Movement | `/stock-transactions` | Stock in/out history |
| Reports | `/reports` | Generate previews and download CSV reports |
| Account | `/account` | Demo account information |

## Demo data and persistence

Initial sample records are defined in `src/data/products.js`. The inventory context in `src/context/InventoryContext.jsx` stores frontend changes in browser `localStorage` under `inventra-inventory-data-v1`. This storage is specific to the browser and device; it is not shared between users and is not a substitute for a server database.

The current sample sales history is limited. Charts and reports calculate from the records available in the browser and do not fabricate missing historical sales. The top-selling-products dashboard section is estimated from stock movements marked `Sales order`, because the prototype does not currently contain sale line-item records.

To reset local changes, clear the site's browser storage for this app. The sample data will be loaded again on the next visit.

## Project structure

```text
src/
├── components/   # Shared layout, sidebar, and chart components
├── context/      # Frontend inventory state and localStorage persistence
├── data/         # Seed records for the demo
├── hooks/        # Shared React hooks
├── pages/        # Dashboard, reports, account, and module screens
├── utils/        # Date, currency, and chart calculations
├── App.jsx       # Application routes
├── App.css       # Main application styling
└── improvements.css
```

## Backend integration

Backend integration is intentionally deferred. The current UI uses the frontend context and seed data. When the server/API is added later, the data access layer can be connected while retaining the existing screen and form structure.
