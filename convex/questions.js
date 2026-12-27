import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const listBySubject = query({
  args: { subjectId: v.id("subjects") },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("questions")
      .withIndex("by_subject", (q) => q.eq("subjectId", args.subjectId))
      .order("asc")
      .collect();

    return rows.map((q) => ({
      _id: q._id,
      id: q.questionNumber,
      text: q.text,
      options: q.options,
      correctAnswers: q.correctAnswers,
      explanation: q.explanation ?? "",
    }));
  },
});

export const create = mutation({
  args: {
    subjectId: v.id("subjects"),
    text: v.string(),
    options: v.array(v.string()),
    correctAnswers: v.array(v.string()),
    explanation: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("questions")
      .withIndex("by_subject", (q) => q.eq("subjectId", args.subjectId))
      .collect();

    const maxNum = existing.reduce((max, q) => Math.max(max, q.questionNumber ?? 0), 0);

    return await ctx.db.insert("questions", {
      subjectId: args.subjectId,
      questionNumber: maxNum + 1,
      text: args.text.trim(),
      options: args.options,
      correctAnswers: args.correctAnswers,
      explanation: args.explanation?.trim() ?? "",
    });
  },
});

export const update = mutation({
  args: {
    questionId: v.id("questions"),
    text: v.string(),
    options: v.array(v.string()),
    correctAnswers: v.array(v.string()),
    explanation: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.questionId, {
      text: args.text.trim(),
      options: args.options,
      correctAnswers: args.correctAnswers,
      explanation: args.explanation?.trim() ?? "",
    });
    return args.questionId;
  },
});

export const remove = mutation({
  args: {
    questionId: v.id("questions"),
  },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.questionId);
    return args.questionId;
  },
});
