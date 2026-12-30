import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export default defineSchema({
  ...authTables,

  users: defineTable({
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
    role: v.optional(v.union(v.literal("admin"), v.literal("user"))),
    status: v.optional(v.union(v.literal("active"), v.literal("disabled"))),
    deletedAt: v.optional(v.number()),
  }).index("email", ["email"]),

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

  userQuestionProgress: defineTable({
    userId: v.id("users"),
    subjectId: v.id("subjects"),
    questionId: v.id("questions"),
    isBookmarked: v.optional(v.boolean()),
    isWrong: v.optional(v.boolean()),
  })
    .index("by_user_subject", ["userId", "subjectId"])
    .index("by_user_question", ["userId", "questionId"]),

  examHistory: defineTable({
    userId: v.optional(v.id("users")),
    subjectId: v.id("subjects"),
    subjectName: v.string(),
    mode: v.string(),
    correctCount: v.number(),
    totalCount: v.number(),
    durationSeconds: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_created", ["createdAt"])
    .index("by_user", ["userId", "createdAt"])
    .index("by_subject", ["subjectId", "createdAt"]),

  plans: defineTable({
    code: v.string(),
    nameVi: v.string(),
    nameEn: v.string(),
    descriptionVi: v.optional(v.string()),
    descriptionEn: v.optional(v.string()),
    priceMonthly: v.number(),
    features: v.object({
      study: v.boolean(),
      review: v.boolean(),
      fixedPractice: v.boolean(),
      untimedPractice: v.boolean(),
      randomPractice: v.boolean(),
    }),
    isPopular: v.optional(v.boolean()),
    isActive: v.boolean(),
    order: v.number(),
  }).index("by_order", ["order"]),
});
