import { mutationGeneric } from "convex/server";
import { v } from "convex/values";

const LEVELS = [
  { name: "Eco Beginner", minPoints: 0 },
  { name: "Supporter", minPoints: 500 },
  { name: "Hero", minPoints: 1200 },
];

export async function checkBadgesImpl(ctx: { db: any }, userId: string) {
  const user = await ctx.db
    .query("users")
    .withIndex("users_by_userId", (q: any) => q.eq("userId", userId))
    .unique();

  if (!user) {
    throw new Error("User tidak ditemukan");
  }

  const targetLevel = LEVELS.slice().reverse().find((level) => user.totalPoints >= level.minPoints);
  if (targetLevel && user.currentLevel !== targetLevel.name) {
    await ctx.db.patch(user._id, { currentLevel: targetLevel.name });
  }

  const allBadges = await ctx.db.query("badges").collect();
  const existingUserBadges = await ctx.db
    .query("user_badges")
    .withIndex("user_badges_by_userId", (q: any) => q.eq("userId", userId))
    .collect();

  const ownedBadgeIds = new Set(existingUserBadges.map((item: any) => item.badgeId.toString()));

  for (const badge of allBadges) {
    if (!ownedBadgeIds.has(badge._id.toString()) && user.totalPoints >= badge.requiredPoints) {
      await ctx.db.insert("user_badges", {
        userId,
        badgeId: badge._id,
        awardedAt: Date.now(),
      });
    }
  }

  return { success: true };
}

export default mutationGeneric({
  args: { userId: v.string() },
  handler: async (ctx: { db: any }, args: { userId: string }) => {
    return await checkBadgesImpl(ctx, args.userId);
  },
});
