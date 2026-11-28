import { Restaurant } from "../models/Restaurant.js";
import { Booking } from "../models/Booking.js";
import { Table } from "../models/Table.js";
import { SlotLock } from "../models/SlotLock.js";
import { Types } from "mongoose";
import { SLOT_MINUTES, toMinutes, formatTime, windowsOverlap } from "../utils/time.js";

const LOCK_TTL_MS = 15000;

// ---------------------------------------------------------------------------
// Race-safe per-table booking lock.
//
// MongoDB Atlas does not support SELECT ... FOR UPDATE, and a plain
// "find then save" overlap check is not atomic: two concurrent requests can
// both read "no conflict" and both insert. We therefore serialise booking
// creation per (restaurant, table, day) with a lock document whose `key` has
// a unique index.
//
// acquireSlotLock() is a single atomic findOneAndUpdate: it only succeeds
// when the existing lock has expired, otherwise it tries to insert a fresh
// document and relies on the unique index to reject the loser with E11000.
// Exactly one concurrent request can hold the lock; everyone else gets a
// fast 409. The lock auto-expires after LOCK_TTL_MS so a crashed request can
// never deadlock the slot.
// ---------------------------------------------------------------------------
const acquireSlotLock = async (key) => {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + LOCK_TTL_MS);

  const updated = await SlotLock.findOneAndUpdate(
    { key, expiresAt: { $lt: now } },
    { $set: { expiresAt } },
    { new: true }
  );
  if (updated) return true;

  try {
    await SlotLock.create({ key, expiresAt });
    return true;
  } catch (error) {
    if (error?.code === 11000) return false; // someone else holds the lock
    throw error;
  }
};

const releaseSlotLock = (key) => SlotLock.deleteOne({ key }).catch(() => {});

