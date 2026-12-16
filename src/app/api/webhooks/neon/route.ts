import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

type NeonUserCreatedPayload = {
  event_id?: string;
  event_type?: string;
  user?: {
    id?: string;
    name?: string | null;
    email?: string | null;
  };
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character] ?? character;
  });
}

async function verifyNeonWebhook(rawBody: string, headers: Headers) {
  const signature = headers.get("neon-better-auth-signature");
  const keyId = headers.get("neon-better-auth-signature-kid");
  const timestamp = headers.get("neon-better-auth-timestamp");
  const authBaseUrl = process.env.NEON_AUTH_BASE_URL;

  if (!signature || !keyId || !timestamp || !authBaseUrl) {
    throw new Error("Missing Neon webhook verification configuration.");
  }

  const timestampNumber = Number(timestamp);
  if (!Number.isFinite(timestampNumber) || Math.abs(Date.now() - timestampNumber) > 5 * 60 * 1000) {
    throw new Error("Neon webhook timestamp is invalid or expired.");
  }

  const jwksResponse = await fetch(
    `${authBaseUrl.replace(/\/$/, "")}/.well-known/jwks.json`,
    { cache: "no-store" },
  );
  if (!jwksResponse.ok) {
    throw new Error("Unable to retrieve Neon Auth signing keys.");
  }

  const jwks = (await jwksResponse.json()) as {
    keys?: Array<JsonWebKey & { kid?: string }>;
  };
  const jwk = jwks.keys?.find((key) => key.kid === keyId);
  if (!jwk) {
    throw new Error("Neon webhook signing key was not found.");
  }

  const [protectedHeader, detachedPayload, signaturePart] = signature.split(".");
  if (!protectedHeader || detachedPayload !== "" || !signaturePart) {
    throw new Error("Neon webhook signature format is invalid.");
  }

  const bodyBase64 = Buffer.from(rawBody, "utf8").toString("base64url");
  const timestampAndBody = `${timestamp}.${bodyBase64}`;
  const encodedPayload = Buffer.from(timestampAndBody, "utf8").toString("base64url");
  const signingInput = `${protectedHeader}.${encodedPayload}`;
  const publicKey = crypto.createPublicKey({ key: JSON.parse(JSON.stringify(jwk)), format: "jwk" });
  const valid = crypto.verify(
    null,
    Buffer.from(signingInput, "utf8"),
    publicKey,
    Buffer.from(signaturePart, "base64url"),
  );

  if (!valid) {
    throw new Error("Neon webhook signature verification failed.");
  }
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();

  try {
    await verifyNeonWebhook(rawBody, request.headers);
    const payload = JSON.parse(rawBody) as NeonUserCreatedPayload;

    if (payload.event_type !== "user.created") {
      return NextResponse.json({ received: true, ignored: true });
    }

    const email = payload.user?.email?.trim();
    if (!email) {
      return NextResponse.json({ error: "New user payload has no email." }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM;
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aspire-students.vercel.app";

    if (!apiKey || !from) {
      console.error("Welcome email provider is not configured.");
      return NextResponse.json({ error: "Email delivery is not configured." }, { status: 503 });
    }

    const firstName = payload.user?.name?.trim().split(/\s+/)[0] || "there";
    const safeName = escapeHtml(firstName);
    const safeSiteUrl = escapeHtml(siteUrl);

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        ...(payload.event_id ? { "Idempotency-Key": payload.event_id } : {}),
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: "Welcome to ASPIRE — your next step starts here",
        html: `
          <div style="margin:0;padding:40px 16px;background:#f3f7f6;font-family:Arial,Helvetica,sans-serif;color:#15332e">
            <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2ece9;border-radius:18px;overflow:hidden">
              <div style="padding:32px 36px;background:#073f3a;color:#ffffff">
                <p style="margin:0 0 12px;font-size:12px;letter-spacing:3px;font-weight:700;color:#a7e6d5">ASPIRE</p>
                <h1 style="margin:0;font-size:28px;line-height:1.25">Learn. Discover. Achieve.</h1>
              </div>
              <div style="padding:36px">
                <p style="margin:0 0 18px;font-size:17px">Hi ${safeName},</p>
                <h2 style="margin:0 0 16px;font-size:24px;line-height:1.3;color:#073f3a">We're thrilled you're here.</h2>
                <p style="margin:0 0 16px;font-size:15px;line-height:1.8;color:#405b56">
                  Welcome to ASPIRE — a place to discover learning resources, explore scholarships and opportunities, and turn your ambitions into practical next steps.
                </p>
                <p style="margin:0 0 26px;font-size:15px;line-height:1.8;color:#405b56">
                  Your account is ready. Start by exploring subjects, saving opportunities that interest you, and building a learning path at your own pace.
                </p>
                <a href="${safeSiteUrl}" style="display:inline-block;padding:13px 22px;border-radius:9px;background:#087f70;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700">Explore ASPIRE</a>
                <p style="margin:30px 0 0;font-size:14px;line-height:1.7;color:#405b56">We're glad to have you with us. Your journey is yours to shape — we'll help you find the next opportunity.</p>
                <p style="margin:22px 0 0;font-size:14px;font-weight:700;color:#15332e">The ASPIRE Team</p>
              </div>
              <div style="padding:18px 36px;background:#f7faf9;border-top:1px solid #e8efed">
                <p style="margin:0;font-size:11px;line-height:1.6;color:#71827e">You're receiving this message because an ASPIRE account was created using this email address.</p>
              </div>
            </div>
          </div>
        `,
        text: `Hi ${firstName},\n\nWe're thrilled you're here. Welcome to ASPIRE — a place to discover learning resources, explore scholarships and opportunities, and turn your ambitions into practical next steps.\n\nYour account is ready. Explore subjects, save opportunities that interest you, and build a learning path at your own pace.\n\nExplore ASPIRE: ${siteUrl}\n\nThe ASPIRE Team\nLearn. Discover. Achieve.`,
      }),
    });

    if (!emailResponse.ok) {
      const details = await emailResponse.text();
      console.error("Welcome email delivery failed.", {
        status: emailResponse.status,
        details: details.slice(0, 500),
      });
      return NextResponse.json({ error: "Welcome email delivery failed." }, { status: 502 });
    }

    return NextResponse.json({ received: true, welcome_email: "sent" });
  } catch (error) {
    console.error("Neon auth webhook rejected or failed.", error);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 400 });
  }
}
