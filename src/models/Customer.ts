import { Schema, model, Document, Types } from "mongoose";
import { ICustomer, ISurvey } from "../../shared/types";

const SurveySchema = new Schema<ISurvey>({
  annualIncome: { type: Number, required: true },
  creditScore: { type: Number, required: true },
  spendingHabits: {
    travel: { type: Number, default: 0 },
    dining: { type: Number, default: 0 },
    shopping: { type: Number, default: 0 },
    groceries: { type: Number, default: 0 },
    other: { type: Number, default: 0 },
  },
  preferredRewards: { type: [String], default: [] },
  currentCards: { type: [String], default: [] },
  submittedAt: { type: Date, default: Date.now },
});

const CustomerSchema = new Schema<ICustomer>({
  firebaseUid: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  phoneNumber: String,
  dateOfBirth: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  lastLogin: Date,
  survey: SurveySchema,
  preferences: {
    notificationPreferences: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      sms: { type: Boolean, default: false },
    },
  },
});

export default model<ICustomer>("Customer", CustomerSchema);
