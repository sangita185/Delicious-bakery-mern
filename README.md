# Delicious Bakery — MERN Stack

A full-stack bakery storefront built with MongoDB, Express, React, and Node.js.

## Features
- Customer registration and login (JWT)
- Product catalogue, search, category filter
- Shopping cart and checkout (Cash on Delivery; no payment gateway)
- Customer order history
- Admin dashboard: add/edit/delete products, view/update orders, create admin users
- Seed script with sample bakery products and an initial admin account
- Responsive UI

## Requirements
- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas connection string

## 1. Backend setup
```bash
cd server
npm install
```
Create `server/.env` by copying `.env.example`, then set `MONGO_URI` and `JWT_SECRET`.

Seed sample products and the initial admin:
```bash
npm run seed
```
Initial admin:
- Email: `admin@deliciousbakery.com`
- Password: `Admin@123`

Change this password after signing in.

Start backend:
```bash
npm run dev
```
API runs at `http://localhost:5000`.

## 2. Frontend setup
Open another terminal:
```bash
cd client
npm install
npm run dev
```
Open the Vite URL shown (normally `http://localhost:5173`).

## 3. Run both
Use two terminals: `server` with `npm run dev`, and `client` with `npm run dev`.

## 4. Deploy
- MongoDB: create a free cluster at MongoDB Atlas and allow your deployment server IPs.
- Backend: deploy `server` to Render/Railway. Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`.
- Frontend: deploy `client` to Vercel. Set `VITE_API_URL` to your backend URL plus `/api`.
- Update `CLIENT_URL` on backend to your Vercel frontend URL.
- In `server/.env`, `CLIENT_URL` can contain comma-separated allowed origins.

## Notes
- This project uses Cash on Delivery and records orders in MongoDB. It does not collect card details or integrate a payment gateway.
- Admin registration is protected: only an existing admin can create another admin account.
