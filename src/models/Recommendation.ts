import { Schema, model, Document, Types } from "mongoose";
import { IRecommendation } from "../../shared/types";

const RecommendationSchema = new Schema<IRecommendation>({
  userId: { type: Schema.Types.ObjectId, ref: "Customer", required: true },
  recommendedCards: [{ type: Schema.Types.ObjectId, ref: "CreditCard" }],
  score: { type: Number, required: true },
  generatedAt: { type: Date, default: Date.now },
  viewedAt: Date,
  metadata: Schema.Types.Mixed,
});

export default model<IRecommendation>("Recommendation", RecommendationSchema);
