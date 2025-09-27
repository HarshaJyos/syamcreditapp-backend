import { Schema, model, Document, Types } from "mongoose";
import { ICardApplication, CardApplicationStatus } from "../../shared/types";

const CardApplicationSchema = new Schema<ICardApplication>({
  userId: { type: Schema.Types.ObjectId, ref: "Customer", required: true },
  cardId: { type: Schema.Types.ObjectId, ref: "CreditCard", required: true },
  applicationDate: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: Object.values(CardApplicationStatus),
    default: CardApplicationStatus.Submitted,
  },
  bankReferenceId: String,
  lastUpdated: { type: Date, default: Date.now },
  details: Schema.Types.Mixed,
  metadata: Schema.Types.Mixed,
});

export default model<ICardApplication>(
  "CardApplication",
  CardApplicationSchema
);
