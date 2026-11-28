# Foodies: AI-Powered Real-Time Multi-Restaurant Table Booking

A MERN stack platform where multiple independent restaurants list themselves and customers reserve tables online. Customers browse restaurants, get Gemini-powered recommendations, check table availability and book. Owners manage their restaurant, tables and bookings. An admin approves restaurant registrations.

- **Live demo:** <add deployed link>
- **GitHub:** <add repo link>

## Tech Stack

| Layer | Technology |
|---|---|
| Database | MongoDB Atlas (Users, Restaurants, Tables, Bookings) |
| Backend | Node.js, Express, JWT, bcrypt, Multer |
| Frontend | React + Vite (responsive) |
| Images | Cloudinary (`imageUrl` + `imagePublicId` saved in MongoDB) |
| AI | Google Gemini API (recommendations only) |

## Roles

- **Customer (role `user`):** browse restaurants, get AI recommendations, check availability, book a table, view own bookings.
- **Owner:** add restaurant with image, add/edit tables, view bookings of own restaurant, approve or reject them.
- **Admin (optional feature):** approve, reject or suspend restaurant registrations, manage users, view all bookings.

## Project Structure

```
server/
  src/
    config/        db.js, cloudinary.js, multer.js
    controllers/   auth, restaurant, booking, owner, admin, table
    middleware/    auth.js (JWT protect, role checks)
    models/        User, Restaurant, Table, Booking
    routes/        auth, restaurants, bookings, owner, admin, images
    services/      Cloudinary upload service
    utils/         time helpers (slot -> minutes, overlap check)
    models/        also SlotLock (booking mutex)
  scripts/
    seed.js               sample users, restaurants, tables and bookings
  .env.example
client/
  src/
    pages/         Home, Search, Recommend, RestaurantDetail, Dashboard, Login, Register
    pages/owner/   owner dashboard
    pages/admin/   admin panel
    components/
    services/      API layer
  .env.example
```

## Setup Instructions

### 1. Prerequisites

- Node.js 18+
- A MongoDB Atlas cluster (Network Access: allow your IP, or `0.0.0.0/0` for demo)
- A Cloudinary account
- A Google Gemini API key

### 2. Install

```bash
npm run install:all
```

### 3. Environment variables

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Fill in your own values in both files.

**server/.env**

| Variable | Description |
|---|---|
| `PORT` | Server port (default 5000) |
| `CLIENT_URL` | Frontend URL, used for CORS |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Long random string used to sign JWTs |
| `CLOUDINARY_URL` | Cloudinary credentials (or `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`) |
| `GEMINI_API_KEY` | Google Gemini API key |
| `GEMINI_MODEL` | Optional Gemini model override (default `gemini-2.5-flash`) |
| `CLOUDINARY_FOLDER` | Optional upload folder (default `restaurants-images`) |

**client/.env**

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API URL, e.g. `http://localhost:5000/api` |

### 4. Seed sample data

```bash
npm run seed
```

**Warning:** this deletes all existing users, restaurants, tables and bookings, then inserts the sample data below.

### 5. Run

```bash
npm run dev:server     # http://localhost:5000
npm run dev:frontend   # http://localhost:5173
```

## Sample Data (created by seed)

- 1 admin, 1 customer, 7 restaurant owners
- 7 restaurants with Cloudinary images:
  - 5 approved: KFC, Food Fusion, Ridan, SkyRoofTop, Spice Garden
  - 1 pending: Burger Lab (for the admin approval demo)
  - 1 rejected: Pasta House (shows the rejection reason to its owner)
- 4 to 6 tables per restaurant with different capacities (2, 4, 6, 8), including one inactive table
- 5 sample bookings for the demo customer with statuses: pending, confirmed, completed, cancelled, rejected

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@gmail.com | admin123 |
| Customer | user@gmail.com | user123 |
| Owner (KFC) | kfcowner@gmail.com | kfc123 |
| Owner (Food Fusion) | foodfusionowner@gmail.com | foodfusion123 |
| Owner (Ridan) | ridanowner@gmail.com | ridan123 |
| Owner (SkyRoofTop) | skyrooftopowner@gmail.com | skyrooftop123 |
| Owner (Spice Garden) | spicegardenowner@gmail.com | spicegarden123 |
| Owner (Burger Lab, pending) | burgerlabowner@gmail.com | burgerlab123 |
| Owner (Pasta House, rejected) | pastahouseowner@gmail.com | pastahouse123 |

These are demo credentials for testing only. Change them before any real deployment.

## Core Features (PDF MVP)

- **Authentication:** register and login with JWT, role-based access for Customer, Owner and Admin.
- **Customer flow:** browse restaurants, open details, select date/time and party size, view available tables, book, view My Bookings.
- **Owner flow:** add restaurant info and image, add/edit tables with seating capacity, view restaurant bookings, approve or reject them.
- **Cloudinary:** the image is uploaded to Cloudinary; the secure URL and public ID are saved in MongoDB.
- **Gemini assistant:** recommends only approved restaurants from MongoDB using cuisine, location, party size and preference. The AI never creates or confirms bookings; the user always books through the normal booking form. Using the AI is optional: customers can browse and book on their own.
- **Booking data:** each booking stores customer, restaurant, table, party size, date, start/end time and status.
- **Backend protection:** customers can only see their own bookings, owners can only manage their own restaurant, tables and bookings, and admin routes are admin-only. All checks run on the backend.
- **Responsive UI:** the booking flow works on desktop and mobile.