// Create a new booking
// POST /api/bookings
// @access Private (customer only — enforced in routes)
export const createBookings = async (req, res) => {
  let lockKey = null;
  try {
    const {
      restaurantId,
      date,
      time,
      guests,
      occasion,
      specialRequests,
      tableNumber,
      tableLocation,
      tableId,
      startTime,
      endTime,
    } = req.body;

    if (!restaurantId || !date || !time || guests === undefined || guests === null) {
      res.status(400).json({
        message: "Please provide all required reservation details",
      });
      return;
    }

    if (!Types.ObjectId.isValid(restaurantId)) {
      res.status(400).json({ message: "Invalid restaurant" });
      return;
    }

    const bookingDate = new Date(date);
    if (Number.isNaN(bookingDate.getTime())) {
      res.status(400).json({ message: "Invalid booking date" });
      return;
    }
    const startOfDay = new Date(bookingDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(bookingDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Date must not be in the past.
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    if (startOfDay < todayStart) {
      res.status(400).json({ message: "Booking date cannot be in the past" });
      return;
    }

    const restaurant = await Restaurant.findById(restaurantId);

    if (!restaurant) {
      res.status(404).json({ message: "Restaurant not found" });
      return;
    }

    // Verify restaurant is approved
    if (restaurant.status !== "approved") {
      res.status(400).json({
        message: "Reservations are not open for this restaurant yet",
      });
      return;
    }

    const requestedGuests = Number(guests);
    if (!Number.isInteger(requestedGuests) || requestedGuests < 1) {
      res.status(400).json({ message: "Party size must be at least 1" });
      return;
    }

    // Resolve the reservation time window. `time` is the slot start label;
    // each booking occupies SLOT_MINUTES unless an explicit endTime is given.
    const bookingStart = startTime || time;
    const startMin = toMinutes(bookingStart);
    const endMin = endTime ? toMinutes(endTime) : startMin + SLOT_MINUTES;
    if (!Number.isFinite(startMin) || !Number.isFinite(endMin) || endMin <= startMin) {
      res.status(400).json({ message: "End time must be after start time" });
      return;
    }
    const computedEndTime = formatTime(endMin);

    // Booking must fit inside the restaurant's opening/closing hours when set.
    if (restaurant.openingTime && restaurant.closingTime) {
      const openMin = toMinutes(restaurant.openingTime);
      const closeMin = toMinutes(restaurant.closingTime);
      if (startMin < openMin || endMin > closeMin) {
        res.status(400).json({
          message: `Bookings are only accepted between ${restaurant.openingTime} and ${restaurant.closingTime}`,
        });
        return;
      }
    }

    // Resolve the table: by tableId, or fall back to tableNumber within the
    // same restaurant so capacity/active checks always apply.
    let selectedTable = null;
    if (tableId) {
      if (!Types.ObjectId.isValid(tableId)) {
        res.status(400).json({ message: "Invalid table selection" });
        return;
      }
      selectedTable = await Table.findOne({
        _id: tableId,
        restaurant: restaurantId,
      });
      if (!selectedTable) {
        res.status(404).json({ message: "Selected table was not found" });
        return;
      }
    } else if (tableNumber) {
      selectedTable = await Table.findOne({
        restaurant: restaurantId,
        tableNumber: String(tableNumber).trim(),
      });
    }

    if (selectedTable) {
      if (!selectedTable.isActive) {
        res.status(400).json({ message: "Selected table is not available" });
        return;
      }
      if (requestedGuests > selectedTable.capacity) {
        res.status(400).json({
          message: `Table ${selectedTable.tableNumber} seats up to ${selectedTable.capacity} guests`,
        });
        return;
      }
    } else if (tableId || tableNumber) {
      res.status(400).json({ message: "Selected table is not available" });
      return;
    }

    // ---- Race-safe critical section -------------------------------------
    // Lock key covers restaurant + resolved table + day. Bookings without a
    // table share one "ANY" bucket so they are serialised against each other.
    const tableKey = selectedTable
      ? selectedTable._id.toString()
      : tableNumber
        ? `num:${String(tableNumber).trim()}`
        : "ANY";
    const dayKey = startOfDay.toISOString().slice(0, 10);
    lockKey = `${restaurantId}:${tableKey}:${dayKey}`;

    const locked = await acquireSlotLock(lockKey);
    if (!locked) {
      res.status(409).json({
        message:
          "This table is being booked by another guest right now. Please try again in a moment.",
      });
      return;
    }

    let booking;
    try {
      // The same table must not be booked for an overlapping time window.
      // Covers both pending (awaiting owner) and confirmed bookings, and
      // matches legacy bookings that only stored a tableNumber string.
      const candidateFilter = selectedTable
        ? {
            $or: [
              { tableId: selectedTable._id },
              {
                tableId: { $exists: false },
                tableNumber: selectedTable.tableNumber,
              },
            ],
          }
        : tableNumber
          ? { tableNumber: String(tableNumber).trim() }
          : null;

      if (candidateFilter) {
        const tableCandidates = await Booking.find({
          restaurant: restaurantId,
          date: { $gte: startOfDay, $lte: endOfDay },
          status: { $in: ["pending", "confirmed"] },
          ...candidateFilter,
        }).select("tableId tableNumber time startTime endTime");

        if (tableCandidates.some((b) => windowsOverlap(b, startMin, endMin))) {
          const conflictTable =
            selectedTable?.tableNumber || tableNumber;
          res.status(409).json({
            message: conflictTable
              ? `Table ${conflictTable} has already been booked for this time slot. Please choose another table or time.`
              : "This table has already been booked for this time slot. Please choose another table or time.",
          });
          return;
        }
      }

      // Verify restaurant-level seat availability for the overlapping window.
      const existingBookings = await Booking.find({
        restaurant: restaurantId,
        date: { $gte: startOfDay, $lte: endOfDay },
        status: { $in: ["pending", "confirmed"] },
      }).select("time startTime endTime guests");

      const bookedSeats = existingBookings
        .filter((b) => windowsOverlap(b, startMin, endMin))
        .reduce((sum, b) => sum + b.guests, 0);

      const totalSeats = restaurant.totalSeats || 20;
      const availableSeats = totalSeats - bookedSeats;

      if (requestedGuests > availableSeats) {
        res.status(400).json({
          message: `Unable to reserve. Only ${availableSeats} seats are available for this time slot`,
        });
        return;
      }

      try {
        booking = await Booking.create({
          user: req.user?._id,
          restaurant: restaurantId,
          tableId: selectedTable?._id,
          date: bookingDate,
          time: bookingStart,
          startTime: bookingStart,
          endTime: computedEndTime,
          guests: requestedGuests,
          occasion,
          specialRequests,
          tableNumber: selectedTable?.tableNumber || tableNumber,
          tableLocation: selectedTable?.location || tableLocation,
          status: "pending",
        });
      } catch (error) {
        // Duplicate key = race where another request booked the same table first.
        if (error?.code === 11000) {
          res.status(409).json({
            message: selectedTable?.tableNumber || tableNumber
              ? `Table ${selectedTable?.tableNumber || tableNumber} has already been booked by another guest. Please choose a different table.`
              : "This table has already been booked by another guest. Please try again.",
          });
          return;
        }
        throw error;
      }
    } finally {
      if (lockKey) await releaseSlotLock(lockKey);
      lockKey = null;
    }

    // Populate restaurant info before returning
    const populatedBooking = await booking.populate(
      "restaurant",
      "name location image address"
    );

    res.status(201).json(populatedBooking);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

// GET Logged in user bookings
// GET /api/bookings/my
// @access private
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user?._id })
      .populate("restaurant", "name location image cuisine slug")
      .populate("tableId", "tableNumber capacity location")
      .sort({ date: -1 });

    res.status(200).json(bookings);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

// cancel a booking
// PUT /api/bookings/:id/cancel
// @access private
export const cancelBookings = async (req, res) => {
  try {
    const bookingId = req.params.id;
    const userId = req.user?._id?.toString();

    if (!userId) {
      res.status(401).json({ message: "User authentication required" });
      return;
    }

    if (!Types.ObjectId.isValid(bookingId)) {
      res.status(400).json({ message: "Invalid booking id" });
      return;
    }

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }

    if (booking.user.toString() !== userId) {
      res.status(403).json({ message: "Not authorized to cancel this booking" });
      return;
    }

    if (booking.status === "cancelled" || booking.status === "rejected") {
      res.status(400).json({ message: "Booking is already closed" });
      return;
    }

    if (booking.status === "completed") {
      res.status(400).json({ message: "Completed bookings cannot be cancelled" });
      return;
    }

    booking.status = "cancelled";
    await booking.save();

    await booking.populate("restaurant", "name location image address");

    res.status(200).json({
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error) {
    console.error("Cancel Booking Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
