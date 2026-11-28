import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import jwt from "jsonwebtoken";
import connectDB from "./config/db.js";
import "./config/cloudinary.js";
import { User } from "./models/User.js";
import { Restaurant } from "./models/Restaurant.js";
import { Table } from "./models/Table.js";
import { Booking } from "./models/Booking.js";
import { protect, adminOnly } from "./middleware/auth.js";
import { toMinutes } from "./utils/time.js";
import authRouter from "./routes/authRoutes.js";
import restaurantRouter from "./routes/restaurantRoutes.js";
import bookingRouter from "./routes/bookingRoutes.js";
import ownerRouter from "./routes/ownerRoutes.js";
import adminRouter from "./routes/adminRoutes.js";
import imagesRouter from "./routes/imagesRouter.js";

const app = express();

// Connect to DB
await connectDB();

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL
      ? process.env.CLIENT_URL.split(",").map((o) => o.trim())
      : true,
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));

const port = process.env.PORT || 5000;

app.get("/", (req, res) => {
  res.send("Server is Live!");
});

app.use("/api/auth", authRouter);
app.use("/api/restaurants", restaurantRouter);
app.use("/api/bookings", bookingRouter);
app.use("/api/owner", ownerRouter);
app.use("/api/admin", adminRouter);
app.use("/api/images", imagesRouter);

// ---------------------------------------------------------------------------
// Double-booking concurrency self-test (admin only).
// POST /api/test/concurrency  { requests?, guests? }
//
// Fires `requests` (default 10) simultaneous POST /api/bookings calls for the
// SAME table and slot through the real HTTP stack, then asserts exactly one
// 201 and the rest 409. The winning booking is deleted afterwards so the test
// is re-runnable. Call it with an admin JWT:
//   curl -X POST localhost:5000/api/test/concurrency -H "Authorization: Bearer <admin-token>"
// ---------------------------------------------------------------------------
const pickTestSlot = (restaurant) => {
  const slots =
    Array.isArray(restaurant.availableSlots) && restaurant.availableSlots.length
      ? restaurant.availableSlots
      : ["19:00"];
  const open = restaurant.openingTime ? toMinutes(restaurant.openingTime) : 0;
  const close = restaurant.closingTime ? toMinutes(restaurant.closingTime) : 24 * 60;
  return (
    slots.find((s) => {
      const m = toMinutes(s);
      return m >= open && m + 120 <= close;
    }) || slots[0]
  );
};

app.post("/api/test/concurrency", protect, adminOnly, async (req, res) => {
  try {
    const requests = Math.min(Math.max(Number(req.body?.requests) || 10, 2), 50);
    const guests = Math.min(Math.max(Number(req.body?.guests) || 2, 1), 20);

    const customer = await User.findOne({ role: "user" });
    const restaurant = await Restaurant.findOne({ status: "approved" });
    const table = restaurant
      ? await Table.findOne({
          restaurant: restaurant._id,
          isActive: true,
          capacity: { $gte: guests },
        })
      : null;

    if (!customer || !restaurant || !table) {
      return res.status(400).json({
        message: "Seed data required: need a customer, an approved restaurant and an active table.",
      });
    }

    // Far-future date avoids clashing with seed/manual bookings.
    const d = new Date();
    d.setDate(d.getDate() + 30);
    d.setHours(0, 0, 0, 0);
    const date = d.toISOString().slice(0, 10);
    const time = pickTestSlot(restaurant);

    // Self-issued customer token — the requests still traverse the full
    // auth -> role -> validation -> SlotLock -> overlap-check stack.
    const token = jwt.sign({ id: customer._id.toString() }, process.env.JWT_SECRET, {
      expiresIn: "5m",
    });

    const payload = {
      restaurantId: restaurant._id.toString(),
      date,
      time,
      guests,
      tableId: table._id.toString(),
      tableNumber: table.tableNumber,
    };

    const results = await Promise.all(
      Array.from({ length: requests }, () =>
        fetch(`http://localhost:${port}/api/bookings`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }).then(async (r) => ({
          status: r.status,
          body: await r.json().catch(() => ({})),
        }))
      )
    );

    const created = results.filter((r) => r.status === 201);
    const conflicts = results.filter((r) => r.status === 409);
    const other = results.filter((r) => r.status !== 201 && r.status !== 409);

    // Cleanup so the test is re-runnable on the same date.
    await Booking.deleteMany({
      restaurant: restaurant._id,
      tableId: table._id,
      date: { $gte: d, $lte: new Date(d.getTime() + 24 * 60 * 60 * 1000) },
    });

    const pass = created.length === 1 && conflicts.length === requests - 1 && other.length === 0;

    res.json({
      pass,
      target: { restaurant: restaurant.name, table: table.tableNumber, date, time },
      summary: { created: created.length, conflicts: conflicts.length, other: other.length, requests },
      winner: created[0]?.body?.bookingId || null,
      conflictMessage: conflicts[0]?.body?.message || null,
      unexpected: other.map((r) => ({ status: r.status, message: r.body?.message })),
    });
  } catch (error) {
    console.error("Concurrency self-test error:", error);
    res.status(500).json({ message: "Concurrency test failed" });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Global error handler — never leaks stack traces or internal details.
app.use((err, req, res, next) => {
  console.error("Unhandled Error :", err);
  // Multer errors (file too large, wrong type) are client errors, not 500s.
  const status =
    err.status ||
    err.statusCode ||
    (err.name === "MulterError" ? 400 : 500);
  res.status(status).json({
    message:
      status >= 500
        ? "Internal Server Error"
        : err.message || "Bad Request",
  });
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
