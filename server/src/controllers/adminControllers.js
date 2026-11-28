import { Restaurant } from "../models/Restaurant.js";
import { User } from "../models/User.js";
import { Booking } from "../models/Booking.js";

// GET /api/admin/restaurants
export const getAllRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.find({})
      .populate("owner", "name email phone avatar")
      .sort({ createdAt: -1 });

    res.json(restaurant);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

// PUT /api/admin/restaurants/:id/approve
export const approveRestaurant = async (req, res) => {
  try {
    const { status, reason } = req.body;
    if (!status || !["approved", "rejected", "pending", "suspended"].includes(status)) {
      res.status(400).json({ message: "Please provide a valid approval status" });
      return;
    }

    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      res.status(404).json({ message: "Restaurant profile not found" });
      return;
    }

    restaurant.status = status;
    if (status === "rejected") {
      restaurant.rejectionReason = typeof reason === "string" ? reason.trim() : "";
    } else {
      restaurant.rejectionReason = "";
    }
    await restaurant.save();
    res.json(restaurant);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

// GET /api/admin/stats
export const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: "user" });
    const totalOwners = await User.countDocuments({ role: "owner" });
    const totalBookings = await Booking.countDocuments({});
    const totalRestaurants = await Restaurant.countDocuments({});
    const pendingApprovals = await Restaurant.countDocuments({ status: "pending" });
    const suspendedRestaurants = await Restaurant.countDocuments({ status: "suspended" });

    // Get latest 10 bookings
    const latestBookings = await Booking.find({})
      .populate("user", "name email")
      .populate("restaurant", "name")
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      users: {
        totalUsers,
        totalOwners,
        total: totalUsers + totalOwners,
      },
      restaurants: {
        total: totalRestaurants,
        pending: pendingApprovals,
        suspended: suspendedRestaurants,
      },
      bookings: {
        total: totalBookings,
      },
      latestBookings,
    });
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

// GET /api/admin/users
// Full user directory for the admin panel. Passwords are never selected.
export const getAdminUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .select("-password")
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error("Admin Users Error:", error);
    res.status(400).json({ message: error.message });
  }
};

// PUT /api/admin/users/:id/block  { blocked: true|false }
// Blocks/unblocks a customer or owner account. Admins and the
// logged-in admin cannot be blocked.
export const setUserBlocked = async (req, res) => {
  try {
    const { blocked } = req.body;
    if (typeof blocked !== "boolean") {
      res.status(400).json({ message: "blocked must be a boolean" });
      return;
    }

    const target = await User.findById(req.params.id);
    if (!target) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    if (target.role === "admin" || target._id.toString() === req.user?._id.toString()) {
      res.status(400).json({ message: "Admin accounts cannot be blocked" });
      return;
    }

    target.isBlocked = blocked;
    await target.save();
    res.json({ _id: target._id, isBlocked: target.isBlocked });
  } catch (error) {
    console.error("Admin Block User Error:", error);
    res.status(400).json({ message: error.message });
  }
};

// GET /api/admin/bookings
// Every booking on the platform, read-only, with diner + restaurant info.
export const getAdminBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({})
      .populate("user", "name email avatar")
      .populate("restaurant", "name cuisine slug")
      .populate("tableId", "tableNumber capacity location")
      .sort({ date: -1, createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    console.error("Admin Bookings Error:", error);
    res.status(400).json({ message: error.message });
  }
};
