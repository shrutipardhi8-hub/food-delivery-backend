const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = 'mySuperSecretKey12345!';
const DB_FILE = path.join(__dirname, 'db.json');

function getDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = { users: [], restaurants: [], menuItems: [], orders: [] };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
    return initialData;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
}

function saveDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// Auth Middleware
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

// ==========================================
// १. AUTHENTICATION APIS
// ==========================================
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, password are required' });
    }

    const db = getDB();
    const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      id: 'usr_' + Date.now(),
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role || 'CUSTOMER',
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    saveDB(db);

    res.status(201).json({
      success: true,
      message: 'User registered successfully!',
      data: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const db = getDB();
    const user = db.users.find(u => u.email.toLowerCase() === (email || '').toLowerCase());

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user.id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// २. RESTAURANT APIS
// ==========================================
app.get('/api/restaurants', (req, res) => {
  const db = getDB();
  res.json({ success: true, count: db.restaurants.length, data: db.restaurants });
});

app.post('/api/restaurants', protect, (req, res) => {
  const { name, description, address, phone, cuisine } = req.body;
  const db = getDB();
  const newRestaurant = {
    id: 'rest_' + Date.now(),
    ownerId: req.user.id,
    name,
    description: description || '',
    address: address || '',
    phone: phone || '',
    cuisine: cuisine || 'Multi-Cuisine',
    createdAt: new Date().toISOString()
  };

  db.restaurants.push(newRestaurant);
  saveDB(db);

  res.status(201).json({ success: true, message: 'Restaurant created successfully!', data: newRestaurant });
});

// ==========================================
// ३. MENU APIS
// ==========================================
app.get('/api/menu/restaurant/:restaurantId', (req, res) => {
  const db = getDB();
  const items = db.menuItems.filter(m => m.restaurantId === req.params.restaurantId);
  res.json({ success: true, count: items.length, data: items });
});

app.post('/api/menu', protect, (req, res) => {
  const { restaurantId, name, category, price, description } = req.body;
  const db = getDB();
  const newItem = {
    id: 'item_' + Date.now(),
    restaurantId,
    name,
    description: description || '',
    category: category || 'General',
    price: Number(price),
    isAvailable: true
  };

  db.menuItems.push(newItem);
  saveDB(db);

  res.status(201).json({ success: true, message: 'Menu item added!', data: newItem });
});

// ==========================================
// ४. ORDER APIS
// ==========================================
app.post('/api/orders', protect, (req, res) => {
  const { restaurantId, items, deliveryAddress } = req.body;
  const totalAmount = items.reduce((sum, i) => sum + (Number(i.price) * Number(i.quantity)), 0);
  const db = getDB();

  const newOrder = {
    id: 'ord_' + Date.now(),
    customerId: req.user.id,
    restaurantId,
    items,
    totalAmount,
    deliveryAddress: deliveryAddress || 'Home Address',
    status: 'PENDING',
    createdAt: new Date().toISOString()
  };

  db.orders.push(newOrder);
  saveDB(db);

  res.status(201).json({ success: true, message: 'Order placed successfully!', data: newOrder });
});

app.get('/api/orders/my-orders', protect, (req, res) => {
  const db = getDB();
  const myOrders = db.orders.filter(o => o.customerId === req.user.id);
  res.json({ success: true, count: myOrders.length, data: myOrders });
});

// ५. नवीन: ORDER STATUS UPDATE API 🚀
app.patch('/api/orders/:orderId/status', protect, (req, res) => {
  const { status } = req.body;
  const validStatuses = ['PENDING', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];

  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ 
      success: false, 
      message: `Invalid status. Valid values: ${validStatuses.join(', ')}` 
    });
  }

  const db = getDB();
  const order = db.orders.find(o => o.id === req.params.orderId);

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  order.status = status;
  order.updatedAt = new Date().toISOString();
  saveDB(db);

  res.json({
    success: true,
    message: `Order status successfully updated to ${status}!`,
    data: order
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`✅ All APIs including Order Status Update are ready!`);
});