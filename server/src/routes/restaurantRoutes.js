import { Router } from "express";
import {
  getFeaturedRestaurants,
  getRestaurantAvailability,
  getRestaurantBySlug,
  getRestaurants,
  recommendRestaurants,
} from "../controllers/restaurantControllers.js";
import { getRestaurantTables } from "../controllers/tableControllers.js";
import { customerOnly, protect } from "../middleware/auth.js";
import { aiLimiter } from "../middleware/rateLimit.js";
import { Types } from "mongoose";

const restaurantRouter = Router();

const validObjectId = (param) => (req, res, next) => {
  if (!Types.ObjectId.isValid(req.params[param])) {
    return res.status(404).json({ message: "Restaurant not found" });
  }
  next();
};

restaurantRouter.post("/recommend", protect, customerOnly, aiLimiter, recommendRestaurants);
restaurantRouter.get("/", getRestaurants);
restaurantRouter.get("/featured", getFeaturedRestaurants);
restaurantRouter.get("/:slug", getRestaurantBySlug);
restaurantRouter.get("/:id/availability", validObjectId("id"), getRestaurantAvailability);
restaurantRouter.get("/:id/tables", validObjectId("id"), getRestaurantTables);

export default restaurantRouter;
