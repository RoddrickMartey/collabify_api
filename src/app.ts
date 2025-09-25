import express from "express";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middleware/errorHandler";
import adminRoutes from "./modules/user/admin.route";
import userRoutes from "./modules/user/user.route";
import projectRoutes from "./modules/project/project.route";
import { sanitizeMiddleware } from "./middleware/sanitize";
import helmet from "helmet";

const app = express();

// Middleware
app.use(helmet());
app.use(cors({ origin: "http://localhost:5173", credentials: true })); // adjust later for frontend
app.use(morgan("combined"));
app.use(express.json()); // parse JSON
app.use(express.urlencoded({ extended: true })); // parse form data
app.use(cookieParser());

// Default test route
app.get("/", (req, res) => {
  res.json({ message: "🚀 Welcome to Collabify API" });
});

// Sanitize inputs
// app.use(sanitizeMiddleware);

// Routes
app.use("/api/admin", adminRoutes);
app.use("/api/user", userRoutes);
app.use("/api/projects", projectRoutes);

// Error handling middleware
app.use(errorHandler);

export default app;
