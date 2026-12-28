import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const upsertSubject = mutation({
  args: {
    slug: v.string(),
    name: v.string(),
    order: v.number(),
    examQuestionCount: v.optional(v.number()),
    examDurationMinutes: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("subjects")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();

    if (existing) {
      return existing._id;
    }

    return await ctx.db.insert("subjects", {
      slug: args.slug,
      name: args.name,
      order: args.order,
      examQuestionCount: args.examQuestionCount ?? 60,
      examDurationMinutes: args.examDurationMinutes ?? args.examQuestionCount ?? 60,
    });
  },
});

export const seedQuestionsForSubject = mutation({
  args: {
    subjectId: v.id("subjects"),
    questions: v.array(
      v.object({
        id: v.number(),
        text: v.string(),
        options: v.array(v.string()),
        correctAnswers: v.array(v.string()),
        explanation: v.optional(v.string()),
      })
    ),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("questions")
      .withIndex("by_subject", (q) => q.eq("subjectId", args.subjectId))
      .first();

    if (existing) {
      return { inserted: 0, skipped: true };
    }

    for (const q of args.questions) {
      await ctx.db.insert("questions", {
        subjectId: args.subjectId,
        questionNumber: q.id,
        text: q.text,
        options: q.options,
        correctAnswers: q.correctAnswers,
        explanation: q.explanation ?? "",
      });
    }

    return { inserted: args.questions.length, skipped: false };
  },
});
