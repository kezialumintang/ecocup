import { v } from "convex/values";

export default {
  users: {
    id: v.id("users"),
    userId: v.string(),
    fullName: v.string(),
    email: v.string(),
    joinedAt: v.number(),
    totalPoints: v.number(),
    totalPlasticGrams: v.number(),
    totalCO2Grams: v.number(),
    currentLevel: v.string(),
  },
  consumptions: {
    id: v.id("consumptions"),
    userId: v.string(),
    timestamp: v.number(),
    amount: v.number(),
    usingTumbler: v.boolean(),
    plasticGrams: v.number(),
    co2Grams: v.number(),
    pointsEarned: v.number(),
    notes: v.nullable(v.string()),
  },
  targets: {
    id: v.id("targets"),
    userId: v.string(),
    weeklyPlasticGoal: v.number(),
    weeklyCO2Goal: v.number(),
    updatedAt: v.number(),
  },
  badges: {
    id: v.id("badges"),
    title: v.string(),
    description: v.string(),
    requiredPoints: v.number(),
    icon: v.string(),
  },
  user_badges: {
    id: v.id("user_badges"),
    userId: v.string(),
    badgeId: v.id("badges"),
    awardedAt: v.number(),
  },
};
