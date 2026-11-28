import express from "express";
import upload from "../config/multer.js";
import { protect } from "../middleware/auth.js";
import { uploadImage } from "../services/uploadService.js";

const imagesRouter = express.Router();

imagesRouter.post(
  "/upload",
  protect,
  upload.single("image"),
  async (req, res) => {
    try {
      const file = req.file;

      if (!file) {
        return res.status(400).json({
          success: false,
          message: "Image select",
        });
      }

      const { url, publicId } = await uploadImage(file.buffer);

      return res.status(200).json({
        success: true,
        message: "Image successfully uploaded",
        imageUrl: url,
        publicId,
      });
    } catch (error) {
      console.error("Cloudinary Error:", error);

      return res.status(500).json({
        success: false,
        message: "Image upload failed",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

export default imagesRouter;
