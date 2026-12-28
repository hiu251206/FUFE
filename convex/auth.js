import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";
import { Email } from "@convex-dev/auth/providers/Email";
import Google from "@auth/core/providers/google";
import { internal } from "./_generated/api";

const GmailOTP = Email({
  id: "gmail-otp",
  maxAge: 60 * 15, // 15 phút
  async generateVerificationToken() {
    return String(Math.floor(100000 + Math.random() * 900000));
  },
  async sendVerificationRequest({ identifier: email, token }, ctx) {
    await ctx.runAction(internal.emailActions.sendOtpEmail, {
      to: email,
      token,
    });
  },
});

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [
    Google,
    Password({
      verify: GmailOTP,
      profile(params) {
        return {
          email: params.email,
          name: params.name || params.email?.split("@")[0] || "Học viên",
        };
      },
    }),
  ],
  callbacks: {
    async afterUserCreatedOrUpdated(ctx, { userId }) {
      const user = await ctx.db.get(userId);
      if (user && !user.role) {
        await ctx.db.patch(userId, { role: "user" });
      }
    },
  },
});
