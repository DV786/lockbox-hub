// Server only. Sends plain text email through the Resend HTTP API.
import "server-only";

// Resend's test sender: it only delivers to the address that owns the API key.
const DEFAULT_FROM = "Lockbox Hub <onboarding@resend.dev>";

export async function sendEmail(message: { to: string; subject: string; text: string }) {
  const apiKey = process.env.EMAIL_API_KEY;

  if (!apiKey) {
    // Local testing without a provider. The text holds a working link, so never outside development.
    if (process.env.NODE_ENV === "development") {
      console.info(`EMAIL_API_KEY is not set. Email to ${message.to}:\n${message.text}`);
      return;
    }
    throw new Error("EMAIL_API_KEY is not set.");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM || DEFAULT_FROM, ...message }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Email provider answered ${response.status}.`);
}
