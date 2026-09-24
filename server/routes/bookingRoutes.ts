import { Router } from "express";
import { cancelBookings, createBookings, getMyBookings } from "../controllers/bookingControllers.js";
import { protect } from "../middleware/auth.js";

const bookingRouter = Router();

bookingRouter.post("/", protect, createBookings);
// Support both GET /api/bookings and GET /api/bookings/my for compatibility
bookingRouter.get("/", protect, getMyBookings);
bookingRouter.get("/my", protect, getMyBookings);
bookingRouter.put("/:id/cancel", protect, cancelBookings);

export default bookingRouter;
