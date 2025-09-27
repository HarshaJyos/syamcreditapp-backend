import { Schema, model, Document, Types } from "mongoose";
import { INotification, NotificationType } from "../../shared/types";

const NotificationSchema = new Schema<INotification>({
  userId: { type: Schema.Types.ObjectId, ref: "Customer", required: true },
  type: { type: String, enum: Object.values(NotificationType), required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false },
  sentAt: { type: Date, default: Date.now },
  metadata: Schema.Types.Mixed,
});

export default model<INotification>("Notification", NotificationSchema);
