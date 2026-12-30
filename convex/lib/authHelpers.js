import { getAuthUserId } from "@convex-dev/auth/server";

export async function requireAuth(ctx) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    throw new Error("Bạn cần đăng nhập để thực hiện thao tác này.");
  }
  const user = await ctx.db.get(userId);
  if (!user) {
    throw new Error("Không tìm thấy thông tin tài khoản.");
  }
  if (user.status === "disabled") {
    throw new Error("Tài khoản của bạn đã bị vô hiệu hóa.");
  }
  return { userId, user, role: user.role ?? "user" };
}

export async function requireAdmin(ctx) {
  const authInfo = await requireAuth(ctx);
  if (authInfo.role !== "admin") {
    throw new Error("Bạn không có quyền quản trị (Admin) để thực hiện thao tác này.");
  }
  return authInfo;
}
