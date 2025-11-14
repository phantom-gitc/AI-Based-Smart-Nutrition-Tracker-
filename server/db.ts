import mongoose from "mongoose";
import { setMongoDBStatus } from "./storage/index";

const MONGODB_URI = process.env.MONGODB_URI;

export async function connectDB() {
  if (!MONGODB_URI) {
    console.warn("⚠️  MONGODB_URI not set. Using in-memory storage fallback.");
    console.warn("⚠️  Data will not persist between restarts.");
    console.warn("⚠️  Set MONGODB_URI environment variable to use MongoDB Atlas.");
    setMongoDBStatus(false);
    return;
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB");
    setMongoDBStatus(true);
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    console.warn("⚠️  Continuing with in-memory fallback. Data will not persist.");
    setMongoDBStatus(false);
  }
}

mongoose.connection.on("disconnected", () => {
  console.log("MongoDB disconnected");
});

mongoose.connection.on("error", (err) => {
  console.error("MongoDB error:", err);
});
