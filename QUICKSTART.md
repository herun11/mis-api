# Quick Start Guide - Steakzz MIS API

## Prerequisites
- Node.js (v14 or higher)
- npm (v6 or higher)

## Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Server
```bash
npm start
```

The server will start on `http://localhost:3000`

### 3. (Optional) Populate Sample Data
```bash
npm run populate
```

This will create sample data including:
- 8 menu items (steaks, salads, sides, beverages)
- 8 inventory items
- 5 employees

## Testing the API

### Health Check
```bash
curl http://localhost:3000/api/health
```

### Get All Menu Items
```bash
curl http://localhost:3000/api/menu
```

### Create a New Menu Item
```bash
curl -X POST http://localhost:3000/api/menu \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New York Strip",
    "description": "Premium strip steak",
    "category": "Steaks",
    "price": 27.99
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
      {"menu_item_id": 1, "quantity": 2, "price": 29.99}
    ]
  }'
```

### Update Order Status
```bash
curl -X PUT http://localhost:3000/api/orders/1/status \
  -H "Content-Type: application/json" \
  -d '{"status": "preparing"}'
```

### Get Low Stock Items
```bash
curl http://localhost:3000/api/inventory/low-stock
```

### Get Sales Summary
```bash
curl http://localhost:3000/api/sales/summary
```

## Development Mode

Run with auto-reload on file changes:
```bash
npm run dev
```

## Running Tests

```bash
npm test
```

## Available Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Check API status |
| GET | `/api/menu` | Get all menu items |
| POST | `/api/menu` | Create menu item |
| GET | `/api/menu/:id` | Get specific menu item |
| PUT | `/api/menu/:id` | Update menu item |
| DELETE | `/api/menu/:id` | Delete menu item |
| GET | `/api/orders` | Get all orders |
| POST | `/api/orders` | Create order |
| GET | `/api/orders/:id` | Get order details |
| PUT | `/api/orders/:id/status` | Update order status |
| DELETE | `/api/orders/:id` | Delete order |
| GET | `/api/inventory` | Get all inventory |
| GET | `/api/inventory/low-stock` | Get low stock items |
| POST | `/api/inventory` | Add inventory item |
| PUT | `/api/inventory/:id` | Update inventory |
| DELETE | `/api/inventory/:id` | Delete inventory item |
| GET | `/api/employees` | Get all employees |
| POST | `/api/employees` | Create employee |
| GET | `/api/employees/:id` | Get employee details |
| PUT | `/api/employees/:id` | Update employee |
| DELETE | `/api/employees/:id` | Delete employee |
| GET | `/api/sales` | Get all sales |
| GET | `/api/sales/summary` | Get sales summary |
| POST | `/api/sales` | Record sale |

## Configuration

Create a `.env` file (copy from `.env.example`):
```
PORT=3000
DB_PATH=./data/steakzz.db
NODE_ENV=development
```

## Troubleshooting

**Port already in use?**
- Change the PORT in `.env` file
- Or stop the process using port 3000

**Database errors?**
- Delete `data/steakzz.db` and restart the server
- The database will be recreated automatically

**Module not found?**
- Run `npm install` to ensure all dependencies are installed

## Next Steps

1. Review the full API documentation in README.md
2. Check SECURITY.md for security considerations
3. Customize the endpoints for your specific needs
4. Add authentication before production deployment
