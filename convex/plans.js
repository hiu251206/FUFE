import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./lib/authHelpers";

const DEFAULT_PLANS = [
  {
    code: "basic",
    nameVi: "Gói Học & Ôn Tập",
    nameEn: "Study & Review Plan",
    descriptionVi: "Phù hợp cho việc tự học từng câu hỏi và ôn tập lại các câu sai hoặc đã đánh dấu.",
    descriptionEn: "Ideal for self-studying questions and reviewing wrong or bookmarked items.",
    priceMonthly: 15000,
    features: {
      study: true,
      review: true,
      fixedPractice: false,
      untimedPractice: false,
      randomPractice: false,
    },
    isPopular: false,
    isActive: true,
    order: 1,
  },
  {
    code: "pro",
    nameVi: "Gói Toàn Diện",
    nameEn: "All-Access Pro Plan",
    descriptionVi: "Mở khóa toàn bộ tính năng tự học, ôn tập và tất cả các chế độ luyện đề thi thử.",
    descriptionEn: "Unlocks all study, review, and timed/untimed/random practice exam modes.",
    priceMonthly: 30000,
    features: {
      study: true,
      review: true,
      fixedPractice: true,
      untimedPractice: true,
      randomPractice: true,
    },
    isPopular: true,
    isActive: true,
    order: 2,
  },
];

const featuresValidator = v.object({
  study: v.boolean(),
  review: v.boolean(),
  fixedPractice: v.boolean(),
  untimedPractice: v.boolean(),
  randomPractice: v.boolean(),
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db.query("plans").withIndex("by_order").collect();
  },
});

export const ensureDefaults = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.query("plans").collect();
    if (existing.length > 0) return existing.length;

    for (const plan of DEFAULT_PLANS) {
      await ctx.db.insert("plans", plan);
    }
    return DEFAULT_PLANS.length;
  },
});

export const create = mutation({
  args: {
    code: v.string(),
    nameVi: v.string(),
    nameEn: v.string(),
    descriptionVi: v.optional(v.string()),
    descriptionEn: v.optional(v.string()),
    priceMonthly: v.number(),
    features: featuresValidator,
    isPopular: v.optional(v.boolean()),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.query("plans").collect();
    const maxOrder = existing.reduce((max, p) => Math.max(max, p.order || 0), 0);
    return await ctx.db.insert("plans", {
      code: args.code.trim().toLowerCase(),
      nameVi: args.nameVi.trim(),
      nameEn: args.nameEn.trim(),
      descriptionVi: args.descriptionVi?.trim() || "",
      descriptionEn: args.descriptionEn?.trim() || "",
      priceMonthly: Math.max(0, Math.round(args.priceMonthly)),
      features: args.features,
      isPopular: Boolean(args.isPopular),
      isActive: args.isActive,
      order: maxOrder + 1,
    });
  },
});

export const update = mutation({
  args: {
    planId: v.id("plans"),
    code: v.string(),
    nameVi: v.string(),
    nameEn: v.string(),
    descriptionVi: v.optional(v.string()),
    descriptionEn: v.optional(v.string()),
    priceMonthly: v.number(),
    features: featuresValidator,
    isPopular: v.optional(v.boolean()),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const plan = await ctx.db.get(args.planId);
    if (!plan) throw new Error("Không tìm thấy gói dịch vụ.");

    await ctx.db.patch(args.planId, {
      code: args.code.trim().toLowerCase(),
      nameVi: args.nameVi.trim(),
      nameEn: args.nameEn.trim(),
      descriptionVi: args.descriptionVi?.trim() || "",
      descriptionEn: args.descriptionEn?.trim() || "",
      priceMonthly: Math.max(0, Math.round(args.priceMonthly)),
      features: args.features,
      isPopular: Boolean(args.isPopular),
      isActive: args.isActive,
    });
    return args.planId;
  },
});

export const toggleStatus = mutation({
  args: {
    planId: v.id("plans"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const plan = await ctx.db.get(args.planId);
    if (!plan) throw new Error("Không tìm thấy gói dịch vụ.");
    const nextActive = !plan.isActive;
    await ctx.db.patch(args.planId, { isActive: nextActive });
    return { isActive: nextActive };
  },
});
