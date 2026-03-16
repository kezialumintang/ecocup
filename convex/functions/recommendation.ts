import { queryGeneric } from "convex/server";
import { v } from "convex/values";

export default queryGeneric({
  args: { userId: v.string() },
  handler: async (ctx: { db: any }, args: { userId: string }) => {
    const now = Date.now();
    const weekAgo = now - 7 * 24 * 60 * 60 * 1000;

    const consumptions = await ctx.db
      .query("consumptions")
      .withIndex("consumptions_by_userId", (q: any) => q.eq("userId", args.userId))
      .collect();

    const recent = consumptions.filter((c: any) => c.timestamp >= weekAgo);

    const weeklyPlastic = recent.reduce((sum: number, item: any) => sum + item.plasticGrams, 0);
    const tumblerUsage = recent.filter((item: any) => item.usingTumbler).length;

    const rules: string[] = [];
    if (weeklyPlastic > 100) {
      rules.push("Gunakan tumbler untuk semua kopi di minggu ini untuk kurangi plastik.");
    }
    if (recent.length > 0 && tumblerUsage / recent.length < 0.5) {
      rules.push("Tingkatkan frekuensi penggunaan tumbler minimal 50% dari semua catatan.");
    }
    if (weeklyPlastic <= 50 && tumblerUsage >= 3) {
      rules.push("Bagus! Pertahankan gaya hidup bebas plastik.");
    }
    if (recent.length === 0) {
      rules.push("Tambah log minuman harian untuk dapat insight dan poin gamifikasi.");
    }

    return {
      plasticWeekly: weeklyPlastic,
      tumblerUsage,
      totalLogs: recent.length,
      recommendations: rules,
    };
  },
});
