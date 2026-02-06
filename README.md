# Steakzz Restaurant - Management Information System API

A comprehensive REST API for managing restaurant operations including menu items, orders, inventory, employees, and sales tracking.

## Features

- **Menu Management**: Create, read, update, and delete menu items with categories and pricing
- **Order Management**: Process orders with multiple items, track order status
- **Inventory Management**: Track stock levels with reorder alerts
- **Employee Management**: Maintain employee records and positions
- **Sales Tracking**: Record and analyze sales data with reporting capabilities

## Technology Stack

- **Backend**: Node.js with Express.js
- **Database**: SQLite3
- **Testing**: Jest & Supertest

## Installation

1. Clone the repository:
```bash
git clone https://github.com/herun11/mis-api.git
cd mis-api
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## API Endpoints

### Health Check
- `GET /api/health` - Check API status

### Menu Management
- `GET /api/menu` - Get all menu items (query: category, available)
- `GET /api/menu/:id` - Get specific menu item
- `POST /api/menu` - Create new menu item
- `PUT /api/menu/:id` - Update menu item
- `DELETE /api/menu/:id` - Delete menu item

### Order Management
- `GET /api/orders` - Get all orders (query: status)
- `GET /api/orders/:id` - Get specific order with items
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id/status` - Update order status
- `DELETE /api/orders/:id` - Delete order

### Inventory Management
- `GET /api/inventory` - Get all inventory items
- `GET /api/inventory/low-stock` - Get items below reorder level
- `GET /api/inventory/:id` - Get specific inventory item
- `POST /api/inventory` - Create new inventory item
- `PUT /api/inventory/:id` - Update inventory item
- `DELETE /api/inventory/:id` - Delete inventory item

### Employee Management
- `GET /api/employees` - Get all employees (query: active, position)
- `GET /api/employees/:id` - Get specific employee
- `POST /api/employees` - Create new employee
- `PUT /api/employees/:id` - Update employee
- `DELETE /api/employees/:id` - Delete employee

### Sales Management
- `GET /api/sales` - Get all sales records (query: start_date, end_date, payment_method)
- `GET /api/sales/summary` - Get sales summary statistics
- `GET /api/sales/by-payment-method` - Get sales breakdown by payment method
- `GET /api/sales/:id` - Get specific sale record
- `POST /api/sales` - Create new sale record
- `DELETE /api/sales/:id` - Delete sale record

## Request Examples

### Create a Menu Item
```bash
curl -X POST http://localhost:3000/api/menu \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Ribeye Steak",
    "description": "Premium 12oz ribeye steak",
    "category": "Steaks",
    "price": 29.99,
    "available": true
  }'
```

### Create an Order
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "table_number": 5,
    "customer_name": "John Doe",
    "items": [
      {
        "menu_item_id": 1,
        "quantity": 2,
        "price": 29.99
      }
    ]
  }'
```

### Get Sales Summary
```bash
curl "http://localhost:3000/api/sales/summary?start_date=2024-01-01&end_date=2024-12-31"
```

## Testing

Run tests:
```bash
npm test
```

Run tests with coverage:
```bash
npm run test
```

Run tests in watch mode:
```bash
npm run test:watch
```

## Project Structure

```
mis-api/
├── src/
│   ├── config/
│   │   └── database.js      # Database configuration and initialization
│   ├── routes/
│   │   ├── menu.js          # Menu endpoints
│   │   ├── orders.js        # Order endpoints
│   │   ├── inventory.js     # Inventory endpoints
│   │   ├── employees.js     # Employee endpoints
│   │   └── sales.js         # Sales endpoints
│   └── server.js            # Main application entry point
├── tests/                   # Test files
├── data/                    # SQLite database files (created automatically)
├── .env.example             # Environment variables template
├── .gitignore              # Git ignore rules
├── package.json            # Project dependencies and scripts
└── README.md               # This file
```

## Database Schema

### menu_items
- id (INTEGER PRIMARY KEY)
- name (TEXT)
- description (TEXT)
- category (TEXT)
- price (REAL)
- available (BOOLEAN)
- created_at (DATETIME)

### orders
- id (INTEGER PRIMARY KEY)
- table_number (INTEGER)
- customer_name (TEXT)
- status (TEXT)
- total_amount (REAL)
- created_at (DATETIME)
- completed_at (DATETIME)

### order_items
- id (INTEGER PRIMARY KEY)
- order_id (INTEGER FK)
- menu_item_id (INTEGER FK)
- quantity (INTEGER)
- price (REAL)

### inventory
- id (INTEGER PRIMARY KEY)
- item_name (TEXT)
- quantity (REAL)
- unit (TEXT)
- reorder_level (REAL)
- last_updated (DATETIME)

### employees
- id (INTEGER PRIMARY KEY)
- name (TEXT)
- position (TEXT)
- email (TEXT UNIQUE)
- phone (TEXT)
- hire_date (DATE)
- salary (REAL)
- active (BOOLEAN)

### sales
- id (INTEGER PRIMARY KEY)
- order_id (INTEGER FK)
- amount (REAL)
- payment_method (TEXT)
- sale_date (DATETIME)

## License

ISC