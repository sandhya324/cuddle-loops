# 🧶 Cuddle Loops

### Little things, lovingly looped. 💗

Cuddle Loops is a full-stack e-commerce web application dedicated to handmade crochet products. It provides a beautiful online shopping experience where customers can explore, discover and purchase handcrafted products.

The platform combines a user-friendly shopping interface with backend APIs, database management and an admin dashboard to manage products and orders.

## ✨ Features

### 🛍️ Customer Features
- Browse handmade crochet products.
- Explore product collections and categories.
- View product details and availability.
- Add products to shopping cart.
- Add products to wishlist.
- User registration and login.
- Manage user profile.
- Place and manage orders.
- Track order status.
- View order history.
- Secure authentication.

### ⚙️ Admin Features
- Admin dashboard.
- Manage products and inventory.
- Add, update and delete products.
- Manage product stock.
- View and manage customer orders.
- Update order status.
- Manage store operations.

### 🎨 UI/UX
- Clean and modern interface.
- Cute, feminine and handmade-inspired design.
- Responsive layouts.
- Reusable React components.
- Smooth navigation.

## 🛠️ Tech Stack

**Frontend**
- React.js
- JavaScript (ES6+)
- HTML5
- CSS3
- Tailwind CSS
- React Router
- Lucide React

**Backend**
- Node.js
- Express.js
- REST APIs
- JWT Authentication

**Database**
- MongoDB
- Mongoose

**Development Tools**
- VS Code
- Git & GitHub
- Postman
- Vite
- npm

## 📁 Project Structure

```text
cuddle-loops/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── assets/
│       └── App.jsx
│
├── server/
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   └── server.js
│
└── README.md
```

*Note: Adjust the folder structure above if your actual project differs.*

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/sandhya324/cuddle-loops.git
```

### 2. Navigate to the project

```bash
cd cuddle-loops
```

### 3. Install frontend dependencies

```bash
cd client
npm install
```

### 4. Start the frontend

```bash
npm run dev
```

### 5. Install backend dependencies

Open another terminal:

```bash
cd cuddle-loops/server
npm install
```

Configure the required environment variables in your backend `.env` file before starting the server.

### 6. Start the backend

Use the start script defined in the server's `package.json`.

## 🔐 Environment Variables

Create a `.env` file in the backend directory and configure the variables required by your application.

For example:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Never commit your actual `.env` file or secret credentials to GitHub.

## 💡 Project Purpose

Cuddle Loops aims to bring handmade crochet creations into the online shopping experience through a dedicated e-commerce platform.

This project also demonstrates practical full-stack development concepts, including frontend development, REST API integration, database operations, authentication, state management and admin-side functionality.

## 👩‍💻 Developer

Developed by **Sandhya**

GitHub: https://github.com/sandhya324

---

⭐ If you like this project, consider giving it a star!

**Cuddle Loops — Little things, lovingly looped.** 🧶💗
