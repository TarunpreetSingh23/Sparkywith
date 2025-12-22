export const dynamic = "force-dynamic";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { connects } from "@/dbconfig/dbconfig";
import User from "@/models/usermodel";

const SECRET = new TextEncoder().encode(process.env.JWT_SECRET);

export async function GET() {
  try {
    const token = cookies().get("session")?.value;

    console.log("🟡 SESSION COOKIE:", token);

    if (!token) {
      console.log("❌ No session cookie found");
      return Response.json({ user: null }, { status: 401 });
    }

    const { payload } = await jwtVerify(token, SECRET);
    console.log("🟢 JWT PAYLOAD:", payload);

    if (!payload?.phone) {
      console.log("❌ Phone missing in JWT payload");
      return Response.json({ user: null }, { status: 401 });
    }

    await connects();
    console.log("🟢 DB Connected");

    const user = await User.findOne({ phone: payload.phone }).select("phone");
    console.log("🟢 USER FOUND:", user);

    if (!user) {
      console.log("❌ No user found in DB for phone:", payload.phone);
      return Response.json({ user: null }, { status: 404 });
    }

    return Response.json({
      user: {
        id: user._id.toString(),
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error("🔥 ME API ERROR:", error);
    return Response.json({ user: null }, { status: 401 });
  }
}
