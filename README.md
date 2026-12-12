# ShopSmart – Smart Product Price Comparison Platform

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application where customers compare prices of the same standardized product across multiple sellers, identify the cheapest option automatically, and track price history over time.

## Core Features
1. **Same Product, Multiple Sellers**: Standardized product catalog where multiple sellers attach their own price and availability without duplicating products.
2. **Best Price Finder**: Automatically sorts offers lowest-to-highest, computes cheapest/highest/average/price difference, and highlights the cheapest seller with a **BEST PRICE** badge.
3. **Price History**: Tracks every seller price update in `PriceHistory` and renders an interactive Chart.js line chart.
4. **Role-Based Dashboards**: Customer, Seller (manual price management), and Admin (seller approvals, user management, product moderation, category management, activity monitoring).

## Project Structure
- `backend/` — Node.js + Express + Mongoose REST API (`http://localhost:5000`)
- `frontend/` — React + Vite + React Router + Axios + Chart.js (`http://localhost:5173`)

## Quick Start
1. Ensure MongoDB is running locally (`mongodb://127.0.0.1:27017/shopsmart`).
2. Seed demo data (optional — backend also auto-seeds if empty):
   ```bash
   cd backend
   npm run seed
   npm start
   ```
3. Start the React frontend:
   ```bash
   cd frontend
   npm run dev
   ```
4. Or double-click `START_SHOPSMART.bat` in the project root.

## Demo Accounts
- **Customer**: `arjun@shopsmart.com` / `Customer@123`
- **Seller**: `techmart@shopsmart.com` / `Seller@123`
- **Admin**: `admin@shopsmart.com` / `Admin@123`
