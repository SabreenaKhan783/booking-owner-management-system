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
 * Uploads a file Buffer to Cloudinary.
 * @param {Buffer} fileBuffer Buffer of the image file from multer
 * @param {string} folder Target folder in Cloudinary storage
 * @returns {Promise<{ url: string, publicId: string }>} Secure URL and public ID
 */
export const uploadToCloudinary = (
  fileBuffer,
  folder = process.env.CLOUDINARY_FOLDER || "restaurants-images"
) => {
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
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );

    uploadStream.end(fileBuffer);
  });
};

/**
 * Deletes an asset from Cloudinary by public_id.
 * Best-effort: logs and resolves even on failure so callers are not blocked.
 */
export const destroyImage = async (publicId) => {
  if (!publicId || typeof publicId !== "string") return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Cloudinary destroy failed:", publicId, error.message);
  }
};

/**
 * Extracts the Cloudinary public_id (without extension) from a stored URL.
 * e.g. https://res.cloudinary.com/x/image/upload/v123/folder/name.png
 *   -> "folder/name"
 */
export const publicIdFromUrl = (url) => {
  if (typeof url !== "string" || !url.includes("/upload/")) return null;
  const afterUpload = url.split("/upload/")[1] || "";
  const segments = afterUpload.split("/").filter(Boolean);
  // Drop the version segment (v1234567890) if present.
  if (segments[0] && /^v\d+$/.test(segments[0])) segments.shift();
  const last = segments.pop();
  if (last) segments.push(last.replace(/\.[^.]+$/, ""));
  return segments.length ? segments.join("/") : null;
};

export default cloudinary;
