import { Router } from "express";
import {
  createOwnerRestaurant,
  deleteOwnerRestaurant,
  getOwnerBookings,
  getOwnerRestaurant,
  updateBookingStatus,
  updateOwnerRestaurant,
} from "../controllers/ownerControllers.js";
import {
  createTable,
  deleteTable,
  getOwnerTables,
  updateTable,
} from "../controllers/tableControllers.js";
import upload from "../config/multer.js";
import { ownerOnly, protect } from "../middleware/auth.js";
import { Types } from "mongoose";

const ownerRouter = Router();

ownerRouter.use(protect);
ownerRouter.use(ownerOnly);

const restaurantUpload = upload.fields([
  { name: "image", maxCount: 1 },
  { name: "images", maxCount: 10 },
]);

const validObjectId = (param) => (req, res, next) => {
  if (!Types.ObjectId.isValid(req.params[param])) {
    return res.status(400).json({ message: `Invalid ${param}` });
  }
  next();
};

ownerRouter.get("/restaurant", getOwnerRestaurant);
ownerRouter.post("/restaurant", restaurantUpload, createOwnerRestaurant);
ownerRouter.put("/restaurant", restaurantUpload, updateOwnerRestaurant);
ownerRouter.delete("/restaurant", deleteOwnerRestaurant);
ownerRouter.get("/bookings", getOwnerBookings);
ownerRouter.put("/bookings/:id/status", validObjectId("id"), updateBookingStatus);

// Table management
ownerRouter.get("/tables", getOwnerTables);
ownerRouter.post("/tables", createTable);
ownerRouter.put("/tables/:id", validObjectId("id"), updateTable);
ownerRouter.delete("/tables/:id", validObjectId("id"), deleteTable);

export default ownerRouter;
