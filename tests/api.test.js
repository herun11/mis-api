const request = require('supertest');
const app = require('../src/server');
const { db } = require('../src/config/database');

// Clean up database after tests
afterAll((done) => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err);
    }
    done();
  });
});

describe('API Health Check', () => {
  test('GET /api/health should return ok status', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  test('GET / should return API information', async () => {
    const response = await request(app).get('/');
    expect(response.status).toBe(200);
    expect(response.body.message).toContain('Steakzz');
    expect(response.body.endpoints).toBeDefined();
  });
});

describe('Menu API', () => {
  let menuItemId;

  test('POST /api/menu should create a menu item', async () => {
    const newItem = {
      name: 'Test Steak',
      description: 'A test steak item',
      category: 'Steaks',
      price: 25.99
    };

    const response = await request(app)
      .post('/api/menu')
      .send(newItem);

    expect(response.status).toBe(201);
    expect(response.body.id).toBeDefined();
    menuItemId = response.body.id;
  });

  test('GET /api/menu should return all menu items', async () => {
    const response = await request(app).get('/api/menu');
    expect(response.status).toBe(200);
    expect(response.body.items).toBeDefined();
    expect(Array.isArray(response.body.items)).toBe(true);
  });

  test('GET /api/menu/:id should return specific menu item', async () => {
    const response = await request(app).get(`/api/menu/${menuItemId}`);
    expect(response.status).toBe(200);
    expect(response.body.name).toBe('Test Steak');
  });

  test('PUT /api/menu/:id should update menu item', async () => {
    const update = { price: 30.99 };
    const response = await request(app)
      .put(`/api/menu/${menuItemId}`)
      .send(update);

    expect(response.status).toBe(200);
    expect(response.body.message).toContain('updated');
  });

  test('DELETE /api/menu/:id should delete menu item', async () => {
    const response = await request(app).delete(`/api/menu/${menuItemId}`);
    expect(response.status).toBe(200);
    expect(response.body.message).toContain('deleted');
  });
});

describe('Inventory API', () => {
  let inventoryItemId;

  test('POST /api/inventory should create an inventory item', async () => {
    const newItem = {
      item_name: 'Beef',
      quantity: 50,
      unit: 'kg',
      reorder_level: 10
    };

    const response = await request(app)
      .post('/api/inventory')
      .send(newItem);

    expect(response.status).toBe(201);
    expect(response.body.id).toBeDefined();
    inventoryItemId = response.body.id;
  });

  test('GET /api/inventory should return all inventory items', async () => {
    const response = await request(app).get('/api/inventory');
    expect(response.status).toBe(200);
    expect(response.body.items).toBeDefined();
  });

  test('GET /api/inventory/low-stock should return low stock items', async () => {
    const response = await request(app).get('/api/inventory/low-stock');
    expect(response.status).toBe(200);
    expect(response.body.items).toBeDefined();
  });

  test('DELETE /api/inventory/:id should delete inventory item', async () => {
    const response = await request(app).delete(`/api/inventory/${inventoryItemId}`);
    expect(response.status).toBe(200);
  });
});

describe('Employee API', () => {
  let employeeId;

  test('POST /api/employees should create an employee', async () => {
    const newEmployee = {
      name: 'John Doe',
      position: 'Chef',
      email: 'john@steakzz.com',
      phone: '1234567890'
    };

    const response = await request(app)
      .post('/api/employees')
      .send(newEmployee);

    expect(response.status).toBe(201);
    expect(response.body.id).toBeDefined();
    employeeId = response.body.id;
  });

  test('GET /api/employees should return all employees', async () => {
    const response = await request(app).get('/api/employees');
    expect(response.status).toBe(200);
    expect(response.body.employees).toBeDefined();
  });

  test('GET /api/employees/:id should return specific employee', async () => {
    const response = await request(app).get(`/api/employees/${employeeId}`);
    expect(response.status).toBe(200);
    expect(response.body.name).toBe('John Doe');
  });

  test('DELETE /api/employees/:id should delete employee', async () => {
    const response = await request(app).delete(`/api/employees/${employeeId}`);
    expect(response.status).toBe(200);
  });
});
