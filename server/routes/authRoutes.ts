import { Router } from "express";
import {
  getMe,
  loginUser,
  registerUser,
  updateProfile,
} from "../controllers/authControllers.js";
import { protect } from "../middleware/auth.js";
import upload from "../config/multer.js";

const authRouter = Router();

authRouter.post("/register", upload.single("avatar"), registerUser);
authRouter.post("/login", loginUser);
authRouter.get("/me", protect, getMe);
authRouter.put("/profile", protect, updateProfile);

export default authRouter;
