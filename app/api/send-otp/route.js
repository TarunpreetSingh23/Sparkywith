import twilio from "twilio";

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// Temporary in-memory OTP store (for demo)
const otpStore = new Map();

export async function POST(req) {
  const { phone } = await req.json();

  if (!phone) {
    return Response.json({ error: "Phone required" }, { status: 400 });
  }

  const otp = Math.floor(100000 + Math.random() * 900000);

  // Save OTP with expiry (5 minutes)
  otpStore.set(phone, {
    otp,
    expiresAt: Date.now() + 5 * 60 * 1000,
  });

  await client.messages.create({
    from: process.env.TWILIO_WHATSAPP_FROM,
    to: `whatsapp:${phone}`,
    body: `🔐 Your login OTP is ${otp}. It expires in 5 minutes.`,
  });

  return Response.json({ success: true });
}

export { otpStore };
