import { Router } from "express";
import { createOwnerRestaurant, getOwnerBookings, getOwnerRestaurant, getOwnerTables, createOwnerTable, updateOwnerTable, deleteOwnerTable, updateBookingStatus,updateOwnerRestaurant} from "../controllers/ownerControllers.js";
import upload  from "../config/multer.js";
import { ownerOnly ,protect } from "../middleware/auth.js";

const ownerRouter = Router();

ownerRouter.use(protect)
ownerRouter.use(ownerOnly)

const restaurantUpload = upload.fields([
  { name: "image", maxCount: 1 },
  { name: "images", maxCount: 10 },
]);

ownerRouter.get("/restaurant", getOwnerRestaurant);
ownerRouter.post("/restaurant", restaurantUpload, createOwnerRestaurant);
ownerRouter.put("/restaurant", restaurantUpload, updateOwnerRestaurant);
ownerRouter.get("/bookings", getOwnerBookings);
ownerRouter.put("/bookings/:id/status", updateBookingStatus)

ownerRouter.get("/tables", getOwnerTables);
ownerRouter.post("/tables", createOwnerTable);
ownerRouter.put("/tables/:id", updateOwnerTable);
ownerRouter.delete("/tables/:id", deleteOwnerTable);

export default ownerRouter;
