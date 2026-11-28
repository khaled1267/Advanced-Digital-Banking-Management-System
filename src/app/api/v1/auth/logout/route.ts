import {
  AUTH_COOKIE_NAME,
  getSessionCookieOptions,
  verifySessionToken,
} from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import { revokeSession } from "@/lib/session-revocation";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request?: Request) {
  const token = request?.headers.get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${AUTH_COOKIE_NAME}=`))
    ?.slice(AUTH_COOKIE_NAME.length + 1);

  if (token) {
    const session = await verifySessionToken(token);
    if (session) {
      try {
        await connectToDatabase();
        await revokeSession(token, session.expiresAt);
      } catch {
        const response = NextResponse.json(
          { success: false, message: "Could not securely complete logout. Please try again." },
          { status: 503, headers: { "cache-control": "no-store" } },
        );
        return response;
      }
    }
  }

  const response = NextResponse.json({
    success: true,
    message: "Logged out successfully.",
  }, { headers: { "cache-control": "no-store" } });

  clearSessionCookie(response);

  return response;
}

function clearSessionCookie(response: NextResponse) {
  response.cookies.set(AUTH_COOKIE_NAME, "", {
    ...getSessionCookieOptions(),
    expires: new Date(0),
    maxAge: 0,
  });
}
