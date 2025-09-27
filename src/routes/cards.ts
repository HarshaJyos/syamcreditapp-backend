import { Router } from "express";
import CreditCard from "../models/CreditCard";

const router = Router();

// GET /api/v1/cards - List all cards
router.get("/", async (req, res) => {
  try {
    const cards = await CreditCard.find().populate("bankPartnerId");
    res.json(cards);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch cards" });
  }
});

// GET /api/v1/cards/:id - Get card details
router.get("/:id", async (req, res) => {
  try {
    const card = await CreditCard.findById(req.params.id).populate(
      "bankPartnerId"
    );
    if (!card) {
      return res.status(404).json({ error: "Card not found" });
    }
    res.json(card);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch card" });
  }
});

// GET /api/v1/cards/compare - Compare two cards
router.get("/compare", async (req, res) => {
  const { card1, card2 } = req.query;
  if (!card1 || !card2) {
    return res.status(400).json({ error: "Two card IDs required" });
  }

  try {
    const [card1Doc, card2Doc] = await Promise.all([
      CreditCard.findById(card1).populate("bankPartnerId"),
      CreditCard.findById(card2).populate("bankPartnerId"),
    ]);

    if (!card1Doc || !card2Doc) {
      return res.status(404).json({ error: "One or both cards not found" });
    }

    const differences = {
      annualFeeDiff: card1Doc.annualFee - card2Doc.annualFee,
      aprDiff: card1Doc.apr - card2Doc.apr,
      rewardsDiff: {
        cashback:
          (card1Doc.rewards.cashback || 0) - (card2Doc.rewards.cashback || 0),
        pointsMultiplier: {
          travel:
            (card1Doc.rewards.pointsMultiplier?.travel || 1) -
            (card2Doc.rewards.pointsMultiplier?.travel || 1),
          dining:
            (card1Doc.rewards.pointsMultiplier?.dining || 1) -
            (card2Doc.rewards.pointsMultiplier?.dining || 1),
          shopping:
            (card1Doc.rewards.pointsMultiplier?.shopping || 1) -
            (card2Doc.rewards.pointsMultiplier?.shopping || 1),
          groceries:
            (card1Doc.rewards.pointsMultiplier?.groceries || 1) -
            (card2Doc.rewards.pointsMultiplier?.groceries || 1),
          other:
            (card1Doc.rewards.pointsMultiplier?.other || 1) -
            (card2Doc.rewards.pointsMultiplier?.other || 1),
        },
        miles:
          card1Doc.rewards.miles === card2Doc.rewards.miles
            ? "Same"
            : card1Doc.rewards.miles
            ? "Card1 has miles"
            : "Card2 has miles",
      },
    };

    res.json({ card1: card1Doc, card2: card2Doc, differences });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to compare cards" });
  }
});

export default router;
