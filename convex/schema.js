import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  subjects: defineTable({
    slug: v.string(),
    name: v.string(),
    code: v.optional(v.string()),
    order: v.number(),
    examQuestionCount: v.optional(v.number()),
    examDurationMinutes: v.optional(v.number()),
  })
    .index("by_slug", ["slug"])
    .index("by_order", ["order"]),

  questions: defineTable({
    subjectId: v.id("subjects"),
    questionNumber: v.number(),
    text: v.string(),
    options: v.array(v.string()),
    correctAnswers: v.array(v.string()),
    explanation: v.optional(v.string()),
    isBookmarked: v.optional(v.boolean()),
    isWrong: v.optional(v.boolean()),
  }).index("by_subject", ["subjectId", "questionNumber"]),

  examHistory: defineTable({
    subjectId: v.id("subjects"),
    subjectName: v.string(),
    mode: v.string(),
    correctCount: v.number(),
    totalCount: v.number(),
    durationSeconds: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_created", ["createdAt"])
    .index("by_subject", ["subjectId", "createdAt"]),
});
