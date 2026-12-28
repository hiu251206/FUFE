import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { requireAuth, requireAdmin } from "./lib/authHelpers";

export const currentUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const user = await ctx.db.get(userId);
    if (!user) return null;
    return {
      _id: user._id,
      name: user.name || user.email?.split("@")[0] || "Học viên",
      email: user.email || "",
      image: user.image || "",
      role: user.role || "user",
      status: user.status || "active",
    };
  },
});

export const generateAvatarUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

export const updateProfile = mutation({
  args: {
    name: v.string(),
    imageStorageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireAuth(ctx);
    const trimmed = args.name.trim();
    if (!trimmed) throw new Error("Tên hiển thị không được để trống.");

    const patchData = { name: trimmed };
    if (args.imageStorageId) {
      const imageUrl = await ctx.storage.getUrl(args.imageStorageId);
      if (imageUrl) {
        patchData.image = imageUrl;
      }
    }

    await ctx.db.patch(userId, patchData);
    return userId;
  },
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const users = await ctx.db.query("users").collect();
    return users.map((u) => ({
      _id: u._id,
      name: u.name || "",
      email: u.email || "",
      image: u.image || "",
      role: u.role || "user",
      status: u.status || "active",
      deletedAt: u.deletedAt ?? null,
    }));
  },
});

export const createUser = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    role: v.union(v.literal("admin"), v.literal("user")),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const trimmedName = args.name.trim();
    const trimmedEmail = args.email.trim().toLowerCase();
    if (!trimmedName || !trimmedEmail) {
      throw new Error("Tên và email không được để trống.");
    }

    const existing = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", trimmedEmail))
      .first();
    if (existing) {
      throw new Error("Email này đã tồn tại trong hệ thống.");
    }

    return await ctx.db.insert("users", {
      name: trimmedName,
      email: trimmedEmail,
      role: args.role,
      status: "active",
    });
  },
});

export const updateUser = mutation({
  args: {
    userId: v.id("users"),
    role: v.union(v.literal("admin"), v.literal("user")),
  },
  handler: async (ctx, args) => {
    const { userId: currentAdminId } = await requireAdmin(ctx);

    if (args.userId === currentAdminId && args.role !== "admin") {
      throw new Error("Không thể tự hạ quyền Admin của chính mình.");
    }

    await ctx.db.patch(args.userId, {
      role: args.role,
    });
    return args.userId;
  },
});

export const toggleStatus = mutation({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const { userId: currentAdminId } = await requireAdmin(ctx);
    if (args.userId === currentAdminId) {
      throw new Error("Không thể tự vô hiệu hóa tài khoản đang đăng nhập.");
    }

    const target = await ctx.db.get(args.userId);
    if (!target) {
      throw new Error("Không tìm thấy người dùng.");
    }

    const isCurrentlyDisabled = target.status === "disabled";
    const nextStatus = isCurrentlyDisabled ? "active" : "disabled";

    await ctx.db.patch(args.userId, {
      status: nextStatus,
      deletedAt: nextStatus === "disabled" ? Date.now() : undefined,
    });

    return nextStatus;
  },
});
