// src/config/db.ts
import mongoose from "mongoose";
import { MONGO_URI } from "./env";

export async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI);
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error);
    throw error;
  }
}

export async function disconnectDB() {
  try {
    await mongoose.disconnect();
    console.log("🛑 MongoDB disconnected");
  } catch (error) {
    console.error("❌ Error during disconnection:", error);
  }
}
