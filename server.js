const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_demo');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static('public'));

// Database setup
const db = new sqlite3.Database('./herbal.db', (err) => {
  if (err) console.error('Database error:', err);
  else console.log('Database connected');
});

// Initialize tables
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      image TEXT,
      category TEXT,
      stock INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_address TEXT NOT NULL,
      items JSON,
      total REAL,
      payment_method TEXT,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

// Seed products
const seedProducts = () => {
  const products = [
    { name: 'Chamomile Tea', description: 'Calming organic chamomile flowers', price: 12.99, category: 'Tea', stock: 50, image: '/images/chamomile.jpg' },
    { name: 'Peppermint Blend', description: 'Refreshing peppermint tea blend', price: 14.99, category: 'Tea', stock: 45, image: '/images/peppermint.jpg' },
    { name: 'Lavender Essentials', description: 'Premium dried lavender buds', price: 16.99, category: 'Dried Herbs', stock: 30, image: '/images/lavender.jpg' },
    { name: 'Ginger Root', description: 'Fresh dried organic ginger root', price: 10.99, category: 'Supplements', stock: 60, image: '/images/ginger.jpg' },
    { name: 'Turmeric Powder', description: 'Golden turmeric root powder', price: 15.99, category: 'Supplements', stock: 55, image: '/images/turmeric.jpg' },
    { name: 'Echinacea Tincture', description: 'Immune-boosting echinacea extract', price: 24.99, category: 'Extracts', stock: 25, image: '/images/echinacea.jpg' },
    { name: 'St Johns Wort', description: 'Mood-supporting herbal blend', price: 18.99, category: 'Supplements', stock: 35, image: '/images/stjohnswort.jpg' },
    { name: 'Ashwagandha Root', description: 'Stress relief adaptogenic herb', price: 19.99, category: 'Supplements', stock: 40, image: '/images/ashwagandha.jpg' },
    { name: 'Moringa Leaves', description: 'Nutrient-rich moringa powder', price: 22.99, category: 'Superfoods', stock: 20, image: '/images/moringa.jpg' },
    { name: 'Hibiscus Flowers', description: 'Bright pink dried hibiscus petals', price: 11.99, category: 'Tea', stock: 50, image: '/images/hibiscus.jpg' },
    { name: 'Mint Leaves', description: 'Fresh dried spearmint leaves', price: 9.99, category: 'Dried Herbs', stock: 70, image: '/images/mint.jpg' },
    { name: 'Basil Extract', description: 'Holy basil concentrated extract', price: 25.99, category: 'Extracts', stock: 15, image: '/images/basil.jpg' },
    { name: 'Lemon Balm', description: 'Uplifting lemon-scented herb', price: 13.99, category: 'Tea', stock: 40, image: '/images/lemonbalm.jpg' },
    { name: 'Rose Petals', description: 'Organic dried rose petals', price: 17.99, category: 'Dried Herbs', stock: 25, image: '/images/rose.jpg' },
    { name: 'Thyme Bundle', description: 'Culinary & medicinal thyme', price: 8.99, category: 'Dried Herbs', stock: 80, image: '/images/thyme.jpg' },
    { name: 'Garlic Supplement', description: 'Aged black garlic extract', price: 21.99, category: 'Supplements', stock: 30, image: '/images/garlic.jpg' },
    { name: 'Ginseng Root', description: 'Premium red ginseng root', price: 29.99, category: 'Superfoods', stock: 10, image: '/images/ginseng.jpg' },
    { name: 'Passion Flower', description: 'Calming passion flower blend', price: 14.99, category: 'Tea', stock: 35, image: '/images/passionflower.jpg' },
    { name: 'Calendula Oil', description: 'Healing calendula-infused oil', price: 23.99, category: 'Oils', stock: 18, image: '/images/calendula.jpg' },
    { name: 'Valerian Root', description: 'Sleep-supporting valerian extract', price: 19.99, category: 'Supplements', stock: 28, image: '/images/valerian.jpg' }
  ];

  db.all('SELECT COUNT(*) as count FROM products', (err, rows) => {
    if (rows[0].count === 0) {
      products.forEach(p => {
        db.run('INSERT INTO products (name, description, price, category, stock, image) VALUES (?, ?, ?, ?, ?, ?)',
          [p.name, p.description, p.price, p.category, p.stock, p.image]);
      });
      console.log('Products seeded');
    }
  });
};

