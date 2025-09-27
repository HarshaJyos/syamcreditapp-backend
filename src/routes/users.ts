import { Router } from "express";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken";
import Customer from "../models/Customer";
import AuditLog from "../models/AuditLog";

const router = Router();

// GET /api/v1/users/:id - Get user profile
router.get("/:id", verifyFirebaseToken, async (req, res) => {
  const { id } = req.params;
  if (req.user!.userId !== id) {
    return res.status(403).json({ error: "Unauthorized" });
  }

  try {
    const customer = await Customer.findById(id);
    if (!customer) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(customer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch user" });
  }
});

// PUT /api/v1/users/:id - Update profile
router.put("/:id", verifyFirebaseToken, async (req, res) => {
  const { id } = req.params;
  const { firstName, lastName, phoneNumber, dateOfBirth } = req.body;
  if (req.user!.userId !== id) {
    return res.status(403).json({ error: "Unauthorized" });
  }

  try {
    const customer = await Customer.findByIdAndUpdate(
      id,
      { firstName, lastName, phoneNumber, dateOfBirth, updatedAt: new Date() },
      { new: true }
    );
    if (!customer) {
      return res.status(404).json({ error: "User not found" });
    }

    await new AuditLog({
      eventType: "user_update_profile",
      userId: id,
      firebaseUid: req.user!.firebaseUid,
      details: { firstName, lastName, phoneNumber, dateOfBirth },
      timestamp: new Date(),
    }).save();

    res.json(customer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update user" });
  }
});

// POST /api/v1/users/:id/survey - Submit survey
router.post("/:id/survey", verifyFirebaseToken, async (req, res) => {
  const { id } = req.params;
  const survey = req.body;
  if (req.user!.userId !== id) {
    return res.status(403).json({ error: "Unauthorized" });
  }

  if (!survey.annualIncome || !survey.creditScore) {
    return res.status(400).json({ error: "Incomplete survey data" });
  }

  try {
    const customer = await Customer.findByIdAndUpdate(
      id,
      { survey: { ...survey, submittedAt: new Date() }, updatedAt: new Date() },
      { new: true }
    );
    if (!customer) {
      return res.status(404).json({ error: "User not found" });
    }

    await new AuditLog({
      eventType: "user_submit_survey",
      userId: id,
      firebaseUid: req.user!.firebaseUid,
      details: survey,
      timestamp: new Date(),
    }).save();

    res.json(customer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to submit survey" });
  }
});

// PUT /api/v1/users/:id/preferences - Update notification preferences
router.put("/:id/preferences", verifyFirebaseToken, async (req, res) => {
  const { id } = req.params;
  const { notificationPreferences } = req.body;
  if (req.user!.userId !== id) {
    return res.status(403).json({ error: "Unauthorized" });
  }

  try {
    const customer = await Customer.findByIdAndUpdate(
      id,
      { preferences: { notificationPreferences }, updatedAt: new Date() },
      { new: true }
    );
    if (!customer) {
      return res.status(404).json({ error: "User not found" });
    }

    await new AuditLog({
      eventType: "user_change_preferences",
      userId: id,
      firebaseUid: req.user!.firebaseUid,
      details: { notificationPreferences },
      timestamp: new Date(),
    }).save();

    res.json(customer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update preferences" });
  }
});

export default router;
