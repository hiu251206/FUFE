import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("examHistory")
      .withIndex("by_created")
      .order("desc")
      .take(200);
  },
});

export const record = mutation({
  args: {
    subjectId: v.id("subjects"),
    subjectName: v.string(),
    mode: v.string(),
    correctCount: v.number(),
    totalCount: v.number(),
    durationSeconds: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("examHistory", {
      subjectId: args.subjectId,
      subjectName: args.subjectName,
      mode: args.mode,
      correctCount: args.correctCount,
      totalCount: args.totalCount,
      durationSeconds: args.durationSeconds,
      createdAt: Date.now(),
    });
  },
});

export const clearAll = mutation({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("examHistory").collect();
    for (const row of rows) {
      await ctx.db.delete(row._id);
    }
    return { deleted: rows.length };
  },
});
