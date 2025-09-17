import express from "express";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";

const app = express();

// Middleware
app.use(cors({ origin: "http://localhost:5173", credentials: true })); // adjust later for frontend
app.use(morgan("dev"));
app.use(express.json()); // parse JSON
app.use(express.urlencoded({ extended: true })); // parse form data
app.use(cookieParser());

// Default test route
app.get("/", (req, res) => {
  res.json({ message: "🚀 Welcome to Collabify API" });
});

export default app;
