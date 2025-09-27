import { Router } from "express";
import Customer from "../models/Customer";
import AuditLog from "../models/AuditLog";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken";
import { ICustomer } from "../../shared/types"; // Ensure shared types are imported

const router = Router();

// Extend Express Request type to include 'user'
declare global {
  namespace Express {
    interface Request {
      user?: {
        firebaseUid: string;
        email?: string;
        name?: string;
        [key: string]: any;
      };
    }
  }
}

// POST /api/v1/auth/register - Register Firebase user to MongoDB (Email or Google)
router.post("/register", verifyFirebaseToken, async (req, res) => {
  const { firebaseUid, email, firstName, lastName } = req.body as {
    firebaseUid: string;
    email: string;
    firstName: string;
    lastName: string;
  };

  if (!firebaseUid || !email || !firstName || !lastName) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: "Invalid email format" });
  }

  try {
    const existingCustomer = await Customer.findOne({ firebaseUid });
    if (existingCustomer) {
      return res.status(400).json({ error: "User already exists" });
    }

    const customer = new Customer({
      firebaseUid,
      email,
      firstName,
      lastName,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as ICustomer);
    await customer.save();

    await new AuditLog({
      eventType: "user_register_firebase",
      firebaseUid,
      userId: customer._id,
      details: { email, firstName, lastName },
      timestamp: new Date(),
    }).save();

    res.status(201).json(customer);
  } catch (error: any) {
    console.error("Registration error:", error.message);
    res.status(500).json({ error: "Failed to register user" });
  }
});

// POST /api/v1/auth/sync - Update lastLogin or auto-register Google Sign-In user
router.post("/sync", verifyFirebaseToken, async (req, res) => {
  const { firebaseUid, email, name } = req.user!;

  if (!firebaseUid || !email) {
    return res.status(400).json({ error: "Missing firebaseUid or email" });
  }

  try {
    let customer = await Customer.findOne({ firebaseUid });
    if (!customer) {
      // Auto-register Google Sign-In user
      const [firstName, ...lastNameParts] = (name || email.split("@")[0]).split(
        " "
      );
      customer = new Customer({
        firebaseUid,
        email,
        firstName,
        lastName: lastNameParts.join(" ") || "User",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as ICustomer);
      await customer.save();

      await new AuditLog({
        eventType: "user_register_google",
        firebaseUid,
        userId: customer._id,
        details: {
          email,
          firstName,
          lastName: lastNameParts.join(" ") || "User",
        },
        timestamp: new Date(),
      }).save();
    } else {
      customer = await Customer.findOneAndUpdate(
        { firebaseUid },
        { lastLogin: new Date(), updatedAt: new Date() },
        { new: true }
      );
      await new AuditLog({
        eventType: "user_login_firebase",
        firebaseUid,
        userId: customer!._id,
        timestamp: new Date(),
      }).save();
    }

    res.json(customer);
  } catch (error: any) {
    console.error("Sync error:", error.message);
    res.status(500).json({ error: "Failed to sync user" });
  }
});

// GET /api/v1/auth/verify - Test token
router.get("/verify", verifyFirebaseToken, (req, res) => {
  res.json({ valid: true, firebaseUid: req.user!.firebaseUid });
});

export default router;
