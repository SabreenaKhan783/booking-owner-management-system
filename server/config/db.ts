import mongoose from "mongoose";
import dns from "dns";

// Force Node.js to use Google's public DNS (supports SRV records)
try {
  dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);
} catch (e) {
  // Ignore DNS set error
}

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn("MONGODB_URI is not defined in environment variables");
    return;
  }
  try {
    await mongoose.connect(uri);
    console.log("MongoDB connected successfully");
  } catch (error: any) {
    console.error("MongoDB connection failed:", error.message || error);
    console.warn("Server will continue running. Frontend mock data layer will handle queries.");
  }
};

export default connectDB;
