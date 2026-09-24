import express, { Request, Response } from "express";
import upload from "../config/multer.js";
import cloudinary from "../config/cloudinary.js";

const imagesRouter = express.Router();

imagesRouter.post(
  "/upload",
  upload.single("image"),
  async (req: Request, res: Response) => {
    try {
      const file = req.file;

      if (!file) {
        return res.status(400).json({
          success: false,
          message: "Image select",
        });
      }

      const result = await new Promise<{
        secure_url: string;
        public_id: string;
      }>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: "restaurant-images",
          },
          (error, uploadResult) => {
            if (error) {
              reject(error);
              return;
            }

            if (!uploadResult) {
              reject(new Error("Cloudinary upload failed"));
              return;
            }

            resolve({
              secure_url: uploadResult.secure_url,
              public_id: uploadResult.public_id,
            });
          }
        );

        stream.end(file.buffer);
      });

      return res.status(200).json({
        success: true,
        message: "Image successfully uploaded",
        imageUrl: result.secure_url,
        publicId: result.public_id,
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
