import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  subjects: defineTable({
    slug: v.string(),
    name: v.string(),
    code: v.optional(v.string()),
    order: v.number(),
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
  }).index("by_subject", ["subjectId", "questionNumber"]),
});
