import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { requireAuth, requireAdmin } from "./lib/authHelpers";

export const listBySubject = query({
  args: { subjectId: v.id("subjects") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    const rows = await ctx.db
      .query("questions")
      .withIndex("by_subject", (q) => q.eq("subjectId", args.subjectId))
      .order("asc")
      .collect();

    const progressMap = new Map();
    if (userId) {
      const progressRows = await ctx.db
        .query("userQuestionProgress")
        .withIndex("by_user_subject", (q) =>
          q.eq("userId", userId).eq("subjectId", args.subjectId)
        )
        .collect();
      for (const p of progressRows) {
        progressMap.set(p.questionId, p);
      }
    }

    return rows.map((q) => {
      const progress = progressMap.get(q._id);
      return {
        _id: q._id,
        id: q.questionNumber,
        text: q.text,
        options: q.options,
        correctAnswers: q.correctAnswers,
        explanation: q.explanation ?? "",
        isBookmarked: progress ? !!progress.isBookmarked : false,
        isWrong: progress ? !!progress.isWrong : false,
      };
    });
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
    await requireAdmin(ctx);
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
    await requireAdmin(ctx);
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
    await requireAdmin(ctx);
    await ctx.db.delete(args.questionId);
    return args.questionId;
  },
});

export const toggleBookmark = mutation({
  args: {
    questionId: v.id("questions"),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireAuth(ctx);
    const question = await ctx.db.get(args.questionId);
    if (!question) throw new Error("Không tìm thấy câu hỏi.");

    const existing = await ctx.db
      .query("userQuestionProgress")
      .withIndex("by_user_question", (q) =>
        q.eq("userId", userId).eq("questionId", args.questionId)
      )
      .unique();

    if (existing) {
      const nextValue = !existing.isBookmarked;
      await ctx.db.patch(existing._id, { isBookmarked: nextValue });
      return nextValue;
    }

    await ctx.db.insert("userQuestionProgress", {
      userId,
      subjectId: question.subjectId,
      questionId: args.questionId,
      isBookmarked: true,
      isWrong: false,
    });
    return true;
  },
});

export const updateWrongStatus = mutation({
  args: {
    wrongIds: v.array(v.id("questions")),
    resolvedIds: v.array(v.id("questions")),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireAuth(ctx);

    const upsertWrong = async (questionId, isWrong) => {
      const existing = await ctx.db
        .query("userQuestionProgress")
        .withIndex("by_user_question", (q) =>
          q.eq("userId", userId).eq("questionId", questionId)
        )
        .unique();

      if (existing) {
        await ctx.db.patch(existing._id, { isWrong });
      } else if (isWrong) {
        const question = await ctx.db.get(questionId);
        if (question) {
          await ctx.db.insert("userQuestionProgress", {
            userId,
            subjectId: question.subjectId,
            questionId,
            isBookmarked: false,
            isWrong: true,
          });
        }
      }
    };

    for (const id of args.wrongIds) {
      await upsertWrong(id, true);
    }
    for (const id of args.resolvedIds) {
      await upsertWrong(id, false);
    }
    return { updated: args.wrongIds.length + args.resolvedIds.length };
  },
});
