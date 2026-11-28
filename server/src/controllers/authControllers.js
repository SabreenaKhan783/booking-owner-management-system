import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { User } from "../models/User.js";
import { uploadImage } from "../services/uploadService.js";

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

export const registerUser = async (req, res) => {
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

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: requestedRole,
    });

    // Optional profile photo uploaded during registration → Cloudinary
    if (user && req.file?.buffer) {
      try {
        const { url, publicId } = await uploadImage(req.file.buffer);
        user.avatar = url;
        user.avatarPublicId = publicId;
        await user.save();
      } catch (uploadError) {
        console.error("Avatar upload failed during registration:", uploadError.message);
      }
    }

    if (user) {
      res.status(201).json({
        message: "Account created successfully. Please sign in to continue.",
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
        },
      });
    } else {
      res.status(400).json({ message: "Invalid user data" });
    }
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

export const loginUser = async (req, res) => {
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

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      res.status(401).json({
        message: "Incorrect password. Please try again.",
      });
      return;
    }

    if (user.isBlocked || user.isActive === false) {
      res.status(403).json({ message: "This account has been blocked" });
      return;
    }

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
      token: generateToken(user._id.toString()),
    });
  } catch (error) {
    console.error(error);
    res.status(400).json({
      message: error.message,
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ message: "Not Authorized" });
      return;
    }

    const { name, email, phone, avatar, avatarPublicId } = req.body;
    const updates = {};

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
      updates.avatar = avatar || null;
      updates.avatarPublicId = avatarPublicId || null;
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
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

export const getMe = async (req, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ message: "Not Authorized" });
      return;
    }
    res.json(req.user);
  } catch (error) {
    console.error(error);
    res.status(400).json({
      message: error.message,
    });
  }
};
