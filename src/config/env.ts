import dotenv from "dotenv";
dotenv.config();

export const MONGO_URI = process.env.MONGO_URI!;
export const PORT = process.env.PORT || 5000;
export const JWT_SECRET = process.env.JWT_SECRET!;
export const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";
export const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME!;
export const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY!;
export const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET!;
