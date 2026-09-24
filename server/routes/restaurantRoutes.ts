import { Router } from "express";
import {
  getFeaturedRestaurants,
  getRestaurantAvailability,
  getRestaurantBySlug,
  getRestaurants,
  getBookedTables,
  recommendRestaurants } from "../controllers/restaurantContollers.js";

const restaurantRouter = Router();

restaurantRouter.post('/recommend', recommendRestaurants);
restaurantRouter.get('/', getRestaurants);
restaurantRouter.get('/featured', getFeaturedRestaurants);
restaurantRouter.get('/:slug', getRestaurantBySlug);
restaurantRouter.get('/:id/availability', getRestaurantAvailability);
restaurantRouter.get('/:id/tables', getBookedTables);

export default restaurantRouter;
