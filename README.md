# AutoMart — MERN Car Recommendation Platform

AutoMart is a full-stack **MERN (MongoDB, Express, React, Node.js)** car recommendation web application inspired by StudentMart's clean interface. Tell AutoMart your **budget, vehicle size, seating needs, body style, powertrain, and driving priorities**, and it scores and ranks the best cars for you with transparent match explanations, side-by-side comparisons, and an interactive monthly EMI calculator.

## Features

- **Smart Weighted Recommendation Engine (`POST /api/cars/recommend`)**: Scores 20 curated vehicles across price ceiling, seating/size class, body style, fuel type, drivetrain, and 8 lifestyle need dimensions (`commute`, `efficiency`, `family`, `cargo`, `offroad`, `performance`, `tech`, `electric`).
- **Lifestyle Quick Presets**: One-click profiles for *Smart Budget Commuter*, *Growing Family SUV*, *Electric & Tech Forward*, *Adventure & All-Weather*, and *Driver's Pick*.
- **Interactive React UI**:
  - Top 3 "Best Picks For You" spotlight + full sortable results grid
  - Guest Mode instant access or StudentMart-style Sign In / Register
  - **Saved Garage & Saved Search Profiles** persisted to MongoDB (or built-in local JSON store when `MONGO_URI` is omitted)
  - **Side-by-Side Comparison Modal** (up to 3 cars, highlighting category winners)
  - **Vehicle Specs & Monthly EMI Calculator Modal**
  - **USD (`$`) / INR (`₹ Lakhs`)** live currency toggle and automatic light/dark mode

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Backend**: Node.js, Express 5, Mongoose
- **Database**: MongoDB (with automatic zero-config local JSON fallback if `MONGO_URI` is not configured)

## Project Structure

```text
automart/
├── client/                 # React + TypeScript + Vite frontend
│   └── src/
│       ├── components/     # LoginPage, Dashboard, PreferencePanel, CarCard, Modals
│       ├── services/       # Typed API client
│       ├── types/          # TypeScript interfaces
│       └── utils/          # Currency formatters, presets, EMI math
├── server/                 # Express + Mongoose backend
│   ├── data/               # Curated 20-vehicle dataset
│   ├── middleware/         # JWT Bearer auth middleware
│   ├── models/             # Mongoose User & Car schemas
│   ├── routes/             # /api/auth, /api/cars, /api/garage
│   ├── scripts/            # MongoDB seed script
│   ├── store/              # Unified MongoDB + local JSON store
│   └── utils/              # Password hashing, JWT, recommendation engine
└── package.json
```

## Quick Start

1. **Install dependencies**:
   ```bash
   npm run install:all
   ```

2. **Configure environment (optional for local mode)**:
   - Copy `server/.env.example` to `server/.env` and add your `MONGO_URI` if using MongoDB / MongoDB Atlas.
   - If `server/.env` is omitted, AutoMart automatically runs with its built-in local store and curated catalog.
   - To seed MongoDB explicitly when `MONGO_URI` is set:
     ```bash
     npm run seed
     ```

3. **Run backend & frontend** (in two terminals):
   ```bash
   # Terminal 1 (API on http://localhost:5000)
   npm run dev:server

   # Terminal 2 (React app on http://localhost:5173)
   npm run dev:client
   ```

4. **Demo Account**:
   - Email: `driver@automart.io`
   - Password: `automart123`
   - Or click **Try Car Recommender Instantly (Guest Mode)** on the sign-in screen.
