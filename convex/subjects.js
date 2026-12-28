import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./lib/authHelpers";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const subjects = await ctx.db
      .query("subjects")
      .withIndex("by_order")
      .order("asc")
      .collect();

    return await Promise.all(
      subjects.map(async (s) => {
        const questions = await ctx.db
          .query("questions")
          .withIndex("by_subject", (q) => q.eq("subjectId", s._id))
          .collect();
        return {
          ...s,
          questionCount: questions.length,
        };
      })
    );
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    code: v.optional(v.string()),
    examQuestionCount: v.optional(v.number()),
    examDurationMinutes: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const trimmed = args.name.trim();
    if (!trimmed) {
      throw new Error("Tên môn học không được để trống.");
    }
    const trimmedCode = args.code?.trim().toUpperCase() || "";
    const examCount = args.examQuestionCount && args.examQuestionCount > 0 ? Math.floor(args.examQuestionCount) : 60;
    const examMinutes = args.examDurationMinutes && args.examDurationMinutes > 0 ? Math.floor(args.examDurationMinutes) : examCount;

    const existing = await ctx.db
      .query("subjects")
      .withIndex("by_order")
      .collect();

    const maxOrder = existing.reduce((max, s) => Math.max(max, s.order ?? 0), 0);
    const slugBase = trimmed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const slug = `${slugBase || "subject"}-${Date.now()}`;

    return await ctx.db.insert("subjects", {
      slug,
      name: trimmed,
      ...(trimmedCode ? { code: trimmedCode } : {}),
      order: maxOrder + 1,
      examQuestionCount: examCount,
      examDurationMinutes: examMinutes,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("subjects"),
    name: v.string(),
    code: v.optional(v.string()),
    examQuestionCount: v.optional(v.number()),
    examDurationMinutes: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const trimmed = args.name.trim();
    if (!trimmed) {
      throw new Error("Tên môn học không được để trống.");
    }
    const trimmedCode = args.code?.trim().toUpperCase() || "";
    const patchData = {
      name: trimmed,
      code: trimmedCode || undefined,
    };
    if (args.examQuestionCount && args.examQuestionCount > 0) {
      patchData.examQuestionCount = Math.floor(args.examQuestionCount);
    }
    if (args.examDurationMinutes && args.examDurationMinutes > 0) {
      patchData.examDurationMinutes = Math.floor(args.examDurationMinutes);
    }
    await ctx.db.patch(args.id, patchData);
    return args.id;
  },
});

export const remove = mutation({
  args: {
    id: v.id("subjects"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const questions = await ctx.db
      .query("questions")
      .withIndex("by_subject", (q) => q.eq("subjectId", args.id))
      .collect();

    for (const q of questions) {
      await ctx.db.delete(q._id);
    }

    await ctx.db.delete(args.id);
    return { deletedQuestions: questions.length };
  },
});