seedProducts();

// API Routes
app.get('/api/products', (req, res) => {
  db.all('SELECT * FROM products ORDER BY name', (err, rows) => {
    if (err) res.status(500).json({ error: err.message });
    else res.json(rows);
  });
});

app.get('/api/products/:id', (req, res) => {
  db.get('SELECT * FROM products WHERE id = ?', [req.params.id], (err, row) => {
    if (err) res.status(500).json({ error: err.message });
    else res.json(row);
  });
});

// Admin: Get all products
app.get('/admin/products', (req, res) => {
  db.all('SELECT * FROM products ORDER BY created_at DESC', (err, rows) => {
    if (err) res.status(500).json({ error: err.message });
    else res.json(rows);
  });
});

// Admin: Add product
app.post('/admin/products', (req, res) => {
  const { name, description, price, category, stock, image } = req.body;
  db.run('INSERT INTO products (name, description, price, category, stock, image) VALUES (?, ?, ?, ?, ?, ?)',
    [name, description, price, category, stock, image],
    function(err) {
      if (err) res.status(500).json({ error: err.message });
      else res.json({ id: this.lastID, name, description, price, category, stock, image });
    });
});

// Admin: Update product
app.put('/admin/products/:id', (req, res) => {
  const { name, description, price, category, stock, image } = req.body;
  db.run('UPDATE products SET name = ?, description = ?, price = ?, category = ?, stock = ?, image = ? WHERE id = ?',
    [name, description, price, category, stock, image, req.params.id],
    function(err) {
      if (err) res.status(500).json({ error: err.message });
      else res.json({ success: true });
    });
});

// Admin: Delete product
app.delete('/admin/products/:id', (req, res) => {
  db.run('DELETE FROM products WHERE id = ?', [req.params.id], function(err) {
    if (err) res.status(500).json({ error: err.message });
    else res.json({ success: true });
  });
});

// Create payment intent (Stripe)
app.post('/api/create-payment-intent', (req, res) => {
  const { amount, paymentMethod } = req.body;

  if (paymentMethod === 'zelle') {
    res.json({
      clientSecret: 'zelle_demo',
      type: 'zelle',
      message: 'Please send payment via Zelle to: dad@herbalgrowers.com'
    });
  } else {
    // For card payments via Stripe
    stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: 'usd',
      payment_method_types: ['card']
    }).then(intent => {
      res.json({ clientSecret: intent.client_secret });
    }).catch(err => {
      res.status(500).json({ error: err.message });
    });
  }
});

// Create order
app.post('/api/orders', (req, res) => {
  const { customerName, customerEmail, customerAddress, items, total, paymentMethod } = req.body;
  const orderNumber = 'ORD-' + Date.now();

  db.run('INSERT INTO orders (order_number, customer_name, customer_email, customer_address, items, total, payment_method, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [orderNumber, customerName, customerEmail, customerAddress, JSON.stringify(items), total, paymentMethod, 'confirmed'],
    function(err) {
      if (err) res.status(500).json({ error: err.message });
      else res.json({ orderId: this.lastID, orderNumber });
    });
});

// Get orders (admin)
app.get('/admin/orders', (req, res) => {
  db.all('SELECT * FROM orders ORDER BY created_at DESC', (err, rows) => {
    if (err) res.status(500).json({ error: err.message });
    else {
      rows.forEach(r => r.items = JSON.parse(r.items));
      res.json(rows);
    }
  });
});

// Update order status
app.put('/admin/orders/:id', (req, res) => {
  const { status } = req.body;
  db.run('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id], (err) => {
    if (err) res.status(500).json({ error: err.message });
    else res.json({ success: true });
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Admin panel: http://localhost:${PORT}/admin`);
});
