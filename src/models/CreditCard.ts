import { Schema, model, Document, Types } from "mongoose";
import { ICreditCard } from "../../shared/types";

const CreditCardSchema = new Schema<ICreditCard>({
  name: { type: String, required: true },
  bankPartnerId: {
    type: Schema.Types.ObjectId,
    ref: "BankPartner",
    required: true,
  },
  description: { type: String, required: true },
  annualFee: { type: Number, required: true },
  rewards: {
    cashback: Number,
    pointsMultiplier: {
      travel: { type: Number, default: 1 },
      dining: { type: Number, default: 1 },
      shopping: { type: Number, default: 1 },
      groceries: { type: Number, default: 1 },
      other: { type: Number, default: 1 },
    },
    miles: Boolean,
  },
  apr: { type: Number, required: true },
  introOffer: String,
  creditScoreRequired: { type: Number, required: true },
  imageUrl: String,
  applyUrl: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export default model<ICreditCard>("CreditCard", CreditCardSchema);
