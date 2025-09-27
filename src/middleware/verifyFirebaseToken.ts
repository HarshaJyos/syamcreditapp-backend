import { Request, Response, NextFunction } from "express";
import admin from "firebase-admin";
import { ICustomer } from "../../shared/types";
import Customer from "../models/Customer";

interface AuthRequest extends Request {
  user?: {
    firebaseUid: string;
    userId?: string;
    email?: string;
    name?: string;
  };
}

export const verifyFirebaseToken = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const token = req.headers.authorization?.split("Bearer ")[1];
  if (!token) {
    return res.status(401).json({ error: "No token provided" });
  }

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = {
      firebaseUid: decodedToken.uid,
      email: decodedToken.email,
      name: decodedToken.name,
    };

    const customer = (await Customer.findOne({
      firebaseUid: decodedToken.uid,
    })) as ICustomer | null;
    if (customer?._id) {
      req.user.userId = customer._id.toString();
    }

    next();
  } catch (error: any) {
    console.error("Firebase token verification error:", error.message);
    res.status(401).json({ error: "Invalid or expired token" });
  }
};
