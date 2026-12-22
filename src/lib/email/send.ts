// Server only. Sends plain text email through Gmail, using an app password.
import "server-only";

import { createTransport } from "nodemailer";

export async function sendEmail(message: { to: string; subject: string; text: string }) {
  const user = process.env.GMAIL_USER;
  // Google shows the app password in groups of four. The spaces are not part of it.
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");

  if (!user || !pass) {
    // Local testing without an account. The text holds a working link, so never outside development.
    if (process.env.NODE_ENV === "development") {
      console.info(`Gmail is not set up. Email to ${message.to}:\n${message.text}`);
      return;
    }
    throw new Error("GMAIL_USER and GMAIL_APP_PASSWORD are not set.");
  }

  const transport = createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 10_000,
  });
  await transport.sendMail({ from: { name: "Lockbox Hub", address: user }, ...message });
}
