import { queryGeneric } from "convex/server";
import { v } from "convex/values";

const PLASTIC_PER_CUP_GRAMS = 10;
const CO2_PER_PLASTIC_GRAM = 6;

export function calculateImpact(amount: number, usingTumbler: boolean) {
  if (amount <= 0 || Number.isNaN(amount)) {
    throw new Error("Jumlah tidak valid");
  }
  const plasticGrams = usingTumbler ? 0 : amount * PLASTIC_PER_CUP_GRAMS;
  const co2Grams = plasticGrams * CO2_PER_PLASTIC_GRAM;
  return { plasticGrams, co2Grams };
}

export default queryGeneric({
  args: { amount: v.number(), usingTumbler: v.boolean() },
  handler: async (_ctx: any, args: { amount: number; usingTumbler: boolean }) =>
    calculateImpact(args.amount, args.usingTumbler),
});
