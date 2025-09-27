// Your provided interfaces (unchanged)
import { Types } from "mongoose";

export enum NotificationType {
  Recommendation = "recommendation",
  Update = "update",
  Promotion = "promotion",
  Alert = "alert",
  System = "system",
}

export enum CardApplicationStatus {
  Submitted = "submitted",
  UnderReview = "under_review",
  Approved = "approved",
  Rejected = "rejected",
  MoreInfoNeeded = "more_info_needed",
}

export interface ICustomer {
  _id?: Types.ObjectId;
  firebaseUid: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  dateOfBirth?: Date;
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
  survey?: ISurvey;
  preferences?: {
    notificationPreferences: {
      email: boolean;
      push: boolean;
      sms: boolean;
    };
  };
}

export interface ISurvey {
  annualIncome: number;
  creditScore: number;
  spendingHabits: {
    travel: number;
    dining: number;
    shopping: number;
    groceries: number;
    other: number;
  };
  preferredRewards: string[];
  currentCards: string[];
  submittedAt: Date;
}

export interface IBankPartner {
  _id?: Types.ObjectId;
  name: string;
  description?: string;
  logoUrl?: string;
  website?: string;
  contactEmail?: string;
  apiEndpoint?: string;
  apiKey?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICreditCard {
  _id?: Types.ObjectId;
  name: string;
  bankPartnerId: Types.ObjectId;
  description: string;
  annualFee: number;
  rewards: {
    cashback?: number;
    pointsMultiplier?: {
      travel: number;
      dining: number;
      shopping: number;
      groceries: number;
      other: number;
    };
    miles?: boolean;
  };
  apr: number;
  introOffer?: string;
  creditScoreRequired: number;
  imageUrl?: string;
  applyUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICardApplication {
  _id?: Types.ObjectId;
  userId: Types.ObjectId;
  cardId: Types.ObjectId;
  applicationDate: Date;
  status: CardApplicationStatus;
  bankReferenceId?: string;
  lastUpdated: Date;
  details?: any;
  metadata?: any;
}

export interface INotification {
  _id?: Types.ObjectId;
  userId: Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  sentAt: Date;
  metadata?: any;
}

export interface IRecommendation {
  _id?: Types.ObjectId;
  userId: Types.ObjectId;
  recommendedCards: Types.ObjectId[];
  score: number;
  generatedAt: Date;
  viewedAt?: Date;
  metadata?: any;
}

export interface IAuditLog {
  _id?: Types.ObjectId;
  eventType:
    | "user_register_firebase"
    | "user_login_firebase"
    | "user_logout_firebase"
    | "user_update_profile"
    | "user_submit_survey"
    | "user_view_recommendation"
    | "user_apply_card"
    | "card_application_status_updated"
    | "user_change_preferences"
    | "notification_sent"
    | "notification_read"
    | "ml_model_invoked"
    | "error_occurred"
    | "firebase_email_change"
    | "firebase_phone_change"
    | "firebase_password_change"
    | "api_call"
    | "bank_api_integration"
    | "other";
  userId?: Types.ObjectId;
  firebaseUid?: string;
  targetId?: Types.ObjectId;
  ipAddress?: string;
  userAgent?: string;
  details: any;
  timestamp: Date;
}
