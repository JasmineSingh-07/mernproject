<<<<<<< HEAD
# EstateMatch — Real Estate Recommendation Portal (MERN Stack)

A full-stack real estate portal that recommends properties using a **weighted
scoring algorithm** based on budget, location, property type, bedrooms, and
amenities — instead of simple filtering.

Built with **MongoDB, Express, React (Vite), Node.js**, Tailwind CSS, and JWT
authentication.

## Features

- Customer auth (register/login/JWT), profile management
- Property search with filters (city, type, BHK, budget, amenities, furnishing) + pagination
- **Recommendation engine**: enter your preferences, get your **Top 5 matches** with a
  percentage match score (Budget 40%, Location 30%, Amenities 15%, Property Type 10%, BHK 5%)
- Property details page with image gallery, amenities, and nearby info
- Wishlist (save/remove properties)
- Admin dashboard: stats, most-viewed properties, manage properties (CRUD) and users
- 50 seeded realistic properties across 5 Indian cities

## Tech Stack

| Layer     | Tech |
|-----------|------|
| Frontend  | React (Vite), Tailwind CSS, React Router, Axios, Lucide Icons, react-hot-toast |
| Backend   | Node.js, Express.js |
| Database  | MongoDB (Atlas or local) with Mongoose |
| Auth      | JWT + bcrypt password hashing |

## Project Structure

```
real-estate-portal/
├── backend/
│   ├── config/        # DB connection
│   ├── controllers/   # Route logic (auth, properties, recommend, wishlist, users)
│   ├── middleware/     # JWT auth guard, error handler
│   ├── models/        # Mongoose schemas (User, Property)
│   ├── routes/         # Express routers
│   ├── seed/           # Seed script (50 properties + demo users)
│   └── server.js
└── frontend/
    └── src/
        ├── components/  # Navbar, Footer, PropertyCard, PropertyForm, etc.
        ├── context/     # AuthContext
        ├── pages/       # Home, Search, Recommendations, Details, Wishlist, Profile, Admin/*
        ├── services/    # Axios instance
        └── utils/       # Price formatter
```

## Setup Instructions

### 1. Prerequisites
- Node.js 18+
- A MongoDB connection string (free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster or local MongoDB)

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and set your `MONGO_URI` and `JWT_SECRET`:

```
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/realEstateDB
JWT_SECRET=some_long_random_string
CLIENT_URL=http://localhost:5173
```

Seed the database with demo users and 50 properties:

```bash
npm run seed
```

This creates:
- **Admin** login: `admin@example.com` / `admin123`
- **Customer** login: `customer@example.com` / `customer123`

Start the backend:

```bash
npm run dev
```

Backend runs on `http://localhost:5000`.

### 3. Frontend Setup

In a new terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend runs on `http://localhost:5173`.

### 4. Try it out

1. Visit `http://localhost:5173`
2. Log in with the demo customer account (or register a new one)
3. Go to **Recommend** and enter a budget/city/preferences to see the Top 5 weighted matches
4. Log in as admin to add/edit/delete properties and manage users from `/admin`

## Recommendation Engine Logic

Located in `backend/controllers/recommendController.js`. For every property, it
scores:

- **Budget (40 pts)** — full marks if within budget, proportionally reduced the further over budget
- **Location (30 pts)** — full marks for city + locality match, partial for either alone
- **Amenities (15 pts)** — proportional to how many requested amenities are present
- **Property Type (10 pts)** — full marks on exact match
- **Bedrooms (5 pts)** — full marks on exact BHK match

Properties are sorted by total score and the **top 5** are returned with their
match percentage.

## Notes on the "easier" simplifications

To keep this buildable and maintainable as a CV project, a few of the original
bonus/stretch items were left out (Cloudinary image uploads, EMI calculator,
property comparison, Google Maps/Leaflet integration, dark mode). The core
architecture (MVC backend, JWT auth, weighted recommendation engine, full
CRUD admin panel) is intact and it's straightforward to layer those extras on
top later — happy to add any of them if you want.
=======
# mernproject
>>>>>>> ef3a04b558fa56af0780fa6f0cce8568f640d353
