import { Router } from "express";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken";
import CardApplication from "../models/CardApplication";
import AuditLog from "../models/AuditLog";
import CreditCard from "../models/CreditCard";

const router = Router();

// POST /api/v1/applications - Submit application
router.post("/", verifyFirebaseToken, async (req, res) => {
  const { cardId, details } = req.body;
  const { userId, firebaseUid } = req.user!;
  if (!cardId || !userId) {
    return res.status(400).json({ error: "cardId and userId required" });
  }

  try {
    const card = await CreditCard.findById(cardId);
    if (!card) {
      return res.status(404).json({ error: "Card not found" });
    }

    const application = new CardApplication({
      userId,
      cardId,
      details,
      metadata: {
        /* Could integrate bank API here */
      },
    });
    await application.save();

    await new AuditLog({
      eventType: "user_apply_card",
      userId,
      firebaseUid,
      targetId: cardId,
      details: { applicationId: application._id },
      timestamp: new Date(),
    }).save();

    res.status(201).json(application);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to submit application" });
  }
});

// GET /api/v1/applications/:userId - List user's applications
router.get("/:userId", verifyFirebaseToken, async (req, res) => {
  const { userId } = req.params;
  if (req.user!.userId !== userId) {
    return res.status(403).json({ error: "Unauthorized" });
  }

  try {
    const applications = await CardApplication.find({ userId }).populate(
      "cardId"
    );
    res.json(applications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch applications" });
  }
});

// GET /api/v1/applications/:id - Get application details
router.get("/:id", verifyFirebaseToken, async (req, res) => {
  const { id } = req.params;
  try {
    const application = await CardApplication.findById(id).populate("cardId");
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }
    if (req.user!.userId !== application.userId.toString()) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    res.json(application);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch application" });
  }
});

// PUT /api/v1/applications/:id - Update status (e.g., webhook)
router.put("/:id", async (req, res) => {
  // Not protected for webhook use; add security if needed
  const { id } = req.params;
  const { status, bankReferenceId } = req.body;
  try {
    const application = await CardApplication.findByIdAndUpdate(
      id,
      { status, bankReferenceId, lastUpdated: new Date() },
      { new: true }
    );
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }

    await new AuditLog({
      eventType: "card_application_status_updated",
      userId: application.userId,
      targetId: id,
      details: { newStatus: status },
      timestamp: new Date(),
    }).save();

    res.json(application);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update application" });
  }
});

export default router;
