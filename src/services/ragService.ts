import axios from "axios";
import { ISurvey, IRecommendation } from "../../shared/types";
import CreditCard from "../models/CreditCard";
import { Types } from "mongoose";

// Mock RAG response for now
export const getRecommendations = async (
  survey: ISurvey,
  userId: string
): Promise<IRecommendation> => {
  // Mock: Return random cards with scores
  const cards = await CreditCard.find().limit(3); // Get 3 random cards
  const recommendedCards = cards.map((card) => ({
    cardId: card._id,
    score: Math.random() * 100, // Mock score
  }));

  return {
    userId: new Types.ObjectId(userId),
    recommendedCards: recommendedCards.map((r) => r.cardId),
    score:
      recommendedCards.reduce((sum, r) => sum + r.score, 0) /
      recommendedCards.length,
    generatedAt: new Date(),
    metadata: { mock: true },
  };

  // Real implementation (uncomment when RAG endpoint is ready):
  /*
  try {
    const response = await axios.post(
      process.env.RAG_API_URL || "",
      { survey, userId },
      { headers: { Authorization: `Bearer ${process.env.RAG_API_KEY}` } }
    );
    return response.data as IRecommendation;
  } catch (error) {
    throw new Error("Failed to fetch recommendations from RAG server");
  }
  */
};
