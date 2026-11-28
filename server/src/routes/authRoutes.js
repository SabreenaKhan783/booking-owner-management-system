import { Router } from "express";
import upload from "../config/multer.js";
import {
  getMe,
  loginUser,
  registerUser,
  updateProfile,
} from "../controllers/authControllers.js";
import { protect } from "../middleware/auth.js";
import { authLimiter } from "../middleware/rateLimit.js";

const authRouter = Router();

authRouter.post("/register", authLimiter, upload.single("avatar"), registerUser);
authRouter.post("/login", authLimiter, loginUser);
authRouter.get("/me", protect, getMe);
authRouter.put("/profile", protect, updateProfile);

export default authRouter;
