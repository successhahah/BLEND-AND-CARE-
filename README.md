# Beauty and Blend - Custom Cosmetics Platform

A full-stack web application for creating and purchasing custom cosmetics products.

## 🌟 Features

### For Customers
- **Product Browsing**: Browse premium base cosmetic products
- **Product Customization**: Create personalized formulations with custom ingredients
- **Shopping Cart**: Add products to cart and checkout seamlessly
- **User Accounts**: Registration, login, and profile management
- **Order Management**: Track orders and view order history
- **Subscription Services**: Subscribe for regular product deliveries
- **Secure Payments**: Stripe integration for secure transactions

### For Administrators
- **Product Management**: Add, edit, and delete products
- **Ingredient Management**: Manage ingredient catalog with benefits and compatibility
- **User Management**: View and manage customer accounts
- **Enhanced Order Management**: Advanced order processing with real-time updates
- **Payment Confirmation System**: Streamlined payment verification workflow
- **Analytics Dashboard**: Interactive metrics with live data visualization
- **Bulk Operations**: Efficient batch processing for administrative tasks

## 🏗️ Tech Stack

### Backend
- **Node.js** with Express.js
- **MySQL** database with Sequelize ORM
- **JWT** authentication
- **Stripe** payment processing
- **bcrypt** for password hashing

### Frontend
- **React** with Vite
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Stripe Elements** for payment forms
- **React Hot Toast** for notifications

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **MySQL** (v8.0 or higher) - [Download here](https://dev.mysql.com/downloads/)
- **Git** (optional, for cloning)

### Step-by-Step Setup

1. **Download/Extract the project**
   ```bash
   # If you have the files, just navigate to the project folder
   cd safalta
   ```

2. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Setup MySQL Database**
   - Open MySQL Workbench or command line
   - Create a new database: `CREATE DATABASE backend;`
   - Note down your MySQL username and password

5. **Create Environment Files**

   **Create `backend/.env` file:**
   ```env
   PORT=3001
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   DB_NAME=backend
   DB_USER=your-mysql-username
   DB_PASSWORD=your-mysql-password
   DB_HOST=localhost
   DB_DIALECT=mysql
   FRONTEND_URL=http://localhost:5173
   ```

   **Create `frontend/.env` file:**
   ```env
   VITE_API_URL=http://localhost:3001/api
   VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
   ```

6. **Setup Database and Seed Data**
   ```bash
   cd backend
   node scripts/createDatabase.js
   node seeders/index.js
   ```

7. **Start the Application**

   **Terminal 1 - Start Backend:**
   ```bash
   cd backend
   npm start
   ```

   **Terminal 2 - Start Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

8. **Access the Application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3001

## 👥 Demo Accounts

### Administrator
- **Email**: admin@blendandcare.com
- **Password**: admin123
- **Access**: Full admin panel and user features

### Sample User
- **Email**: john@example.com
- **Password**: password123
- **Access**: Customer features only

## 📱 Main Pages

### Public Pages
- **Home**: Landing page with product showcase
- **Shop**: Browse and purchase base products
- **Ingredients**: Explore available ingredients
- **About**: Company information
- **Contact**: Contact form and information

### Protected Pages (Login Required)
- **Dashboard**: User overview with quick actions
- **Customize**: Create custom product formulations
- **Cart**: Shopping cart and checkout
- **Payment**: Secure payment processing
- **Profile**: User account management
- **Orders**: Order history and tracking
- **Subscriptions**: Manage recurring deliveries

### Admin Pages (Admin Only)
- **Admin Dashboard**: Dynamic business overview
- **User Management**: Customer account administration
- **Product Management**: Catalog management
- **Ingredient Management**: Ingredient database
- **Order Management**: Comprehensive order processing

## 🛒 How to Use

### For Regular Shopping
1. Visit the Shop page
2. Browse products by category
3. Add items to cart
4. Proceed to checkout
5. Complete payment and shipping information

### For Custom Products
1. Go to Customize page
2. Select a base product
3. Choose ingredients that match your needs
4. Set concentrations and preferences
5. Create and add to cart

## 🔧 Troubleshooting

### Common Issues

**"Cannot connect to database"**
- Make sure MySQL is running
- Check your database credentials in `backend/.env`
- Ensure the database `backend` exists

**"Port already in use"**
- Change the port in `backend/.env` (e.g., PORT=3002)
- Update `frontend/.env` to match the new port

**"Module not found"**
- Run `npm install` in both backend and frontend directories
- Make sure you're in the correct directory

**"Products/Ingredients not loading"**
- Make sure the backend server is running
- Check that the database was seeded properly
- Verify the API URL in `frontend/.env`

### Database Reset
If you need to reset the database:
```bash
cd backend
node scripts/createDatabase.js
node seeders/index.js
```

## 📝 Notes

- The custom product creation is currently static (no backend API calls) for simplicity
- All other features work with the backend database
- User carts are isolated per user account
- The application uses localStorage for cart management

## 🚀 Deployment

For production deployment:
1. Set up a production MySQL database
2. Update environment variables with production values
3. Set up a reverse proxy (nginx)
4. Use PM2 or similar for process management
5. Set up SSL certificates
6. Configure Stripe for production

---

**Happy customizing! 🧴✨**
