import { AuthRequest } from "../middleware/auth.js";
import { Response } from "express";
import { Restaurant } from "../models/Restaurant.js";
import { Booking } from "../models/Booking.js";

// Create a new booking
// POST /api/bookings
// @access Private

export const createBookings = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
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
    } = req.body;

    if (!restaurantId || !date || !time || !guests) {
      res.status(400).json({
        message: "Please provide all required reservation details",
      });
      return;
    }

    const restaurant = await Restaurant.findById(restaurantId);

    if (!restaurant) {
      res.status(404).json({
        message: "Restaurant not found",
      });
      return;
    }

    // Verify restaurant is approved
    if (restaurant.status !== "approved") {
      res.status(400).json({
        message: "Reservations are not open for this restaurant yet",
      });
      return;
    }

    // Verify seat availability
    const requestedGuests = Number(guests);

    // Check the exact table has not already been reserved for this date/time.
    // Covers both pending (awaiting owner) and confirmed bookings.
    if (tableNumber) {
      const tableTaken = await Booking.findOne({
        restaurant: restaurantId,
        date: new Date(date),
        time,
        tableNumber,
        status: { $in: ["pending", "confirmed"] },
      });

      if (tableTaken) {
        res.status(409).json({
          message: `Table ${tableNumber} has just been reserved by another guest for ${time}. Please choose a different table.`,
        });
        return;
      }
    }

    const existingBookings = await Booking.find({
      restaurant: restaurantId,
      date: new Date(date),
      time,
      status: { $in: ["pending", "confirmed"] },
    });

    const bookedSeats = existingBookings.reduce(
      (sum, b) => sum + b.guests,
      0
    );

    const totalSeats = restaurant.totalSeats || 20;
    const availableSeats = totalSeats - bookedSeats;

    if (requestedGuests > availableSeats) {
      res.status(400).json({
        message: `Unable to reserve. Only ${availableSeats} seats are available for this time slot`,
      });
      return;
    }

    let booking;
    try {
      booking = await Booking.create({
        user: req.user?._id,
        restaurant: restaurantId,
        date: new Date(date),
        time,
        guests: Number(guests),
        occasion,
        specialRequests,
        tableNumber,
        tableLocation,
        status: "pending",
      });
    } catch (error: any) {
      // Duplicate key = race where another request booked the same table first.
      if (error?.code === 11000) {
        res.status(409).json({
          message: tableNumber
            ? `Table ${tableNumber} has just been reserved by another guest for ${time}. Please choose a different table.`
            : "This table has just been reserved by another guest. Please try again.",
        });
        return;
      }
      throw error;
    }

    // Populate restaurant info before returning
    const populatedBooking = await booking.populate(
      "restaurant",
      "name location image address"
    );

    res.status(201).json(populatedBooking);
  } catch (error: any) {
    console.error(error);
    res.status(400).json({
      message: error.message,
    });
  }
};

// GET Logged in user bookings
//post /api/bookings/my
// @access private
export const getMyBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const bookings = await Booking.find({ user: req.user?._id })
      .populate("restaurant", "name location image cuisine slug")
      .sort({ date: -1 });

    res.status(200).json(bookings);
  } catch (error: any) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
}
// cancel a booking
//post /api/bookings/:id/cancel
// @access private

export const cancelBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const bookingId = req.params.id;
    const userId = req.user?._id?.toString();

    // 1. Guard against unauthenticated requests early
    if (!userId) {
      res.status(401).json({ message: "User authentication required" });
      return;
    }

    const booking = await Booking.findById(bookingId);

    // 2. Resource existence check
    if (!booking) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }

    // 3. Authorization check
    if (booking.user.toString() !== userId) {
      res.status(403).json({ message: "Not authorized to cancel this booking" }); // 403 Forbidden is more accurate than 401 Unauthorized here
      return;
    }

    // 4. State validation
    if (booking.status === "cancelled") {
      res.status(400).json({ message: "Booking is already cancelled" });
      return;
    }

    // 5. Update state and save
    booking.status = "cancelled";
    await booking.save();

    // 6. Populate and return
    await booking.populate("restaurant", "name location image address");

    res.status(200).json({
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error: any) {
    console.error("Cancel Booking Error:", error);
    res.status(500).json({ message: error.message || "Internal server error" });
  }
};