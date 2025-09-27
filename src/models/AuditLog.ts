import { Schema, model, Document, Types } from "mongoose";
import { IAuditLog } from "../../shared/types";

const AuditLogSchema = new Schema<IAuditLog>({
  eventType: { type: String, required: true },
  userId: { type: Schema.Types.ObjectId, ref: "Customer" },
  firebaseUid: String,
  targetId: Schema.Types.ObjectId,
  ipAddress: String,
  userAgent: String,
  details: Schema.Types.Mixed,
  timestamp: { type: Date, default: Date.now },
});

export default model<IAuditLog>("AuditLog", AuditLogSchema);
