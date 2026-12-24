import path from "path";
import multer from "multer";
import { createHttpError } from "../utils/validation.js";

const memoryStorage = multer.memoryStorage();

// PDF upload for study notes (max 10 MB)
export const uploadExamPdf = multer({
  storage: memoryStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    if (file.mimetype === "application/pdf" && ext === ".pdf") {
      return cb(null, true);
    }
    return cb(createHttpError(400, "Only PDF files are allowed"));
  },
});

// Image upload for blogs (max 5 MB)
export const uploadBlogImage = multer({
  storage: memoryStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (allowed.includes(file.mimetype)) {
      return cb(null, true);
    }
    return cb(createHttpError(400, "Only JPEG, PNG, or WEBP images are allowed"));
  },
});

// Excel upload for bulk questions (max 10 MB)
export const uploadQuestionsExcel = multer({
  storage: memoryStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    if (ext === ".xlsx" || ext === ".xls") {
      return cb(null, true);
    }
    return cb(createHttpError(400, "Only .xlsx or .xls Excel files are allowed"));
  },
});
