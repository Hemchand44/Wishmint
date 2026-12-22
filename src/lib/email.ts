// Transactional email via Resend's REST API (no SDK dependency).
//
// Required env vars (set in Vercel before this does anything):
//   RESEND_API_KEY  — Resend API key (domain wishmint.in must be verified in Resend)
//   EMAIL_FROM      — optional, defaults to "WishMint <support@wishmint.in>"
//   NEXT_PUBLIC_SITE_URL — optional, defaults to https://wishmint.in
//
// If RESEND_API_KEY is unset this is a safe no-op, so previews and local
// runs never break. Callers must treat failures as non-fatal.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export interface ReplyNotification {
  to: string;
  recipientName: string;
  emoji: string | null;
  message: string | null;
  hasVoice: boolean;
}

/** Email the film sender that the recipient replied. Never throws. */
export async function sendReplyNotificationEmail(
  input: ReplyNotification
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = input.to.trim();
  if (!apiKey || !EMAIL_RE.test(to)) return false;

  const from =
    process.env.EMAIL_FROM?.trim() || "WishMint <support@wishmint.in>";
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://wishmint.in"
  ).replace(/\/$/, "");
  // Replies live on the Studio sealed screen (same browser/device that
  // created the film). No edit token in the URL, by design.
  const studioUrl = `${siteUrl}/studio`;
  const name = input.recipientName.trim() || "They";

  const previewLines: string[] = [];
  if (input.emoji) previewLines.push(input.emoji);
  if (input.message) previewLines.push(`“${input.message}”`);
  if (input.hasVoice) previewLines.push("🎙️ They also sent a voice reply.");
  const preview = previewLines.join("\n");

  const subject = `💌 ${name} replied to your WishMint film`;
  const text = [
    `${name} just replied to the birthday film you sent.`,
    "",
    preview,
    "",
    `Open WishMint Studio on the device you created the film with, and tap “View replies” on the sealed screen: ${studioUrl}`,
    "",
    "— WishMint",
  ]
    .filter((line, i, arr) => line !== "" || arr[i - 1] !== "")
    .join("\n");

  const html = `<!doctype html>
<html><body style="margin:0;padding:24px;background:#fff5f9;font-family:Georgia,serif;color:#2b1b1e">
  <div style="max-width:480px;margin:0 auto;background:#ffffff;border:1px solid #f3c6d3;border-radius:20px;padding:28px">
    <p style="font-size:28px;margin:0 0 8px">💌</p>
    <h1 style="font-size:22px;margin:0 0 12px">${escapeHtml(name)} replied to your WishMint film</h1>
    ${preview ? `<div style="background:#fff5f9;border-radius:14px;padding:16px;font-size:17px;line-height:1.5;white-space:pre-line">${escapeHtml(preview)}</div>` : ""}
    <p style="font-size:15px;line-height:1.6;margin:18px 0">
      Open WishMint Studio on the device you created the film with, and tap
      <strong>“View replies”</strong> on the sealed screen to see${input.hasVoice ? " and hear" : ""} it in full.
    </p>
    <p style="margin:0 0 20px">
      <a href="${studioUrl}" style="display:inline-block;background:#e91e63;color:#ffffff;text-decoration:none;padding:12px 26px;border-radius:999px;font-family:Arial,sans-serif;font-weight:bold">View the reply</a>
    </p>
    <p style="font-size:13px;color:#8a6d72;margin:0">— WishMint · Wish nahi, feeling bhejo</p>
  </div>
</body></html>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [to], subject, text, html }),
    });
    if (!res.ok) {
      console.error("Resend reply notification failed", res.status);
      return false;
    }
    return true;
  } catch (e) {
    console.error("Resend reply notification error", e);
    return false;
  }
}
