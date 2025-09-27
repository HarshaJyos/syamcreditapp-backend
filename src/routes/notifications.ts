import { Router } from "express";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken";
import Notification from "../models/Notification";
import AuditLog from "../models/AuditLog";

const router = Router();

// GET /api/v1/notifications/:userId - List user's notifications
router.get("/:userId", verifyFirebaseToken, async (req, res) => {
  const { userId } = req.params;
  if (req.user!.userId !== userId) {
    return res.status(403).json({ error: "Unauthorized" });
  }

  try {
    const notifications = await Notification.find({ userId }).sort({
      sentAt: -1,
    });
    res.json(notifications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
});

// POST /api/v1/notifications - Send notification (system/admin use; protect if needed)
router.post("/", async (req, res) => {
  const { userId, type, title, message, metadata } = req.body;
  if (!userId || !type || !title || !message) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const notification = new Notification({
      userId,
      type,
      title,
      message,
      metadata,
    });
    await notification.save();

    await new AuditLog({
      eventType: "notification_sent",
      userId,
      targetId: notification._id,
      details: { type, title },
      timestamp: new Date(),
    }).save();

    // TODO: Integrate Expo push here if needed (e.g., send to user's device token)
    res.status(201).json(notification);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to send notification" });
  }
});

// PUT /api/v1/notifications/:id - Mark as read
router.put("/:id", verifyFirebaseToken, async (req, res) => {
  const { id } = req.params;
  const { isRead } = req.body;
  try {
    const notification = await Notification.findById(id);
    if (!notification) {
      return res.status(404).json({ error: "Notification not found" });
    }
    if (req.user!.userId !== notification.userId.toString()) {
      return res.status(403).json({ error: "Unauthorized" });
    }

    notification.isRead = isRead ?? true;
    await notification.save();

    await new AuditLog({
      eventType: "notification_read",
      userId: notification.userId,
      targetId: id,
      timestamp: new Date(),
    }).save();

    res.json(notification);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update notification" });
  }
});

export default router;
