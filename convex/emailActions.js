"use node";

import nodemailer from "nodemailer";
import { v } from "convex/values";
import { internalAction } from "./_generated/server";

function isGmailConfigured() {
  const user = (process.env.GMAIL_USER ?? "").trim();
  const pass = (process.env.GMAIL_APP_PASSWORD ?? "").replace(/\s/g, "");
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user) && pass.length === 16;
}

function createGmailTransport() {
  const user = (process.env.GMAIL_USER ?? "").trim();
  const pass = (process.env.GMAIL_APP_PASSWORD ?? "").replace(/\s/g, "");
  return {
    sender: user,
    transport: nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      requireTLS: true,
      auth: { user, pass },
      logger: false,
      debug: false,
      connectionTimeout: 15000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
      disableFileAccess: true,
      disableUrlAccess: true,
    }),
  };
}

export const sendOtpEmail = internalAction({
  args: {
    to: v.string(),
    token: v.string(),
  },
  handler: async (_ctx, { to, token }) => {
    if (!isGmailConfigured()) {
      console.warn(`[DEV OTP] Chưa cấu hình GMAIL_USER / GMAIL_APP_PASSWORD. Mã OTP cho ${to}: ${token}`);
      return { sent: false, mode: "dev" };
    }

    const { sender, transport } = createGmailTransport();
    try {
      const result = await transport.sendMail({
        from: { name: "FUFE Study Notebook", address: sender },
        to,
        subject: "Mã xác thực OTP - FUFE Study Notebook",
        text: `Mã xác thực OTP của bạn là: ${token}\n\nMã có hiệu lực trong 15 phút. Không chia sẻ mã này với bất kỳ ai.`,
        html: `
          <div style="font-family: sans-serif; max-width: 460px; margin: 0 auto; padding: 24px; border: 1px solid #e8dfd5; border-radius: 12px;">
            <h2 style="color: #3d8e58; margin-bottom: 12px;">Mã xác thực OTP của bạn</h2>
            <p style="color: #3b3532;">Sử dụng mã bên dưới để hoàn tất xác thực tài khoản tại <strong>FUFE Study Notebook</strong>:</p>
            <div style="font-size: 28px; font-weight: 800; letter-spacing: 6px; text-align: center; padding: 16px; background: #e8f7ee; color: #2f7d4b; border-radius: 10px; margin: 18px 0;">
              ${token}
            </div>
            <p style="color: #7d726c; font-size: 13px;">Mã có hiệu lực trong 15 phút. Nếu bạn không yêu cầu mã này, vui lòng bỏ qua email.</p>
          </div>
        `,
      });

      if (!result.accepted?.some((addr) => String(addr).toLowerCase() === to.toLowerCase())) {
        throw new Error("Email không được máy chủ SMTP chấp nhận.");
      }

      return { sent: true, mode: "gmail" };
    } finally {
      transport.close();
    }
  },
});
