import { Schema, model, Document, Types } from "mongoose";
import { IBankPartner } from "../../shared/types";

const BankPartnerSchema = new Schema<IBankPartner>({
  name: { type: String, required: true },
  description: String,
  logoUrl: String,
  website: String,
  contactEmail: String,
  apiEndpoint: String,
  apiKey: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export default model<IBankPartner>("BankPartner", BankPartnerSchema);
