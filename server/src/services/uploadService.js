import { uploadToCloudinary } from "../config/cloudinary.js";

export const CLOUDINARY_FOLDER =
  process.env.CLOUDINARY_FOLDER || "restaurants-images";

/**
 * Upload a buffer to Cloudinary.
 * @returns {Promise<{ url: string, publicId: string }>}
 */
export const uploadImage = async (
  fileBuffer,
  { folder = CLOUDINARY_FOLDER } = {}
) => {
  return uploadToCloudinary(fileBuffer, folder);
};
