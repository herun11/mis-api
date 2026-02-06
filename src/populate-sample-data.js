const { db, initializeDatabase } = require('./config/database');

async function populateSampleData() {
  await initializeDatabase();

  // Sample menu items
  const menuItems = [
    { name: 'Ribeye Steak', description: 'Premium 12oz ribeye with seasoning', category: 'Steaks', price: 29.99 },
    { name: 'Filet Mignon', description: 'Tender 8oz filet mignon', category: 'Steaks', price: 34.99 },
    { name: 'T-Bone Steak', description: 'Classic 16oz T-bone', category: 'Steaks', price: 32.99 },
    { name: 'Caesar Salad', description: 'Fresh romaine with caesar dressing', category: 'Salads', price: 8.99 },
    { name: 'French Fries', description: 'Crispy golden fries', category: 'Sides', price: 4.99 },
    { name: 'Grilled Vegetables', description: 'Seasonal vegetables', category: 'Sides', price: 6.99 },
    { name: 'Coca Cola', description: 'Refreshing soft drink', category: 'Beverages', price: 2.99 },
    { name: 'Iced Tea', description: 'Freshly brewed iced tea', category: 'Beverages', price: 2.49 }
  ];

  // Sample inventory items
  const inventoryItems = [
    { item_name: 'Beef - Ribeye', quantity: 50, unit: 'kg', reorder_level: 10 },
    { item_name: 'Beef - Filet', quantity: 30, unit: 'kg', reorder_level: 8 },
    { item_name: 'Potatoes', quantity: 100, unit: 'kg', reorder_level: 20 },
    { item_name: 'Lettuce', quantity: 25, unit: 'heads', reorder_level: 10 },
    { item_name: 'Tomatoes', quantity: 40, unit: 'kg', reorder_level: 15 },
    { item_name: 'Coca Cola', quantity: 200, unit: 'cans', reorder_level: 50 },
    { item_name: 'Salt', quantity: 10, unit: 'kg', reorder_level: 2 },
    { item_name: 'Pepper', quantity: 5, unit: 'kg', reorder_level: 1 }
  ];

  // Sample employees
  const employees = [
    { name: 'Alice Johnson', position: 'Head Chef', email: 'alice@steakzz.com', phone: '555-0101', hire_date: '2020-01-15', salary: 55000 },
    { name: 'Bob Smith', position: 'Sous Chef', email: 'bob@steakzz.com', phone: '555-0102', hire_date: '2021-03-20', salary: 45000 },
    { name: 'Carol Williams', position: 'Server', email: 'carol@steakzz.com', phone: '555-0103', hire_date: '2022-06-10', salary: 30000 },
    { name: 'David Brown', position: 'Server', email: 'david@steakzz.com', phone: '555-0104', hire_date: '2022-08-05', salary: 30000 },
    { name: 'Emma Davis', position: 'Manager', email: 'emma@steakzz.com', phone: '555-0105', hire_date: '2019-11-01', salary: 65000 }
  ];

  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Insert menu items
      const menuStmt = db.prepare('INSERT INTO menu_items (name, description, category, price) VALUES (?, ?, ?, ?)');
      menuItems.forEach(item => {
        menuStmt.run(item.name, item.description, item.category, item.price);
      });
      menuStmt.finalize();
      console.log(`✓ Inserted ${menuItems.length} menu items`);

      // Insert inventory items
      const invStmt = db.prepare('INSERT INTO inventory (item_name, quantity, unit, reorder_level) VALUES (?, ?, ?, ?)');
      inventoryItems.forEach(item => {
        invStmt.run(item.item_name, item.quantity, item.unit, item.reorder_level);
      });
      invStmt.finalize();
      console.log(`✓ Inserted ${inventoryItems.length} inventory items`);

      // Insert employees
      const empStmt = db.prepare('INSERT INTO employees (name, position, email, phone, hire_date, salary) VALUES (?, ?, ?, ?, ?, ?)');
      employees.forEach(emp => {
        empStmt.run(emp.name, emp.position, emp.email, emp.phone, emp.hire_date, emp.salary);
      });
      empStmt.finalize((err) => {
        if (err) {
          reject(err);
        } else {
          console.log(`✓ Inserted ${employees.length} employees`);
          console.log('\n✅ Sample data populated successfully!');
          db.close();
          resolve();
        }
      });
    });
  });
}

populateSampleData().catch(err => {
  console.error('Error populating sample data:', err);
  process.exit(1);
});
