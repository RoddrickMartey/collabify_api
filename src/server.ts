// src/server.ts
import app from "./app";
import { PORT } from "./config/env";
import { connectDB, disconnectDB } from "./config/db";

async function startServer() {
  try {
    // Connect to MongoDB
    await connectDB();
    console.log("✅ Database connected successfully");

    // Start Express server
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
}

startServer();

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("👋 Shutting down...");
  await disconnectDB();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("👋 Shutting down...");
  await disconnectDB();
  process.exit(0);
});
