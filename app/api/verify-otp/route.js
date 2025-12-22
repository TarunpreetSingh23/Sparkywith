export const dynamic = "force-dynamic";
import { otpStore } from "../send-otp/route";
import { SignJWT } from "jose";
import { cookies } from "next/headers";
import { connects } from "@/dbconfig/dbconfig";
import User from "@/models/usermodel";

// 🔐 JWT secret (MUST be in .env.local)
const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "dev-secret-change-this"
);

export async function POST(req) {
  try {
    const { phone, otp } = await req.json();

    const data = otpStore.get(phone);

    // 1️⃣ Validate OTP
    if (!data) {
      return Response.json({ error: "OTP not found" }, { status: 400 });
    }

    if (Date.now() > data.expiresAt) {
      otpStore.delete(phone);
      return Response.json({ error: "OTP expired" }, { status: 400 });
    }

    if (String(data.otp) !== String(otp)) {
      return Response.json({ error: "Invalid OTP" }, { status: 400 });
    }

    otpStore.delete(phone);

    // 2️⃣ Connect DB & save/find user
    await connects();

    let user = await User.findOne({ phone });
    if (!user) {
      user = await User.create({ phone });
    }

    // 3️⃣ Create JWT session (30 days)
    const token = await new SignJWT({
      userId: user._id.toString(),
      phone: user.phone,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("30d")
      .sign(SECRET);

    // 4️⃣ Set secure cookie
    cookies().set("session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60, // 30 days
      path: "/",
    });

    return Response.json({
      success: true,
      message: "Login successful",
    });
  } catch (err) {
    console.error("Verify OTP Error:", err);
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
