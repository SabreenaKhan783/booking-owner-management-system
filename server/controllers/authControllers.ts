import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { User } from "../models/User.js";
import { AuthRequest } from "../middleware/auth.js";
import { uploadToCloudinary } from "../config/cloudinary.js";

const publicIdFromUrl = (url: string): string => {
  const tail = url.split("/upload/")[1];
  if (!tail) return "";
  return tail.replace(/^v\d+\//, "").replace(/\.[^./?]+$/, "");
};

const generateToken = (id: string) => {
  return jwt.sign({ id }, process.env.JWT_SECRET as string, {
    expiresIn: "30d",
  });
};

export const registerUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const name = (req.body.name || "").trim();
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";
    const confirmPassword = req.body.confirmPassword || "";
    const phone = req.body.phone ? String(req.body.phone).trim() : undefined;
    const requestedRole = req.body.role === "owner" ? "owner" : "user";

    if (!name || !email || !password) {
      res.status(400).json({ message: "Please enter all required fields" });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ message: "Please enter a valid email address" });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ message: "Password must be at least 6 characters" });
      return;
    }

    if (confirmPassword && password !== confirmPassword) {
      res.status(400).json({ message: "Passwords do not match" });
      return;
    }

    if (phone !== undefined && phone.length < 6) {
      res.status(400).json({ message: "Phone number must be at least 6 characters" });
      return;
    }

    const userExists = await User.findOne({
      $or: [{ email }, ...(phone ? [{ phone }] : [])],
    });

    if (userExists) {
      if (phone && userExists.phone === phone) {
        res
          .status(400)
          .json({ message: "An account with this phone number already exists" });
      } else {
        res.status(400).json({ message: "An account with this email already exists" });
      }
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const avatarFile = (req as any).file as
      | { buffer: Buffer }
      | undefined;

    let avatar: string | undefined;
    let avatarPublicId: string | undefined;
    if (avatarFile?.buffer) {
      try {
        avatar = await uploadToCloudinary(avatarFile.buffer, "QuickDine-avatars");
        avatarPublicId = publicIdFromUrl(avatar);
      } catch (err) {
        console.error("Avatar upload failed during registration:", err);
      }
    }

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: requestedRole,
      avatar,
      avatarPublicId,
    });

    if (user) {
      res.status(201).json({
        message: "Account created successfully. Please sign in to continue.",
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } else {
      res.status(400).json({ message: "Invalid user data" });
    }
  } catch (error: any) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

export const loginUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const identifier = (
      req.body.identifier ||
      req.body.email ||
      ""
    ).trim();
    const { password } = req.body;

    if (!identifier || !password) {
      res.status(400).json({
        message: "Please provide email/phone and password",
      });
      return;
    }

    const user = await User.findOne({
      $or: [{ email: identifier.toLowerCase() }, { phone: identifier }],
    });

    if (!user) {
      res.status(401).json({
        message: "Account not found. Please register first.",
      });
      return;
    }

    if (!user.password) {
      res.status(500).json({
        message: "Account error. Please contact support.",
      });
      return;
    }

    if (user.isBlocked) {
      res.status(403).json({
        message: "Your account has been blocked. Please contact support.",
      });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      res.status(401).json({
        message: "Incorrect password. Please try again.",
      });
      return;
    }

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
      avatarPublicId: user.avatarPublicId,
      token: generateToken(user._id.toString()),
    });
  } catch (error: any) {
    console.error(error);
    res.status(400).json({
      message: error.message,
    });
  }
};

export const updateProfile = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: "Not Authorized" });
      return;
    }

    const { name, email, phone, avatar, avatarPublicId } = req.body;
    const updates: Partial<{
      name: string;
      email: string;
      phone: string;
      avatar: string;
      avatarPublicId: string;
    }> = {};

    if (name !== undefined) {
      if (!name.trim()) {
        res.status(400).json({ message: "Name cannot be empty" });
        return;
      }
      updates.name = name.trim();
    }

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();
      if (!normalizedEmail) {
        res.status(400).json({ message: "Email cannot be empty" });
        return;
      }
      const emailExists = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: req.user._id },
      });
      if (emailExists) {
        res.status(400).json({ message: "Email already in use by another account" });
        return;
      }
      updates.email = normalizedEmail;
    }

    if (phone !== undefined) {
      if (!phone.trim() || phone.trim().length < 6) {
        res.status(400).json({ message: "Phone must be at least 6 characters" });
        return;
      }
      const phoneExists = await User.findOne({
        phone: phone.trim(),
        _id: { $ne: req.user._id },
      });
      if (phoneExists) {
        res.status(400).json({ message: "Phone number already in use by another account" });
        return;
      }
      updates.phone = phone.trim();
    }

    if (avatar !== undefined) {
      updates.avatar = typeof avatar === "string" ? avatar.trim() : "";
    }
    if (avatarPublicId !== undefined) {
      updates.avatarPublicId =
        typeof avatarPublicId === "string" ? avatarPublicId.trim() : "";
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true },
    ).select("-password");

    if (!updated) {
      res.status(400).json({ message: "Failed to update profile" });
      return;
    }

    res.json(updated);
  } catch (error: any) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: "Not Authorized" });
      return;
    }
    res.json(req.user);
  } catch (error: any) {
    console.error(error);
    res.status(400).json({
      message: error.message,
    });
  }
};
