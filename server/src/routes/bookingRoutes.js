import { Router } from "express";
import { cancelBookings, createBookings, getMyBookings } from "../controllers/bookingControllers.js";
import { customerOnly, protect } from "../middleware/auth.js";
import { Types } from "mongoose";

const bookingRouter = Router();

// Validate :id params are real MongoDB ObjectIds before hitting controllers.
const validObjectId = (param) => (req, res, next) => {
  if (!Types.ObjectId.isValid(req.params[param])) {
    return res.status(400).json({ message: `Invalid ${param}` });
  }
  next();
};

bookingRouter.post("/", protect, customerOnly, createBookings);
bookingRouter.get("/", protect, customerOnly, getMyBookings);
bookingRouter.get("/my", protect, customerOnly, getMyBookings);
bookingRouter.put("/:id/cancel", protect, customerOnly, validObjectId("id"), cancelBookings);

export default bookingRouter;
