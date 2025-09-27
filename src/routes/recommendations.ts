import { Router } from "express";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken";
import Recommendation from "../models/Recommendation";
import AuditLog from "../models/AuditLog";
import { getRecommendations } from "../services/ragService";

const router = Router();

// POST /api/v1/recommendations - Generate recommendation
router.post("/", verifyFirebaseToken, async (req, res) => {
  const { survey } = req.body;
  const { firebaseUid, userId } = req.user!;
  if (!survey || !userId) {
    return res.status(400).json({ error: "Survey and userId required" });
  }

  try {
    const recommendation = await getRecommendations(survey, userId);
    const savedRecommendation = new Recommendation(recommendation);
    await savedRecommendation.save();

    await new AuditLog({
      eventType: "ml_model_invoked",
      userId,
      firebaseUid,
      details: { survey, recommendationId: savedRecommendation._id },
      timestamp: new Date(),
    }).save();

    res.json(savedRecommendation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to generate recommendation" });
  }
});

// GET /api/v1/recommendations/:userId - List recommendations
router.get("/:userId", verifyFirebaseToken, async (req, res) => {
  const { userId } = req.params;
  if (req.user!.userId !== userId) {
    return res.status(403).json({ error: "Unauthorized" });
  }

  try {
    const recommendations = await Recommendation.find({ userId }).populate(
      "recommendedCards"
    );
    res.json(recommendations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch recommendations" });
  }
});

export default router;
