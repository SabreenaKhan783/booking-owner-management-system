import { Router } from "express";
import {
  approveRestaurant,
  getAdminBookings,
  getAdminStats,
  getAdminUsers,
  getAllRestaurant,
  setUserBlocked,
} from "../controllers/adminControllers.js";
import { adminOnly, protect } from "../middleware/auth.js";
import { Types } from "mongoose";

const adminRouter = Router();

adminRouter.use(protect);
adminRouter.use(adminOnly);

const validObjectId = (param) => (req, res, next) => {
  if (!Types.ObjectId.isValid(req.params[param])) {
    return res.status(400).json({ message: `Invalid ${param}` });
  }
  next();
};

adminRouter.get("/restaurants", getAllRestaurant);
adminRouter.put("/restaurants/:id/approve", validObjectId("id"), approveRestaurant);
adminRouter.get("/stats", getAdminStats);
adminRouter.get("/users", getAdminUsers);
adminRouter.put("/users/:id/block", validObjectId("id"), setUserBlocked);
adminRouter.get("/bookings", getAdminBookings);

export default adminRouter;
