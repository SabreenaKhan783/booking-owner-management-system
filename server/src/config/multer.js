import multer from "multer";

const storage = multer.memoryStorage();

// Server-side uploads are images only, max 2 MB (spec requirement).
const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      const err = new Error("Only image files are allowed");
      err.status = 400;
      cb(err);
    }
  },
});

export default upload;
