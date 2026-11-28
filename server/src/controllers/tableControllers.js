import { Restaurant } from "../models/Restaurant.js";
import { Table } from "../models/Table.js";
import { Booking } from "../models/Booking.js";
import { SLOT_MINUTES, toMinutes } from "../utils/time.js";

const getOwnedRestaurant = async (userId) => {
  if (!userId) return null;
  return Restaurant.findOne({ owner: userId });
};

// GET /api/owner/tables
export const getOwnerTables = async (req, res) => {
  try {
    const restaurant = await getOwnedRestaurant(req.user?._id?.toString());
    if (!restaurant) {
      res.status(404).json({ message: "Restaurant profile not found" });
      return;
    }
    const tables = await Table.find({ restaurant: restaurant._id }).sort({
      tableNumber: 1,
    });
    res.json(tables);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

// POST /api/owner/tables
export const createTable = async (req, res) => {
  try {
    const restaurant = await getOwnedRestaurant(req.user?._id?.toString());
    if (!restaurant) {
      res.status(404).json({ message: "Restaurant profile not found" });
      return;
    }

    const { tableNumber, capacity, location, features, isActive } = req.body;
    const cap = Number(capacity);
    if (!tableNumber || !Number.isInteger(cap) || cap < 1) {
      res.status(400).json({ message: "Table number and a valid capacity (>= 1) are required" });
      return;
    }

    const table = await Table.create({
      restaurant: restaurant._id,
      tableNumber: String(tableNumber).trim(),
      capacity: cap,
      location: location || "Main Dining",
      features: features || "",
      isActive: isActive !== false && isActive !== "false",
    });

    res.status(201).json(table);
  } catch (error) {
    if (error?.code === 11000) {
      res.status(400).json({ message: "A table with this number already exists" });
      return;
    }
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

// PUT /api/owner/tables/:id
export const updateTable = async (req, res) => {
  try {
    const restaurant = await getOwnedRestaurant(req.user?._id?.toString());
    if (!restaurant) {
      res.status(404).json({ message: "Restaurant profile not found" });
      return;
    }

    const table = await Table.findOne({
      _id: req.params.id,
      restaurant: restaurant._id,
    });
    if (!table) {
      res.status(404).json({ message: "Table not found" });
      return;
    }

    const { tableNumber, capacity, location, features, isActive } = req.body;
    if (tableNumber !== undefined) table.tableNumber = String(tableNumber).trim();
    if (capacity !== undefined) {
      const cap = Number(capacity);
      if (!Number.isInteger(cap) || cap < 1) {
        res.status(400).json({ message: "Capacity must be a whole number >= 1" });
        return;
      }
      table.capacity = cap;
    }
    if (location !== undefined) table.location = location;
    if (features !== undefined) table.features = features;
    if (isActive !== undefined) table.isActive = !(isActive === false || isActive === "false");

    await table.save();
    res.json(table);
  } catch (error) {
    if (error?.code === 11000) {
      res.status(400).json({ message: "A table with this number already exists" });
      return;
    }
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

// DELETE /api/owner/tables/:id
export const deleteTable = async (req, res) => {
  try {
    const restaurant = await getOwnedRestaurant(req.user?._id?.toString());
    if (!restaurant) {
      res.status(404).json({ message: "Restaurant profile not found" });
      return;
    }

    const table = await Table.findOneAndDelete({
      _id: req.params.id,
      restaurant: restaurant._id,
    });
    if (!table) {
      res.status(404).json({ message: "Table not found" });
      return;
    }
    res.json({ message: "Table deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

// GET /api/restaurants/:id/tables?date=&time=
// Public: lists the restaurant's active tables and flags which are already
// booked for the requested date/time window.
export const getRestaurantTables = async (req, res) => {
  try {
    const { date, time } = req.query;
    if (!date || !time) {
      res.status(400).json({ message: "Please provide a date and time" });
      return;
    }

    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      res.status(404).json({ message: "Restaurant not found" });
      return;
    }

    const bookingDate = new Date(date);
    const startOfDay = new Date(bookingDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(bookingDate);
    endOfDay.setHours(23, 59, 59, 999);

    const [tables, bookings] = await Promise.all([
      Table.find({ restaurant: restaurant._id, isActive: true }).sort({
        tableNumber: 1,
      }),
      Booking.find({
        restaurant: restaurant._id,
        status: { $in: ["pending", "confirmed"] },
        date: { $gte: startOfDay, $lte: endOfDay },
      }).select("tableId tableNumber time startTime endTime guests"),
    ]);

    const requestedStart = toMinutes(time);
    const requestedEnd = requestedStart + SLOT_MINUTES;

    const overlapping = bookings.filter((b) => {
      const bStart = b.startTime ? toMinutes(b.startTime) : toMinutes(b.time);
      const bEnd = b.endTime ? toMinutes(b.endTime) : bStart + SLOT_MINUTES;
      return bStart < requestedEnd && bEnd > requestedStart;
    });

    const tableNumberById = new Map(
      tables.map((t) => [t._id.toString(), t.tableNumber])
    );
    const bookedTables = new Set();
    for (const b of overlapping) {
      if (b.tableId) {
        const num = tableNumberById.get(b.tableId.toString());
        if (num) bookedTables.add(num);
      } else if (b.tableNumber) {
        bookedTables.add(b.tableNumber);
      }
    }
    const bookedIds = new Set(
      overlapping.map((b) => b.tableId?.toString()).filter(Boolean)
    );

    res.json({
      tables: tables.map((t) => ({
        ...t.toObject(),
        isBooked:
          bookedIds.has(t._id.toString()) || bookedTables.has(t.tableNumber),
      })),
      bookedTables: [...bookedTables],
    });
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};
