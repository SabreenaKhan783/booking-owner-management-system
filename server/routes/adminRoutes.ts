import { Router } from "express";
import { approveRestaurant, getAdminStats, getAllRestaurant, getAllUsers, toggleUserBlock, getAllBookings } from "../controllers/adminControllers.js";
import { adminOnly ,protect } from "../middleware/auth.js";

const adminRouter = Router();

adminRouter.use(protect)
adminRouter.use(adminOnly)

adminRouter.get("/restaurants", getAllRestaurant);
adminRouter.put("/restaurants/:id/approve", approveRestaurant);
adminRouter.get("/stats", getAdminStats);
adminRouter.get("/users", getAllUsers);
adminRouter.put("/users/:id/block", toggleUserBlock);
adminRouter.get("/bookings", getAllBookings);


export default adminRouter;
