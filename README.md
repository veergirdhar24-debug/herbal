# Herbal Growers E-Commerce Website

A complete e-commerce solution for selling herbal products with an elaborate customer storefront and admin console.

## Features

✨ **Customer Store**
- 20 premium herbal products (pre-loaded)
- Beautiful product catalog with filtering by category
- Shopping cart with real-time updates
- Multiple payment methods: Credit/Debit Card, PayPal, Zelle, Apple Pay
- Order tracking and confirmation

🎛️ **Admin Console**
- Complete product management (Add, Edit, Delete)
- Real-time inventory tracking
- Order management with status updates
- Dashboard with key metrics
- Low stock alerts

💳 **Payments**
- Stripe integration for card payments (Visa, Mastercard, Amex)
- PayPal integration
- Zelle direct transfer
- Apple Pay support

## Quick Start

### 1. Install Dependencies
```bash
cd /home/user/herbal-growers
npm install
```

### 2. Start the Server
```bash
npm start
```

The server will run on **http://localhost:5000**

### 3. Access the Website
- **Customer Store**: http://localhost:5000
- **Admin Panel**: http://localhost:5000/admin

## How It Works

### Customer Side
1. Browse 20 herbal products by category
2. Add items to cart
3. View cart and proceed to checkout
4. Enter shipping info and select payment method
5. Complete purchase
6. Receive order confirmation

### Admin Side
1. Go to `/admin` in your browser
2. **Dashboard**: View total products, orders, revenue, low stock items
3. **Products Tab**: 
   - View all products
   - Add new products (name, category, price, stock, description)
   - Edit existing products
   - Delete products
   - Search/filter products
4. **Orders Tab**:
   - View all customer orders
   - Click "View" to see order details
   - Update order status (Pending → Confirmed → Shipped → Delivered)

## Available Products (Pre-loaded)

20 herbal products across 7 categories:
- **Tea**: Chamomile, Peppermint, Hibiscus, Lemon Balm, Passion Flower
- **Supplements**: Ginger, Turmeric, St Johns Wort, Ashwagandha, Garlic, Valerian
- **Dried Herbs**: Lavender, Mint, Rose Petals, Thyme
- **Extracts**: Echinacea, Holy Basil
- **Superfoods**: Moringa, Ginseng
- **Oils**: Calendula Oil

## Payments Accepted

- 💳 **Credit/Debit Cards** (Visa, Mastercard, American Express) - via Stripe
- 🅿️ **PayPal** - via Stripe
- 💰 **Zelle** - Direct bank transfer
- 🍎 **Apple Pay** - via Stripe

## Database

SQLite database (`herbal.db`) stores:
- **Products**: Name, description, price, category, stock, image
- **Orders**: Order number, customer info, items, total, payment method, status

## Customization

### Add More Products
Admin can easily add new products via the Admin Panel without touching code.

### Change Domain Name
Update the domain reference in deployment settings (currently set to `herbalgrowers/order`).

### Modify Payment Methods
Payment methods are configurable in the checkout form. Add/remove options in the payment methods section.

### Styling
All styling is CSS-based and can be customized in the HTML files:
- `/public/index.html` - Customer store
- `/public/admin.html` - Admin panel

## File Structure

```
herbal-growers/
├── server.js           # Express backend & API
├── public/
│   ├── index.html      # Customer storefront
│   ├── admin.html      # Admin console
│   └── images/         # Product images folder
├── herbal.db          # SQLite database (created on first run)
└── package.json
```

## API Endpoints

### Public Routes
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/orders` - Create new order
- `POST /api/create-payment-intent` - Create payment

### Admin Routes
- `GET /admin/products` - Get all products
- `POST /admin/products` - Add new product
- `PUT /admin/products/:id` - Update product
- `DELETE /admin/products/:id` - Delete product
- `GET /admin/orders` - Get all orders
- `PUT /admin/orders/:id` - Update order status

## Support

For issues or questions about:
- **Claude Code**: `/help`
- **GitHub Issues**: https://github.com/anthropics/claude-code/issues

---

Built with ❤️ for Herbal Growers
