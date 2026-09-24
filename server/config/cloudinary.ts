import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary using CLOUDINARY_URL or individual credentials
if (process.env.CLOUDINARY_URL) {
  cloudinary.config();
} else {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

/**
 * Uploads a file Buffer to Cloudinary and returns the secure Cloudinary image URL.
 * @param fileBuffer Buffer of the image file from multer
 * @param folder Target folder in Cloudinary storage (default: "QuickDine")
 * @returns Promise<string> Secure URL of the uploaded image to be stored in MongoDB
 */
export const uploadToCloudinary = (
  fileBuffer: Buffer,
  folder: string = "QuickDine"
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (error) {
          console.error("Cloudinary upload error:", error);
          return reject(error);
        }
        if (!result || !result.secure_url) {
          return reject(new Error("Cloudinary upload failed: secure_url missing"));
        }
        resolve(result.secure_url);
      }
    );

    uploadStream.end(fileBuffer);
  });
};

export default cloudinary;
