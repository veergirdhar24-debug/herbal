require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static('public'));

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

// Initialize tables
async function initDB() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        price DECIMAL(10,2) NOT NULL,
        image TEXT,
        category TEXT,
        stock INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        order_number TEXT UNIQUE,
        customer_name TEXT NOT NULL,
        customer_email TEXT NOT NULL,
        customer_address TEXT NOT NULL,
        items JSONB,
        total DECIMAL(10,2),
        payment_method TEXT,
        status TEXT DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('Database initialized');
    seedProducts();
  } catch (err) {
    console.error('Database error:', err);
  }
}

// Seed products
async function seedProducts() {
  try {
    const result = await pool.query('SELECT COUNT(*) FROM products');
    if (result.rows[0].count > 0) return;

    const products = [
      { name: 'Chamomile Tea', description: 'Calming organic chamomile flowers', price: 12.99, category: 'Tea', stock: 50 },
      { name: 'Peppermint Blend', description: 'Refreshing peppermint tea blend', price: 14.99, category: 'Tea', stock: 45 },
      { name: 'Lavender Essentials', description: 'Premium dried lavender buds', price: 16.99, category: 'Dried Herbs', stock: 30 },
      { name: 'Ginger Root', description: 'Fresh dried organic ginger root', price: 10.99, category: 'Supplements', stock: 60 },
      { name: 'Turmeric Powder', description: 'Golden turmeric root powder', price: 15.99, category: 'Supplements', stock: 55 },
      { name: 'Echinacea Tincture', description: 'Immune-boosting echinacea extract', price: 24.99, category: 'Extracts', stock: 25 },
      { name: 'St Johns Wort', description: 'Mood-supporting herbal blend', price: 18.99, category: 'Supplements', stock: 35 },
      { name: 'Ashwagandha Root', description: 'Stress relief adaptogenic herb', price: 19.99, category: 'Supplements', stock: 40 },
      { name: 'Moringa Leaves', description: 'Nutrient-rich moringa powder', price: 22.99, category: 'Superfoods', stock: 20 },
      { name: 'Hibiscus Flowers', description: 'Bright pink dried hibiscus petals', price: 11.99, category: 'Tea', stock: 50 },
      { name: 'Mint Leaves', description: 'Fresh dried spearmint leaves', price: 9.99, category: 'Dried Herbs', stock: 70 },
      { name: 'Basil Extract', description: 'Holy basil concentrated extract', price: 25.99, category: 'Extracts', stock: 15 },
      { name: 'Lemon Balm', description: 'Uplifting lemon-scented herb', price: 13.99, category: 'Tea', stock: 40 },
      { name: 'Rose Petals', description: 'Organic dried rose petals', price: 17.99, category: 'Dried Herbs', stock: 25 },
      { name: 'Thyme Bundle', description: 'Culinary & medicinal thyme', price: 8.99, category: 'Dried Herbs', stock: 80 },
      { name: 'Garlic Supplement', description: 'Aged black garlic extract', price: 21.99, category: 'Supplements', stock: 30 },
      { name: 'Ginseng Root', description: 'Premium red ginseng root', price: 29.99, category: 'Superfoods', stock: 10 },
      { name: 'Passion Flower', description: 'Calming passion flower blend', price: 14.99, category: 'Tea', stock: 35 },
      { name: 'Calendula Oil', description: 'Healing calendula-infused oil', price: 23.99, category: 'Oils', stock: 18 },
      { name: 'Valerian Root', description: 'Sleep-supporting valerian extract', price: 19.99, category: 'Supplements', stock: 28 }
    ];

    for (const p of products) {
      await pool.query(
        'INSERT INTO products (name, description, price, category, stock, image) VALUES ($1, $2, $3, $4, $5, $6)',
        [p.name, p.description, p.price, p.category, p.stock, '/images/' + p.name.toLowerCase().replace(/\s+/g, '') + '.jpg']
      );
    }
    console.log('Products seeded');
  } catch (err) {
    console.error('Seeding error:', err);
  }
}

// API Routes
app.get('/api/products', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM products ORDER BY name');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM products WHERE id = $1', [req.params.id]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Get all products
app.get('/admin/products', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Add product
app.post('/admin/products', async (req, res) => {
  const { name, description, price, category, stock, image } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO products (name, description, price, category, stock, image) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [name, description, price, category, stock, image]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Update product
app.put('/admin/products/:id', async (req, res) => {
  const { name, description, price, category, stock, image } = req.body;
  try {
    await pool.query(
      'UPDATE products SET name = $1, description = $2, price = $3, category = $4, stock = $5, image = $6 WHERE id = $7',
      [name, description, price, category, stock, image, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Delete product
app.delete('/admin/products/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM products WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create order
app.post('/api/orders', async (req, res) => {
  const { customerName, customerEmail, customerAddress, items, total, paymentMethod } = req.body;
  const orderNumber = 'ORD-' + Date.now();

  try {
    const result = await pool.query(
      'INSERT INTO orders (order_number, customer_name, customer_email, customer_address, items, total, payment_method, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id',
      [orderNumber, customerName, customerEmail, customerAddress, JSON.stringify(items), total, paymentMethod, 'confirmed']
    );
    res.json({ orderId: result.rows[0].id, orderNumber });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get orders (admin)
app.get('/admin/orders', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update order status
app.put('/admin/orders/:id', async (req, res) => {
  const { status } = req.body;
  try {
    await pool.query('UPDATE orders SET status = $1 WHERE id = $2', [status, req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Admin panel: http://localhost:${PORT}/admin`);
});

initDB();
