import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import admin from "firebase-admin";
import authRoutes from "./routes/auth";
import userRoutes from "./routes/users";
import recommendationRoutes from "./routes/recommendations";
import cardRoutes from "./routes/cards";
import applicationRoutes from "./routes/applications";
import notificationRoutes from "./routes/notifications";
import serviceAccount from "../config/firebase-credentials.json";

// Load environment variables
dotenv.config();

const MONGO_URI = process.env.MONGO_URI;
const PORT = process.env.PORT || 5000;

if (!MONGO_URI) {
  console.error("MONGO_URI is not defined in .env");
  process.exit(1);
}

// Initialize Firebase Admin
try {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
  });
  console.log("Firebase initialized successfully");
} catch (error) {
  console.error("Firebase initialization error:", error);
  process.exit(1);
}

// Connect to MongoDB
mongoose
  .connect(MONGO_URI, { dbName: "creditcard_app" })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

// Initialize Express
const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/recommendations", recommendationRoutes);
app.use("/api/v1/cards", cardRoutes);
app.use("/api/v1/applications", applicationRoutes);
app.use("/api/v1/notifications", notificationRoutes);

// Error handling middleware
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error("Server error:", {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });
  res.status(500).json({ error: "Something went wrong!" });
});

// Start server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
