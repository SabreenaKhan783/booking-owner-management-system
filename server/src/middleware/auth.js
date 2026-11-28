import { User } from "../models/User.js";
import jwt from "jsonwebtoken";

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    res.status(401).json({ message: "Not authorized, no token" });
    return;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      res.status(401).json({ message: "Not authorized, user not found" });
      return;
    }

    if (user.isBlocked || user.isActive === false) {
      res.status(403).json({ message: "This account has been blocked" });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Auth Middleware Error:", error);
    res.status(401).json({ message: "Not authorized, token failed" });
  }
};

// Generic role guard: requireRole("user", "owner", "admin")
export const requireRole = (...roles) => (req, res, next) => {
  if (req.user && roles.includes(req.user.role)) {
    next();
  } else {
    res
      .status(403)
      .json({ message: `Access denied, required role: ${roles.join(" or ")}` });
  }
};

export const adminOnly = (req, res, next) => requireRole("admin")(req, res, next);

export const ownerOnly = (req, res, next) => requireRole("owner")(req, res, next);

// Customer-facing actions (booking, recommendations, personal bookings)
// are restricted to diner accounts.
export const customerOnly = (req, res, next) => requireRole("user")(req, res, next);