## Double-Booking Prevention

The same table cannot be booked twice for the same or an overlapping time slot.

- Availability is verified on the **backend** when the booking is created, not only in the UI.
- Overlap rule for the same table and date: `newStart < existingEnd AND newEnd > existingStart`.
- `pending` and `confirmed` bookings block the slot. `rejected` and `cancelled` bookings free it.
- If two requests arrive together, only one succeeds. The other receives **HTTP 409 Conflict** with a clear message.
- Other validations: party size must fit the table capacity, the table must be active and belong to the restaurant, the restaurant must be `approved`, the booking must be inside opening/closing hours, `endTime > startTime`, and the date cannot be in the past.

### How race-safety actually works

A plain "find overlapping bookings, then insert" is **not** atomic — two concurrent requests can both read "no conflict" and both save. Instead, `POST /api/bookings` serialises creation per `(restaurant, table, day)` using a **lock document** in the `slotlocks` collection (`server/src/models/SlotLock.js`):

1. Before checking availability, the server atomically acquires a lock via `findOneAndUpdate` on a document whose `key` has a **unique index**. Only one concurrent request can hold it; losers get an immediate **409**.
2. Inside the lock it re-runs the overlap check (`pending`/`confirmed` only) plus the restaurant seat-capacity check, then inserts the booking.
3. The lock is released in a `finally` block and also auto-expires after 15 s, so a crashed request can never deadlock a slot.

This works on MongoDB Atlas (no transactions or replica-set requirements beyond a normal collection) and guarantees exactly one winner for simultaneous requests on the same table.

A partial unique index on `(restaurant, date, time, tableNumber)` for active bookings remains as a second line of defence for identical slots.

### Automated concurrency test

The same check is built into the server as an admin-only endpoint. With the server running and the DB seeded, log in as admin (`admin@gmail.com` / `admin123`), grab the `token` from the login response, then:

```bash
curl -X POST http://localhost:5000/api/test/concurrency \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <admin-token>" \
  -d '{"requests": 10}'
```

It fires **10 simultaneous** booking requests for the same table and slot through the real HTTP stack and returns JSON like:

```json
{
  "pass": true,
  "target": { "restaurant": "KFC", "table": "KF1", "date": "2026-12-15", "time": "19:00" },
  "summary": { "created": 1, "conflicts": 9, "other": 0, "requests": 10 },
  "winner": "GR-1A2B3C4D",
  "conflictMessage": "Table KF1 has already been booked for this time slot..."
}
```

`pass: true` means exactly **1 × 201** and **9 × 409**. The winning booking is deleted afterwards so the test can be re-run. Optional body fields: `requests` (2–50, default 10), `guests` (default 2).

### Manual test

1. Open two browsers and log in as two customers (or use two tabs).
2. Choose the same table, date and an overlapping time.
3. Submit both. One booking succeeds, the other gets 409.

## Booking Flow

1. Customer selects restaurant, date, time and party size.
2. Customer chooses an available table.
3. Booking is created as `pending` and the table is blocked for that slot.
4. Owner approves (`confirmed`) or rejects it. A rejected booking frees the slot again.
5. Customer sees the updated status in My Bookings and arrives at the restaurant with the reserved table number.

## Admin Approval (Optional Feature)

1. An owner registers a restaurant. Its status is `pending` and it is hidden from customers.
2. The admin sees it in the Pending Restaurants list with its image and owner details.
3. Approve: the restaurant becomes visible and bookable. Reject: the admin gives a reason, which the owner sees on their dashboard.

## Main API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Public (rate limited) |
| GET | `/api/auth/me` | Any authenticated user |
| GET | `/api/restaurants` | Public (approved only) |
| GET | `/api/restaurants/featured` | Public |
| GET | `/api/restaurants/:slug` | Public (approved only; owner/admin can view own pending) |
| GET | `/api/restaurants/:id/availability` | Public |
| GET | `/api/restaurants/:id/tables` | Public |
| POST | `/api/restaurants/recommend` | Customer (rate limited) |
| POST | `/api/bookings` | Customer |
| GET | `/api/bookings/my` | Customer (own bookings only) |
| PUT | `/api/bookings/:id/cancel` | Customer (own pending/confirmed booking) |
| GET/POST/PUT/DELETE | `/api/owner/restaurant`, `/api/owner/tables*` | Owner (own restaurant only) |
| GET | `/api/owner/bookings` | Owner (own restaurant only) |
| PUT | `/api/owner/bookings/:id/status` | Owner (approve/reject/cancel/complete) |
| GET/PUT | `/api/admin/restaurants`, `/api/admin/restaurants/:id/approve` | Admin |
| GET | `/api/admin/stats`, `/api/admin/users`, `/api/admin/bookings` | Admin |
| PUT | `/api/admin/users/:id/block` | Admin (not other admins) |
| POST | `/api/test/concurrency` | Admin (double-booking self-test) |
| POST | `/api/images/upload` | Authenticated (image only, max 2 MB) |

## Screenshots

<add screenshots: customer booking, owner dashboard, admin panel, mobile view>